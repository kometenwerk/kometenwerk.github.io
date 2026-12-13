#!/usr/bin/env python3
"""OMNIVIA Radio – macht jeden Morgen die neue Sendung.

Ablauf (GitHub-Ablauf „OMNIVIA Radio“, .github/workflows/radio.yml):
  1. Nachrichten aus den Quellen von FIDELIA Feed (feed/daten/feeds.json) – nur Meldungen der letzten 18 Stunden.
  2. Wetter von Open-Meteo (frei, ohne Anmeldung).
  3. Wissen in 3 Minuten (radio/themen.json) und die OMNIVIA-Ecke (shared/thorsten/apps.json).
  4. Mit GEMINI_API_KEY schreibt eine KI die Texte (Nachrichten nur aus den geladenen Meldungen,
     neutral, in eigenen Worten). Ohne Schlüssel: Schlagzeilen und fertige Texte.
  5. Piper-Stimmen sprechen alles ein, ffmpeg baut Jingles und die ganze Sendung.

Aufruf: python3 radio/machen.py <ton-ordner>
  Schreibt die Tondateien nach <ton-ordner>/<datum>/ und radio/folgen.json.
"""

import datetime as dt
import hashlib
import json
import os
import re
import subprocess
import sys
import urllib.request
from pathlib import Path
from zoneinfo import ZoneInfo

HIER = Path(__file__).resolve().parent
ROOT = HIER.parent
STIMMEN_ORDNER = ROOT / ".stimmen"
BERLIN = ZoneInfo("Europe/Berlin")
TAGE_BEHALTEN = 7

# Wer spricht? (Piper-Stimmen, frei nutzbar). Hier kann man die Stimmen tauschen.
STIMMEN = {
    "nova": {"modell": "de_DE-kerstin-low", "tempo": 1.0},      # Nachrichten und Wetter
    "thorsten": {"modell": "de_DE-thorsten-high", "tempo": 0.95},  # Wissen und OMNIVIA-Ecke
}
NACHRICHTEN_QUELLEN = {"tagesschau", "zdfheute", "dlf", "spiegel", "zeit", "faz", "sz", "br24", "swr", "ndr", "wdr", "mdr", "hr", "rbb", "n-tv", "welt"}

STAEDTE = [("Freiburg", 47.999, 7.842), ("Stuttgart", 48.776, 9.177), ("Berlin", 52.52, 13.405), ("Hamburg", 53.551, 9.994),
           ("München", 48.137, 11.575), ("Köln", 50.938, 6.96)]
EUROPA = [("Wien", 48.208, 16.373), ("Zürich", 47.377, 8.541), ("Paris", 48.857, 2.352), ("London", 51.507, -0.128), ("Rom", 41.903, 12.496), ("Palma", 39.57, 2.65)]
WETTER = {0: "sonnig", 1: "meist sonnig", 2: "wechselnd bewölkt", 3: "bedeckt", 45: "neblig", 48: "neblig mit Reif", 51: "leichter Nieselregen", 53: "Nieselregen",
          55: "starker Nieselregen", 56: "gefrierender Nieselregen", 57: "gefrierender Nieselregen", 61: "leichter Regen", 63: "Regen", 65: "starker Regen",
          66: "gefrierender Regen", 67: "gefrierender Regen", 71: "leichter Schneefall", 73: "Schneefall", 75: "starker Schneefall", 77: "Schneegriesel",
          80: "Regenschauer", 81: "Regenschauer", 82: "kräftige Regenschauer", 85: "Schneeschauer", 86: "kräftige Schneeschauer", 95: "Gewitter", 96: "Gewitter mit Hagel", 99: "Gewitter mit Hagel"}
TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"]


def log(t):
    print(t, flush=True)


def holen(url, daten=None, kopf=None, zeit=30):
    req = urllib.request.Request(url, data=daten, headers={"User-Agent": "OMNIVIA-Radio (kometenwerk.github.io)", **(kopf or {})})
    with urllib.request.urlopen(req, timeout=zeit) as r:
        return json.loads(r.read().decode("utf8"))


# ---------- KI (Gemini) ----------
def ki(prompt, json_antwort=False):
    key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not key:
        return None
    modell = os.environ.get("GEMINI_MODELL", "gemini-flash-latest")
    body = {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": {"temperature": 0.4}}
    if json_antwort:
        body["generationConfig"]["responseMimeType"] = "application/json"
    try:
        j = holen(f"https://generativelanguage.googleapis.com/v1beta/models/{modell}:generateContent",
                  json.dumps(body).encode("utf8"), {"Content-Type": "application/json", "x-goog-api-key": key}, 90)
        t = j["candidates"][0]["content"]["parts"][0]["text"].strip()
        return json.loads(t) if json_antwort else t
    except Exception as e:  # KI nicht erreichbar → Ersatztexte
        log(f"KI nicht erreichbar: {e}")
        return None


# ---------- Nachrichten ----------
def meldungen_laden(jetzt):
    try:
        feeds = json.loads((ROOT / "feed/daten/feeds.json").read_text("utf8"))
    except Exception:
        return []
    grenze = jetzt.timestamp() - 18 * 3600
    out = []
    for q in feeds.get("quellen", []):
        if q.get("thema") != "Nachrichten" or q.get("id") not in NACHRICHTEN_QUELLEN:
            continue
        for a in q.get("artikel", [])[:25]:
            if (a.get("z") or 0) < grenze or len(a.get("t") or "") < 20:
                continue
            if "/video/" in (a.get("l") or "") or "sportschau" in (a.get("l") or ""):
                continue
            if re.search(r"100 Sekunden|Liveblog|^\+\+|^Live:|Newsblog|Podcast", a["t"]):
                continue
            out.append({"quelle": q["id"], "name": q["name"], "titel": a["t"].strip(), "teaser": (a.get("s") or "").strip()[:400], "link": a.get("l", "")})
    return out


def nachrichten(jetzt):
    roh = meldungen_laden(jetzt)
    if not roh:
        return {"text": "Gerade bekommen wir keine Nachrichten. Schau später im Nachrichten-Heft vorbei.", "quellen": [], "ki": False}
    namen = {m["quelle"]: m["name"] for m in roh}
    liste = "\n".join(f"[{i}] ({m['name']}) {m['titel']} – {m['teaser']}" for i, m in enumerate(roh[:120]))
    prompt = f"""Du schreibst die Nachrichten für OMNIVIA Radio, ein Radio für Jugendliche und Familien. Heute ist {datum_text(jetzt)}.
Unten stehen Meldungen großer deutscher Medien. Regeln:
- Nimm nur Themen, über die mindestens ZWEI verschiedene Quellen berichten. Wähle die 5 wichtigsten (Sport höchstens eins).
- Schreib nur, was in den Meldungen steht. Erfinde nichts, keine Zahlen, Namen oder Zitate, die nicht dastehen.
- Völlig neutral: keine Meinung, keine Wertung, keine Partei loben oder kritisieren. Bei Streit beide Seiten kurz nennen.
- In eigenen Worten, einfach und gut zum Vorlesen, 2 bis 3 kurze Sätze pro Meldung. Keine Abkürzungen ohne Erklärung.
- Keine grausamen Einzelheiten.
Antworte als JSON: {{"meldungen": [{{"text": "...", "quellen": [Nummern der benutzten Meldungen]}}]}}

Meldungen:
{liste}"""
    j = ki(prompt, True)
    if j and isinstance(j.get("meldungen"), list) and j["meldungen"]:
        teile, quellen = [], {}
        for m in j["meldungen"][:6]:
            nr = [n for n in m.get("quellen", []) if isinstance(n, int) and 0 <= n < len(roh)]
            if len({roh[n]["quelle"] for n in nr}) < 2 or not m.get("text"):
                continue  # nur Themen mit zwei Quellen
            teile.append(m["text"].strip())
            for n in nr:
                quellen.setdefault(roh[n]["link"], {"name": roh[n]["name"], "titel": roh[n]["titel"], "link": roh[n]["link"]})
        if teile:
            return {"text": " … ".join(teile), "quellen": list(quellen.values())[:15], "ki": True}
    # Ohne KI: Schlagzeilen der öffentlich-rechtlichen Sender vorlesen, mit Quelle
    auswahl = [m for m in roh if m["quelle"] in ("tagesschau", "dlf", "zdfheute")][:6] or roh[:6]
    satz = lambda t: t if t[-1:] in ".!?" else t + "."
    text = "Die Schlagzeilen. " + " … ".join(f"{satz(m['titel'])} So berichtet {m['name']}." for m in auswahl)
    return {"text": text, "quellen": [{"name": m["name"], "titel": m["titel"], "link": m["link"]} for m in auswahl], "ki": False}


# ---------- Wetter ----------
def wetter():
    alle = STAEDTE + EUROPA
    url = ("https://api.open-meteo.com/v1/forecast?latitude=" + ",".join(str(s[1]) for s in alle) + "&longitude=" + ",".join(str(s[2]) for s in alle)
           + "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FBerlin&forecast_days=1")
    try:
        j = holen(url)
        j = j if isinstance(j, list) else [j]
    except Exception as e:
        log(f"Wetter nicht erreichbar: {e}")
        return {"text": "Das Wetter gibt es gerade nicht. Schau in die Wetter-App.", "daten": []}
    daten = []
    for (name, _, _), w in zip(alle, j):
        d = w["daily"]
        daten.append({"ort": name, "wetter": WETTER.get(d["weather_code"][0], "wechselhaft"), "max": round(d["temperature_2m_max"][0]),
                      "min": round(d["temperature_2m_min"][0]), "regen": d.get("precipitation_probability_max", [None])[0]})
    grad = lambda x: f"minus {abs(x)}" if x < 0 else str(x)
    de = " ".join(f"{x['ort']}: {x['wetter']}, {grad(x['min'])} bis {grad(x['max'])} Grad." for x in daten[:len(STAEDTE)])
    eu = " ".join(f"{x['ort']} {grad(x['max'])} Grad, {x['wetter']}." for x in daten[len(STAEDTE):])
    return {"text": f"Das Wetter für heute. {de} Und ein Blick nach Europa: {eu}", "daten": daten}


# ---------- Wissen ----------
def wissen(jetzt):
    themen = json.loads((HIER / "themen.json").read_text("utf8"))["themen"]
    tag = (jetzt.date() - dt.date(2026, 1, 1)).days
    mit_ki = bool(os.environ.get("GEMINI_API_KEY"))
    kandidaten = themen if mit_ki else [t for t in themen if t.get("text")]
    thema = kandidaten[tag % len(kandidaten)]
    text = None
    if mit_ki:
        text = ki(f"""Du bist Thorsten, der freundliche Wissens-Moderator von OMNIVIA Radio. Erkläre in etwa 230 Wörtern: „{thema['titel']}“
für Jugendliche ab 10 Jahren. Nur gesichertes Schulwissen, keine erfundenen Zahlen. Locker, mit einem Alltagsbeispiel zum Ausprobieren.
Kein Titel, keine Aufzählungszeichen, kein Markdown, nur Fließtext zum Vorlesen. Fang direkt mit dem Thema an.""")
    if not text:
        text = thema.get("text") or next(t["text"] for t in themen if t.get("text"))
        thema = thema if thema.get("text") else next(t for t in themen if t.get("text"))
    return {"titel": thema["titel"], "text": f"{thema['titel']} {text}"}


# ---------- OMNIVIA-Ecke ----------
def ecke(jetzt):
    try:
        apps = [a for a in json.loads((ROOT / "shared/thorsten/apps.json").read_text("utf8"))["apps"] if a.get("status") == "fertig"]
    except Exception:
        apps = []
    if not apps:
        return {"titel": "OMNIVIA", "text": "Alle Apps von OMNIVIA findest du auf kometenwerk punkt github punkt io."}
    a = apps[jetzt.timetuple().tm_yday % len(apps)]
    punkte = [p for p in a.get("punkte", []) if p]
    mehr = (" Das steckt drin: " + ", ".join(punkte[:-1]) + (" und " if len(punkte) > 1 else "") + punkte[-1] + ".") if punkte else ""
    return {"titel": a["name"], "text": f"Und jetzt die OMNIVIA-Ecke. Heute stelle ich dir {a['name']} vor.{mehr} Kostenlos und ohne Werbung, auf kometenwerk punkt github punkt io."}


def datum_text(t):
    return f"{TAGE[t.weekday()]}, der {t.day}. {MONATE[t.month - 1]}"


def sprechbar(text):
    t = str(text)
    for a, b in [("–", ","), ("—", ","), ("„", ""), ("“", ""), ("”", ""), ("»", ""), ("«", ""), ('"', ""), ("%", " Prozent"), ("&", " und "), ("…", ". ")]:
        t = t.replace(a, b)
    t = re.sub(r"\bz\.\s?B\.", "zum Beispiel", t)
    t = re.sub(r"\s+", " ", t).strip()
    return t if not t or t[-1] in ".!?" else t + "."


# ---------- Ton ----------
class Sprecher:
    def __init__(self):
        from piper import PiperVoice
        from piper.download_voices import download_voice
        self.stimmen = {}
        STIMMEN_ORDNER.mkdir(parents=True, exist_ok=True)
        for wer, s in STIMMEN.items():
            datei = STIMMEN_ORDNER / f"{s['modell']}.onnx"
            if not datei.exists():
                log(f"Lade Stimme {s['modell']} …")
                download_voice(s["modell"], STIMMEN_ORDNER)
            self.stimmen[wer] = PiperVoice.load(datei)

    def wav(self, wer, text, ziel):
        from piper.config import SynthesisConfig
        v = self.stimmen[wer]
        conf = SynthesisConfig(length_scale=(getattr(v.config, "length_scale", 1.0) or 1.0) * STIMMEN[wer]["tempo"], noise_scale=0.6, noise_w_scale=0.8, normalize_audio=True)
        roh = b"".join(c.audio_int16_bytes for c in v.synthesize(sprechbar(text), conf))
        ff(["-f", "s16le", "-ar", str(v.config.sample_rate), "-ac", "1", "-i", "pipe:0", "-ar", "44100", str(ziel)], roh)


def ff(args, eingabe=None):
    p = subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], input=eingabe, capture_output=True, timeout=600)
    if p.returncode:
        sys.exit("ffmpeg-Fehler: " + p.stderr.decode("utf8", "ignore")[:400])


def dauer(datei):
    q = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(datei)], capture_output=True, text=True)
    try:
        return round(float(q.stdout.strip()), 1)
    except ValueError:
        return 0


def jingles(ordner):
    """Eigene, selbst gebaute Töne (keine fremde Musik): Senderkennung und kurzer Übergang."""
    noten = [523.25, 659.25, 783.99, 1046.5]
    melodie = "+".join(f"0.25*sin(2*PI*{f}*t)*between(t,{i * 0.16},{i * 0.16 + 0.7})*exp(-4*(t-{i * 0.16}))" for i, f in enumerate(noten))
    teppich = "0.06*sin(2*PI*130.81*t)+0.05*sin(2*PI*196*t)+0.04*sin(2*PI*261.63*t)"
    ff(["-f", "lavfi", "-i", f"aevalsrc='{melodie}+({teppich})*min(1,t/0.3)*max(0,1-(t-1.4)/0.6)':s=44100:d=2", "-af", "aecho=0.6:0.5:60:0.25,afade=t=out:st=1.6:d=0.4", str(ordner / "_kennung.wav")])
    ff(["-f", "lavfi", "-i", "aevalsrc='0.22*sin(2*PI*880*t)*exp(-5*t)+0.18*sin(2*PI*1318.5*(t-0.12))*between(t,0.12,2)*exp(-5*(t-0.12))':s=44100:d=0.9", str(ordner / "_uebergang.wav")])
    ff(["-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.6", str(ordner / "_pause.wav")])


def zusammen(teile, ziel):
    liste = ziel.with_suffix(".txt")
    liste.write_text("".join(f"file '{Path(t).resolve()}'\n" for t in teile), "utf8")
    ff(["-f", "concat", "-safe", "0", "-i", str(liste), "-ac", "1", "-ar", "44100",
        "-af", "highpass=f=70,acompressor=threshold=-20dB:ratio=3:attack=8:release=200,loudnorm=I=-16:TP=-1.5:LRA=11",
        "-c:a", "libmp3lame", "-b:a", "64k", str(ziel)])
    liste.unlink()


def main():
    if len(sys.argv) < 2:
        sys.exit("Aufruf: machen.py <ton-ordner>")
    ton = Path(sys.argv[1]).resolve()
    jetzt = dt.datetime.now(BERLIN)
    tag = jetzt.strftime("%Y-%m-%d")
    ordner = ton / tag
    ordner.mkdir(parents=True, exist_ok=True)
    arbeit = ordner / "_arbeit"
    arbeit.mkdir(exist_ok=True)

    log("Sammle Inhalte …")
    n, w, wi, e = nachrichten(jetzt), wetter(), wissen(jetzt), ecke(jetzt)
    mit_ki = n["ki"] or bool(os.environ.get("GEMINI_API_KEY"))
    hallo = (f"Guten Morgen, hier ist OMNIVIA Radio. Heute ist {datum_text(jetzt)}. Alle Stimmen hier sind Computerstimmen"
             + (", und die Texte schreibt eine KI aus den Meldungen großer Medien." if mit_ki else ".") + " Los geht's mit den Nachrichten.")
    teile = [
        {"id": "nachrichten", "titel": "Nachrichten", "wer": "nova", "satz": [("nova", hallo), ("nova", n["text"])], "quellen": n["quellen"]},
        {"id": "wetter", "titel": "Wetter", "wer": "nova", "satz": [("nova", w["text"])]},
        {"id": "wissen", "titel": "Wissen in 3 Minuten: " + wi["titel"], "wer": "thorsten", "satz": [("thorsten", "Hey, hier ist Thorsten mit Wissen in drei Minuten. Heute: " + wi["text"])]},
        {"id": "ecke", "titel": "OMNIVIA-Ecke: " + e["titel"], "wer": "thorsten",
         "satz": [("thorsten", e["text"]), ("nova", "Das war OMNIVIA Radio für heute. Morgen früh gibt es die nächste Sendung. Mach's gut!")]},
    ]

    log("Spreche ein …")
    sp = Sprecher()
    jingles(arbeit)
    ganz = [arbeit / "_kennung.wav"]
    for i, t in enumerate(teile):
        stuecke = []
        for j, (wer, text) in enumerate(t["satz"]):
            f = arbeit / f"{t['id']}-{j}.wav"
            sp.wav(wer, text, f)
            stuecke += [f, arbeit / "_pause.wav"]
        zusammen(stuecke, ordner / f"{t['id']}.mp3")
        ganz += stuecke + [arbeit / ("_uebergang.wav" if i < len(teile) - 1 else "_kennung.wav")]
        t["datei"] = f"{tag}/{t['id']}.mp3"
        t["dauer"] = dauer(ordner / f"{t['id']}.mp3")
        t["text"] = " ".join(x[1] for x in t.pop("satz"))
        log(f"  {t['titel']}: {t['dauer']} s")
    zusammen(ganz, ordner / "ganz.mp3")
    for f in arbeit.iterdir():
        f.unlink()
    arbeit.rmdir()

    folge = {"datum": tag, "titel": f"OMNIVIA Radio am {datum_text(jetzt).replace(', der', ',')}", "ki": mit_ki,
             "ganz": {"datei": f"{tag}/ganz.mp3", "dauer": dauer(ordner / "ganz.mp3")}, "teile": teile, "wetter": w["daten"]}

    # Alte Tage löschen
    grenze = (jetzt.date() - dt.timedelta(days=TAGE_BEHALTEN - 1)).isoformat()
    for d in ton.iterdir():
        if d.is_dir() and re.fullmatch(r"\d{4}-\d\d-\d\d", d.name) and d.name < grenze:
            for f in d.iterdir():
                f.unlink()
            d.rmdir()

    index = HIER / "folgen.json"
    try:
        alt = json.loads(index.read_text("utf8")).get("folgen", [])
    except Exception:
        alt = []
    folgen = [folge] + [f for f in alt if f.get("datum") != tag and f.get("datum", "") >= grenze]
    index.write_text(json.dumps({"stand": jetzt.isoformat(timespec="seconds"), "ton": "TON_ADRESSE",
                                 "hinweis": "Wird jeden Morgen von GitHub neu gemacht – nicht von Hand ändern.", "folgen": folgen},
                                ensure_ascii=False, indent=1), "utf8")
    log(f"Fertig: {folge['titel']}, {folge['ganz']['dauer']} s")


if __name__ == "__main__":
    main()
