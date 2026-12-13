// OMNIVIA Karten – eigene Warnzeichen (selbst gezeichnet, keine fremden Bilder)
// Dreieck mit rotem Rand wie ein Gefahrzeichen, innen ein einfaches Bild.

const ROT = "#d4213d", TINTE = "#111827";

// Auto von der Seite, Breite 40, Höhe 20 (Räder unten bei y=17)
const auto = (x, y, s = 1, farbe = TINTE, dreh = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${dreh} 20 12) scale(${s})" fill="${farbe}">
    <path d="M2 15 L4 9 Q5 6.5 8.5 6.5 L27 6.5 Q30 6.5 32 9 L36 11 Q39 12 39 15 L39 17 L2 17 Z"/>
    <circle cx="10" cy="17" r="3.4"/><circle cx="31" cy="17" r="3.4"/>
    <path d="M10 8.5 L15.5 8.5 L15.5 11.5 L8.6 11.5 Z M18 8.5 L26.5 8.5 L29.5 11.5 L18 11.5 Z" fill="#fff"/>
  </g>`;

const BILD = {
  // zwei Autos hintereinander
  stau: auto(33, 44, 0.72) + auto(24, 60, 1.05),
  // zwei Autos, die zusammenstoßen, und ein Knall
  unfall: auto(16, 58, 0.78, TINTE, 18) + auto(52, 58, 0.78, TINTE, -18) +
    `<path d="M50 42 l3 7 7-3-4 7 7 3-7 2 2 7-6-4-4 6-1-7-7 1 5-5-5-5 7 0z" fill="${ROT}"/>`,
  // Arbeiter mit Schaufel und Erdhaufen
  baustelle: `<g fill="${TINTE}"><circle cx="45" cy="44" r="4.5"/>
    <path d="M42 50 L49 50 L54 62 L58 76 L53 77 L49 66 L45 77 L40 76 L43 63 L38 60 L33 64 L30 61 L37 54 Z"/>
    <path d="M30 61 L22 74" stroke="${TINTE}" stroke-width="2.6" stroke-linecap="round"/><path d="M18 72 l8 3 -3 5 -7 -3z"/>
    <path d="M56 78 Q64 64 76 78 Z"/></g>`,
  // schleuderndes Auto mit Spuren
  glaette: auto(31, 44, 0.85, TINTE, -12) +
    `<g fill="none" stroke="${TINTE}" stroke-width="2.4" stroke-linecap="round"><path d="M36 66 q4 4 0 8 q-4 4 0 8"/><path d="M56 64 q4 4 0 8 q-4 4 0 8"/></g>`,
  // Kiste auf der Straße
  gegenstand: `<g fill="${TINTE}"><path d="M36 54 L52 48 L66 54 L66 72 L50 78 L36 72 Z"/></g>
    <path d="M36 54 L50 60 L66 54 M50 60 L50 78" fill="none" stroke="#fff" stroke-width="2"/>
    <path d="M26 80 L74 80" stroke="${TINTE}" stroke-width="3" stroke-linecap="round"/>`,
  // Auto mit kleinem Warndreieck dahinter
  panne: auto(38, 56, 0.95) +
    `<path d="M20 76 L28 61 L36 76 Z" fill="none" stroke="${ROT}" stroke-width="3" stroke-linejoin="round"/>`,
  // Ausrufezeichen
  warnung: `<rect x="46" y="44" width="8" height="22" rx="3" fill="${TINTE}"/><circle cx="50" cy="73" r="4.5" fill="${TINTE}"/>`,
  // zwei Fahrspuren, eine davon zu
  einschraenkung: `<g stroke="${TINTE}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M40 78 L40 50"/><path d="M33 57 L40 49 L47 57"/></g>
    <g stroke="${ROT}" stroke-width="5" stroke-linecap="round"><path d="M55 54 L67 70 M67 54 L55 70"/></g>`,
};

/** SVG für ein Warnzeichen. typ: stau, unfall, baustelle, glaette, gegenstand, panne, warnung, einschraenkung, sperrung */
export function zeichen(typ, groesse = 30, titel = "") {
  const t = titel ? `<title>${titel.replace(/[<&]/g, "")}</title>` : "";
  if (typ === "sperrung") {
    // rundes Verbotsschild: Durchfahrt verboten
    return `<svg class="kk-zeichen" viewBox="0 0 100 100" width="${groesse}" height="${groesse}" role="img" aria-label="Gesperrt">${t}
      <circle cx="50" cy="50" r="44" fill="#fff" stroke="${ROT}" stroke-width="12"/></svg>`;
  }
  const bild = BILD[typ] || BILD.warnung;
  return `<svg class="kk-zeichen" viewBox="0 0 100 100" width="${groesse}" height="${groesse}" role="img" aria-label="${ZEICHEN_NAME[typ] || "Warnung"}">${t}
    <path d="M50 8 Q54 8 56.5 12.5 L94 82 Q96.5 87 91 90 L9 90 Q3.5 87 6 82 L43.5 12.5 Q46 8 50 8 Z" fill="#fff" stroke="${ROT}" stroke-width="8" stroke-linejoin="round"/>
    ${bild}</svg>`;
}

export const ZEICHEN_NAME = { stau: "Stau", unfall: "Unfall", baustelle: "Baustelle", glaette: "Glätte", gegenstand: "Gegenstand auf der Fahrbahn",
  panne: "Pannenfahrzeug", warnung: "Warnung", einschraenkung: "Einschränkung", sperrung: "Gesperrt" };
