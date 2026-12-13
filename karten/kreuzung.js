// OMNIVIA Karten – gezeichnetes Bild der nächsten Abfahrt oder Kreuzung (mit Fahrspuren und Schild)
// Das Bild wird aus den Kartendaten erzeugt: Spuren aus OpenStreetMap, sonst eine einfache Annahme.

const W = 360, H = 170, HORIZONT = 34, MITTE = 180;
const STRASSE = "#3b4252", RAND = "#e5e7eb", AN = "#6366f1", AN_HELL = "rgba(99,102,241,.55)";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

// halbe Straßenbreite in der Höhe y (Perspektive: oben schmal, unten breit)
const halb = y => 46 + (y - HORIZONT) / (H - HORIZONT) * 118;
const xBei = (f, y) => MITTE + (f - 0.5) * 2 * halb(y);

const PFEIL = { left: "↰", slight_left: "↖", sharp_left: "↙", right: "↱", slight_right: "↗", sharp_right: "↘", through: "↑", reverse: "↶", merge_to_left: "↖", merge_to_right: "↗", none: "↑" };
const pfeilText = p => String(p || "through").split(";").map(x => PFEIL[x] || "↑").join("");

/** Soll für diesen Schritt ein Bild gezeigt werden? */
export function hatBild(schritt, bis, modus) {
  if (!schritt || modus !== "auto") return false;
  if (schritt.typ === "abfahrt" || schritt.typ === "auffahrt") return bis < 1200;
  return !!(schritt.spuren && schritt.spuren.length >= 2 && bis < 500);
}

/** SVG-Bild. schritt = Navi-Schritt (typ, spuren, name, richtungZiel, dreh) */
export function kreuzungsBild(schritt) {
  const ab = schritt.typ === "abfahrt", auf = schritt.typ === "auffahrt";
  let spuren = schritt.spuren;
  // ohne Spurdaten: Autobahn mit 3 Spuren, die rechte führt raus
  if (!spuren && (ab || auf)) spuren = [{ pfeile: "through" }, { pfeile: "through" }, { pfeile: ab ? "slight_right" : "through", passt: true }];
  if (!spuren) spuren = [{ pfeile: "through", passt: true }];
  const n = spuren.length;
  let s = `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(beschreibung(schritt, spuren))}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="kkHimmel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset="1" stop-color="#312e81"/></linearGradient></defs>
    <rect width="${W}" height="${H}" fill="url(#kkHimmel)"/>
    <rect y="${HORIZONT}" width="${W}" height="${H - HORIZONT}" fill="#14532d" opacity=".55"/>`;
  // Abfahrt: Rampe nach rechts
  if (ab) {
    s += `<path d="M${xBei(0.86, H)} ${H} C ${xBei(1, 110)} 110, ${W - 40} 84, ${W + 4} 62 L ${W + 4} 92 C ${W - 50} 112, ${xBei(1.1, 140)} 140, ${xBei(1.12, H) + 30} ${H} Z" fill="${STRASSE}"/>
      <path d="M${xBei(0.93, H) + 8} ${H} C ${xBei(1.02, 120)} 116, ${W - 46} 92, ${W} 76" fill="none" stroke="${AN}" stroke-width="16" stroke-linecap="round" opacity=".9"/>
      <path d="M${W - 22} 66 L${W - 2} 74 L${W - 18} 90" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  // Fahrbahn
  s += `<path d="M${xBei(0, HORIZONT)} ${HORIZONT} L${xBei(1, HORIZONT)} ${HORIZONT} L${xBei(1, H)} ${H} L${xBei(0, H)} ${H} Z" fill="${STRASSE}"/>`;
  // Spuren: passende hell hinterlegt
  spuren.forEach((sp, i) => {
    if (!sp.passt) return;
    const a = i / n, b = (i + 1) / n;
    s += `<path d="M${xBei(a, HORIZONT + 30)} ${HORIZONT + 30} L${xBei(b, HORIZONT + 30)} ${HORIZONT + 30} L${xBei(b, H)} ${H} L${xBei(a, H)} ${H} Z" fill="${AN_HELL}"/>`;
  });
  // Ränder und Trennlinien
  s += `<path d="M${xBei(0, HORIZONT)} ${HORIZONT} L${xBei(0, H)} ${H} M${xBei(1, HORIZONT)} ${HORIZONT} L${xBei(1, H)} ${H}" stroke="${RAND}" stroke-width="3"/>`;
  for (let i = 1; i < n; i++) s += `<path d="M${xBei(i / n, HORIZONT)} ${HORIZONT} L${xBei(i / n, H)} ${H}" stroke="${RAND}" stroke-width="2.5" stroke-dasharray="14 12"/>`;
  // Pfeile auf den Spuren
  spuren.forEach((sp, i) => {
    const x = xBei((i + 0.5) / n, 140);
    s += `<text x="${x}" y="152" text-anchor="middle" font-size="${n > 4 ? 22 : 28}" font-weight="700" fill="${sp.passt ? "#fff" : "rgba(255,255,255,.4)"}" font-family="system-ui,sans-serif">${esc(pfeilText(sp.pfeile))}</text>`;
  });
  s += schild(schritt);
  return s + `</svg>`;
}

/** Schild oben: blau für Autobahn-Ab- und Auffahrten, weiß für Straßen im Ort */
function schild(schritt) {
  const ab = schritt.typ === "abfahrt", auf = schritt.typ === "auffahrt";
  const name = ab ? String(schritt.name || "").replace(/^die Abfahrt\s*/, "") : auf ? "" : String(schritt.name || "").split(" · ")[0];
  const ziel = schritt.richtungZiel || "";
  const zeilen = [name, ziel].filter(Boolean);
  if (!zeilen.length) return "";
  const lang = Math.max(...zeilen.map(z => z.length));
  const breit = Math.min(220, Math.max(110, lang * 9.5 + 46));
  const x = ab ? W - breit - 12 : (W - breit) / 2, hoch = 12 + zeilen.length * 18;
  const blau = ab || auf;
  const pfeil = ab ? "↗" : auf ? "↑" : "";
  return `<g font-family="system-ui,sans-serif" font-weight="700">
    <rect x="${x}" y="4" width="${breit}" height="${hoch}" rx="6" fill="${blau ? "#1d4ed8" : "#fff"}" stroke="${blau ? "#fff" : "#111827"}" stroke-width="2"/>
    ${pfeil ? `<text x="${x + 14}" y="${4 + hoch / 2 + 8}" font-size="22" fill="#fff" text-anchor="middle">${pfeil}</text>` : ""}
    ${zeilen.map((z, i) => `<text x="${x + (pfeil ? 28 : 10)}" y="${22 + i * 18}" font-size="${i === 0 && ziel && name ? 14 : 15}" fill="${blau ? "#fff" : "#111827"}">${esc(kuerzen(z, Math.floor((breit - 36) / 8.4)))}</text>`).join("")}
  </g>`;
}

const kuerzen = (t, n) => t.length > n ? t.slice(0, n - 1) + "…" : t;

function beschreibung(schritt, spuren) {
  const n = spuren.length, an = spuren.map((x, i) => x.passt ? i + 1 : 0).filter(Boolean);
  const welche = an.length === 1 ? (an[0] === n ? "die rechte Spur" : an[0] === 1 ? "die linke Spur" : `Spur ${an[0]} von ${n}`) : `die Spuren ${an.join(" und ")} von ${n}`;
  const was = schritt.typ === "abfahrt" ? `Abfahrt ${String(schritt.name || "").replace(/^die Abfahrt\s*/, "")}` : schritt.name || "Kreuzung";
  return `${was}${schritt.richtungZiel ? ", Richtung " + schritt.richtungZiel : ""}: Nimm ${welche}.`;
}
