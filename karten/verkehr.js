// OMNIVIA Karten – Verkehrsmeldungen der Autobahn GmbH des Bundes und Erklärung der Route.
// Quelle: verkehr.autobahn.de (frei, ohne Anmeldung). Staus auf Landstraßen gibt es dort nicht.

import { abstand, meterText, richtung } from "./netz.js";
import { norm } from "./suche.js";

export const AUTOBAHNEN = ["A5", "A81", "A98", "A860", "A861", "A862", "A864"];
const API = "https://verkehr.autobahn.de/o/autobahn";
const DIENSTE = { warning: "warning", closure: "closure", roadworks: "roadworks" };

function zahl(x) { const n = parseFloat(String(x ?? "").replace(",", ".")); return Number.isFinite(n) ? n : null; }

/** Die beiden Stellen aus „A5 | Teningen - Freiburg-Nord“ (in Fahrtrichtung) mit Lage, soweit bekannt. */
export function stellenAusTitel(titel, lat, lon, anschluss) {
  const teil = String(titel || "").split("|")[1];
  if (!teil) return null;
  const [a, b] = teil.split(/\s+-\s+/).map(x => x && x.trim());
  if (!a || !b) return null;
  const finden = name => {
    if (!anschluss) return null;
    const n = norm(name.replace(/\(.*?\)/g, "").replace(/^(AS|AK|AD|Rastanlage|Raststätte|Rasthof|Parkplatz|Tank- und Rastanlage)\s+/i, ""));
    const liste = anschluss[n] || anschluss[n.replace(/ /g, "")] || Object.entries(anschluss).find(([k]) => k.replace(/ /g, "") === n.replace(/ /g, ""))?.[1];
    if (!liste) return null;
    let best = null, bd = 30000;
    for (const p of liste) { const d = abstand(lat, lon, p[0], p[1]); if (d < bd) { bd = d; best = p; } }
    return best;
  };
  const kurz = x => x.replace(/\(.*?\)/g, "").replace(/^(AS|AK|AD)\s+/i, "").trim();
  return { von: { name: kurz(a), p: finden(a) }, bis: { name: kurz(b), p: finden(b) } };
}

/** Fahrtrichtung in Grad aus „A5 | Teningen - Freiburg-Nord“ (der Titel nennt die Stellen in Fahrtrichtung). */
export function fahrtRichtung(titel, lat, lon, anschluss) {
  const st = stellenAusTitel(titel, lat, lon, anschluss);
  if (!st || !st.von.p || !st.bis.p) return null;
  const pa = st.von.p, pb = st.bis.p;
  if (abstand(pa[0], pa[1], pb[0], pb[1]) < 200) return null;
  return richtung(pa[0], pa[1], pb[0], pb[1]);
}

/** Was genau ist los? Für eigene Zeichen und Ansagen. */
export function typVon(art, text, gesperrt) {
  if (gesperrt) return "sperrung";
  if (/unfall/i.test(text)) return "unfall";
  if (/glätte|glatteis|schneeglätte|eisglätte|schnee|eis\b/i.test(text)) return "glaette";
  if (/gegenst(a|ä)nd|ladung|verlorene/i.test(text)) return "gegenstand";
  if (/pannen|liegengeblieben|defekt/i.test(text)) return "panne";
  if (art === "baustelle") return "baustelle";
  if (art === "sperrung") return "einschraenkung";
  if (art === "stau") return "stau";
  return "warnung";
}

/** Wie schlimm? gesperrt › stau › zaeh › stockend (für die Farbe auf der Straße) */
export function stufeVon(m, text) {
  if (m.gesperrt) return "gesperrt";
  if (m.art === "baustelle") return "baustelle";
  if (/stockend/i.test(text) && !/stau\b/i.test(text)) return "stockend";
  if (/zähfließend|zaehfliessend|dichter verkehr/i.test(text) && !/stau\b/i.test(text)) return "zaeh";
  if (m.art === "stau") return "stau";
  return "";
}

const URSACHE = [[/unfall/i, "wegen eines Unfalls"], [/pannen|liegengeblieben/i, "wegen eines Pannenfahrzeugs"], [/gegenst(a|ä)nd|ladung/i, "wegen Gegenständen auf der Fahrbahn"],
  [/glätte|glatteis|schnee/i, "wegen Glätte"], [/baustelle|bauarbeiten|arbeiten/i, "wegen einer Baustelle"], [/verkehrsaufkommen|berufsverkehr|überlastung/i, "wegen viel Verkehr"]];
export function ursacheVon(text) { for (const [r, t] of URSACHE) if (r.test(text)) return t; return ""; }

/** Linie der Meldung aus der API (GeoJSON-LineString [lon, lat]) → [[lat, lon], …] */
function linieLesen(g) {
  try {
    const geo = typeof g === "string" ? JSON.parse(g) : g;
    const c = geo?.type === "LineString" ? geo.coordinates : geo?.type === "MultiLineString" ? geo.coordinates.flat() : null;
    if (!Array.isArray(c) || c.length < 2) return null;
    const out = c.map(x => [+x[1], +x[0]]).filter(x => Number.isFinite(x[0]) && Number.isFinite(x[1]));
    return out.length >= 2 ? out : null;
  } catch { return null; }
}

/** Macht aus den Rohdaten der Autobahn-API eine einfache Liste. bbox = [süd, west, nord, ost] */
export function meldungenLesen(roh, bbox, anschluss = null) {
  const out = [];
  for (const [dienst, liste] of Object.entries(roh || {})) {
    for (const m of liste || []) {
      const lat = zahl(m.coordinate?.lat), lon = zahl(m.coordinate?.long ?? m.coordinate?.lon);
      if (lat === null || lon === null) continue;
      if (bbox && (lat < bbox[0] || lat > bbox[2] || lon < bbox[1] || lon > bbox[3])) continue;
      const text = [m.title, m.subtitle, ...(Array.isArray(m.description) ? m.description : [m.description])].filter(Boolean).join(" ");
      let minuten = zahl(m.delayTimeValue);
      if (minuten === null) { const t = text.match(/(\d+)\s*Min/i); minuten = t ? +t[1] : null; }
      const gesperrt = String(m.isBlocked) === "true" || dienst === "closure" && !/Fahrstreifen|Auffahrt|Abfahrt|Anschlussstelle|Ausfahrt/i.test(text);
      let art = dienst === "closure" ? "sperrung" : dienst === "roadworks" ? "baustelle" : "warnung";
      if (dienst === "warning" && (/stau|stockend|zähfließend/i.test(text) || m.abnormalTrafficType)) art = "stau";
      const strasse = (String(m.title || "").match(/^\s*(A\s?\d+|B\s?\d+)/) || [])[1]?.replace(" ", "") || "";
      const kmT = text.match(/(\d+(?:[.,]\d+)?)\s*km\b/i);
      const st = stellenAusTitel(m.title, lat, lon, anschluss);
      const x = {
        id: m.identifier || `${dienst}-${lat}-${lon}`, art, lat, lon, gesperrt,
        minuten: minuten ?? (art === "stau" ? 10 : art === "baustelle" ? 0.5 : 0),
        titel: String(m.title || "").replace(/\s*\|\s*/g, ": ").trim(), richtung: String(m.subtitle || "").replace("->", "→").trim(),
        text: (Array.isArray(m.description) ? m.description : [m.description]).filter(Boolean).slice(0, 6).join(" ").replace(/\s+/g, " ").trim(),
        strasse, radius: gesperrt ? 250 : 500, grad: fahrtRichtung(m.title, lat, lon, anschluss),
        km: kmT && art !== "baustelle" ? Math.min(40, parseFloat(kmT[1].replace(",", "."))) : null,
        von: st?.von || null, bis: st?.bis || null, linie: linieLesen(m.geometry),
        ursache: ursacheVon(text),
      };
      x.typ = typVon(art, text, gesperrt);
      x.stufe = stufeVon(x, text);
      out.push(x);
    }
  }
  return out;
}

const STUFE_WORT = { gesperrt: "Gesperrt", stau: "Stau", zaeh: "Zähfließend", stockend: "Stockender Verkehr", baustelle: "Baustelle" };
/** Kurzer Text für das Kästchen: „Stau 4 km · von Teningen bis Freiburg-Nord · +15 Min.“ */
export function meldungKurz(m) {
  const teile = [];
  const wort = STUFE_WORT[m.stufe] || ({ unfall: "Unfall", panne: "Pannenfahrzeug", gegenstand: "Gegenstand auf der Fahrbahn", glaette: "Glätte", einschraenkung: "Einschränkung" }[m.typ]) || "Meldung";
  teile.push(`${wort}${m.strasse ? " auf der " + m.strasse.replace(/^([AB])(\d)/, "$1 $2") : ""}${m.km ? " · " + String(m.km).replace(".", ",") + " km" : ""}`);
  if (m.von?.name && m.bis?.name) teile.push(`von ${m.von.name} bis ${m.bis.name}`);
  if (m.minuten >= 1 && m.art === "stau") teile.push(`+${Math.round(m.minuten)} Min.`);
  return teile.join(" · ");
}

/** Wo liegt die Meldung auf der Route? → Meter ab Start (oder null). v = vorbereitete Navi-Route */
export function lageAufRoute(v, m, weite = 400) {
  let best = -1, bd = weite;
  for (let i = 0; i < v.punkte.length; i++) {
    const p = v.punkte[i];
    if (Math.abs(p[0] - m.lat) > 0.01) continue;
    const d = abstand(p[0], p[1], m.lat, m.lon);
    if (d < bd) { bd = d; best = i; }
  }
  return best < 0 ? null : v.d[best];
}

/** Stück der Route, auf dem die Meldung gilt (von–bis), als Linie [[lat, lon], …]. v = vorbereitete Route (punkte, d) */
export function stueckAufRoute(v, m) {
  const lage = p => p ? lageAufRoute(v, { lat: p[0], lon: p[1] }, 1500) : null;
  let a = lage(m.von?.p), b = lage(m.bis?.p);
  const hier = lageAufRoute(v, m);
  if (hier === null) return null;
  // Stelle der Meldung ist meist das Ende des Staus: Länge rückwärts, wenn von/bis fehlen
  if (a === null || b === null || b <= a || b - a > 40000) {
    if (!m.km) return null;
    a = Math.max(0, hier - m.km * 1000); b = hier;
  }
  const out = [];
  for (let i = 0; i < v.punkte.length; i++) if (v.d[i] >= a && v.d[i] <= b) out.push(v.punkte[i]);
  return out.length >= 2 ? out : null;
}

/** Lädt die Meldungen: erst direkt bei der Autobahn GmbH, sonst die Kopie, die GitHub regelmäßig holt. */
export async function meldungenLaden(bbox, { kopie = "daten/verkehr.json", holen = fetch, anschluss = null } = {}) {
  try {
    const roh = { warning: [], closure: [], roadworks: [] };
    const anfragen = [];
    for (const a of AUTOBAHNEN) for (const d of Object.keys(DIENSTE)) {
      anfragen.push(holen(`${API}/${a}/services/${d}`, { signal: AbortSignal.timeout?.(8000) }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(j => { roh[d].push(...(j[d] || j[Object.keys(j)[0]] || [])); }));
    }
    const erg = await Promise.allSettled(anfragen);
    if (erg.filter(e => e.status === "fulfilled").length < anfragen.length / 2) throw new Error("direkt nicht erreichbar");
    return { meldungen: meldungenLesen(roh, bbox, anschluss), stand: new Date().toISOString(), live: true };
  } catch {
    const r = await holen(kopie, { cache: "no-cache" });
    if (!r.ok) throw new Error("Keine Verkehrsdaten");
    const j = await r.json();
    return { meldungen: meldungenLesen(j.roh, bbox, anschluss), stand: j.stand, live: false };
  }
}

/** Welche Meldungen liegen an der Route – und gelten für unsere Fahrtrichtung? */
export function meldungenAnRoute(route, meldungen, weite = 300) {
  if (!route?.punkte?.length) return [];
  const p = route.punkte;
  return meldungen.filter(m => {
    let best = -1, bd = weite;
    for (let i = 0; i < p.length; i += 1) {
      if (Math.abs(p[i][0] - m.lat) > 0.01) continue;
      const d = abstand(p[i][0], p[i][1], m.lat, m.lon);
      if (d < bd) { bd = d; best = i; }
    }
    if (best < 0) return false;
    if (m.grad == null || p.length < 2) return true;
    const a = p[Math.max(0, best - 1)], b = p[Math.min(p.length - 1, best + 1)];
    const diff = Math.abs(((richtung(a[0], a[1], b[0], b[1]) - m.grad + 540) % 360) - 180);
    return diff <= 80;
  });
}

export function zeitText(sek) {
  const min = Math.max(1, Math.round(sek / 60));
  if (min < 60) return `${min} Min.`;
  const h = Math.floor(min / 60), r = min % 60;
  return r ? `${h} Std. ${r} Min.` : `${h} Std.`;
}

const LISTE = l => l.length <= 1 ? l.join("") : `${l.slice(0, -1).join(", ")} und ${l[l.length - 1]}`;

/** Erklärt die Route in normalem Deutsch – ohne KI, nur aus den Fakten. */
export function routeErklaeren(route, anRoute = [], modus = "auto", vergleich = null) {
  const s = [];
  const wie = { auto: "mit dem Auto", rad: "mit dem Fahrrad", fuss: "zu Fuß" }[modus];
  s.push(`${meterText(route.meter)} ${wie}, etwa ${zeitText(route.sekunden).replace(/\.$/, "")}.`);
  const haupt = (route.strassen || []).slice(0, 3).map(x => x.name);
  if (haupt.length) s.push(`Hauptsächlich über ${LISTE(haupt)}.`);
  else if (modus === "auto") s.push("Nur über kleine Straßen.");
  const st = anRoute.filter(m => m.art === "stau"), bs = anRoute.filter(m => m.art === "baustelle"), sp = anRoute.filter(m => m.art === "sperrung" && m.gesperrt), ei = anRoute.filter(m => m.art === "sperrung" && !m.gesperrt), wa = anRoute.filter(m => m.art === "warnung");
  if (st.length) s.push(`Achtung: ${st.length === 1 ? "Stau" : st.length + " Staus"} auf der Strecke${st[0].strasse ? " (" + st[0].strasse + ")" : ""} – schon eingerechnet, so gut es geht.`);
  if (sp.length) s.push(`${sp.length === 1 ? "Eine Sperrung liegt" : sp.length + " Sperrungen liegen"} in der Nähe der Strecke.`);
  if (ei.length) s.push(`${ei.length === 1 ? "Eine Einschränkung" : ei.length + " Einschränkungen"} (z. B. gesperrte Auffahrt oder Fahrstreifen) in der Nähe.`);
  if (bs.length) s.push(`${bs.length === 1 ? "Eine Baustelle" : bs.length + " Baustellen"} auf dem Weg${bs[0].strasse ? " (" + [...new Set(bs.map(b => b.strasse).filter(Boolean))].join(", ") + ")" : ""}.`);
  if (wa.length) s.push(`${wa.length === 1 ? "Eine Warnung" : wa.length + " Warnungen"} unterwegs – unten aufgelistet.`);
  if (vergleich && vergleich.sekunden - route.sekunden > 120) s.push(`Wir haben dich um die Meldungen herumgeführt: ${zeitText(vergleich.sekunden - route.sekunden)} schneller als der direkte Weg heute.`);
  return s.join(" ");
}
