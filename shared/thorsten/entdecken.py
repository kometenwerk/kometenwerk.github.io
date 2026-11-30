#!/usr/bin/env python3
"""Thorsten sucht selbst nach neuen Apps und Spielen auf der Website.

Läuft täglich auf GitHub (Ablauf „Thorsten entdeckt“). Findet er einen neuen App-Ordner
(mit manifest.webmanifest) oder ein neues Spiel unter spiele/, dann
  1. macht er echte Handy-Screenshots (600×1200) → apps/bilder/<id>-1..3.webp,
  2. trägt die App in shared/thorsten/apps.json ein (Name, Farbe, Merkmale aus der echten Seite),
  3. schreibt drei ehrliche Sätze in shared/thorsten/saetze.json (nur, was auf der Seite steht).
Apps mit status "bald", deren eigener Ordner inzwischen online ist, bekommen Screenshots und werden "fertig".

Aufruf: python3 shared/thorsten/entdecken.py [--ohne-bilder]
"""
import json, os, re, sys, html, subprocess, time
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[2]
APPS = WURZEL / "shared/thorsten/apps.json"
SAETZE = WURZEL / "shared/thorsten/saetze.json"
BILDER = WURZEL / "apps/bilder"
# Seiten, die keine App sind
NICHT = {"shared", "team", "icons", "apps", "hilfe", "impressum", "datenschutz", "kunden", "ueber-uns", "lab", "alter",
         "mitmachen", "whatsapp-worker", "youtube-local", "code-pc", "robotics", "Krawallzoo", "spiele", ".github"}


def lies(p):
    return p.read_text(encoding="utf8", errors="ignore")


def meta(ordner):
    h = lies(ordner / "index.html")
    t = re.search(r"<title>(.*?)</title>", h, re.S)
    d = re.search(r'<meta\s+name="description"\s+content="(.*?)"', h, re.S)
    titel = html.unescape(t.group(1).strip()) if t else ordner.name
    name = re.split(r"\s+[–|·-]\s+", titel)[0].strip()
    beschr = html.unescape(d.group(1).strip()) if d else ""
    farbe = None
    mf = ordner / "manifest.webmanifest"
    if mf.exists():
        try:
            m = json.loads(lies(mf)); farbe = m.get("theme_color"); name = m.get("name") or m.get("short_name") or name
        except Exception:
            pass
    return name, titel, beschr, farbe


def marke(text):
    t = text.upper()
    for m in ("FIDELIA", "FLARESSA", "AORIS"):
        if m in t: return m.lower()
    return "kometenwerk" if "KOMETENWERK" in t else "omnivia"


def punkte(beschr):
    teile = [x.strip(" .!") for x in re.split(r"[,.:;–!]| und | mit ", beschr) if x.strip()]
    gut = [x[0].upper() + x[1:] for x in teile if 6 <= len(x) <= 25]
    return (gut + ["Neu bei OMNIVIA"])[:3]


def erster_satz(beschr):
    s = re.split(r"(?<=[.!?])\s", beschr.strip())[0] if beschr else ""
    return s if len(s) <= 170 else s[:167].rsplit(" ", 1)[0] + " …"


def screenshots(pfad, app_id):
    """Echte Bilder der App im Handy-Format (lokaler Server, Chromium)."""
    from playwright.sync_api import sync_playwright
    from PIL import Image
    srv = subprocess.Popen([sys.executable, "-m", "http.server", "8799", "-d", str(WURZEL)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1.5); dateien = []
    try:
        with sync_playwright() as p:
            b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
            s = b.new_page(viewport={"width": 390, "height": 780}, device_scale_factor=600 / 390, is_mobile=True, has_touch=True)
            s.goto(f"http://localhost:8799/{pfad}", wait_until="networkidle", timeout=60000); s.wait_for_timeout(2500)
            BILDER.mkdir(parents=True, exist_ok=True)
            for i in range(3):
                png = f"/tmp/{app_id}-{i}.png"; s.screenshot(path=png)
                ziel = BILDER / f"{app_id}-{i + 1}.webp"
                Image.open(png).convert("RGB").resize((600, 1200)).save(ziel, "WEBP", quality=82)
                dateien.append(f"apps/bilder/{ziel.name}")
                if s.evaluate("document.scrollingElement.scrollHeight - innerHeight - scrollY") < 200: break
                s.mouse.wheel(0, 700); s.wait_for_timeout(1200)
            b.close()
    finally:
        srv.terminate()
    return dateien


def main():
    ohne_bilder = "--ohne-bilder" in sys.argv
    a = json.loads(lies(APPS)); s = json.loads(lies(SAETZE))
    ids = {x["id"] for x in a["apps"]}
    namen = {re.sub(r"\W", "", x["name"].lower()) for x in a["apps"]}
    pfade = {x["pfad"].strip("/") for x in a["apps"]}
    neu = []
    kand = [d for d in WURZEL.iterdir() if d.is_dir() and d.name not in NICHT and (d / "manifest.webmanifest").exists()]
    kand += [d for d in (WURZEL / "spiele").iterdir() if d.is_dir() and (d / "index.html").exists()]
    for d in sorted(kand):
        rel = d.relative_to(WURZEL).as_posix()
        if not (d / "index.html").exists() or rel in pfade: continue
        name, titel, beschr, farbe = meta(d)
        app_id = re.sub(r"[^a-z0-9]", "", d.name.lower())
        if app_id in ids or re.sub(r"\W", "", name.lower()) in namen: continue
        bilder = [] if ohne_bilder else screenshots(rel + "/", app_id)
        eintrag = {"id": app_id, "name": name, "marke": marke(titel + " " + beschr), "farbe": farbe or "#4338ca",
                   "status": "fertig" if bilder else "bald", "pfad": rel + "/", "bilder": bilder, "punkte": punkte(beschr),
                   "entdeckt": time.strftime("%Y-%m-%d")}
        a["apps"].append(eintrag); neu.append(name)
        satz2 = erster_satz(beschr) or f"{name} gibt es jetzt bei der OMNIVIA Group."
        for nr, text in [(1, f"Neu bei OMNIVIA: {name}!"), (2, satz2), (3, "Schaut vorbei auf unserer Website und probiert es aus!")]:
            s["saetze"].append({"id": f"app-{app_id}-{nr}", "gruppe": f"app_{app_id}", "nr": nr, "text": text})
    # „bald" → „fertig", wenn der eigene Ordner der App inzwischen online ist
    for x in a["apps"]:
        p = x["pfad"].strip("/")
        if x["status"] == "bald" and not x.get("bilder") and p not in ("apps", "spiele") and (WURZEL / p / "index.html").exists() and not ohne_bilder:
            x["bilder"] = screenshots(p + "/", x["id"]); x["status"] = "fertig" if x["bilder"] else "bald"
            if x["status"] == "fertig": neu.append(x["name"] + " (jetzt fertig)")
    if neu:
        APPS.write_text(json.dumps(a, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
        SAETZE.write_text(json.dumps(s, ensure_ascii=False, indent=2) + "\n", encoding="utf8")
    print("Neu entdeckt:", ", ".join(neu) if neu else "nichts")


if __name__ == "__main__":
    main()
