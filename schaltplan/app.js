// Kometenwerk Schaltplan – virtuelles Steckbrett. Bauteile werden zwischen zwei Löcher gesteckt.
// Die Simulation sucht alle Wege von + nach − und rechnet jeden Weg als Reihenschaltung (für Einsteiger-Schaltungen gedacht).
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-schaltplan";
  var SP = 30, ZEILEN = ["+o", "-o", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "+u", "-u"], G = 22, X0 = 40, Y0 = 26;
  var VF = { rot: 2.0, gelb: 2.1, gruen: 2.2, blau: 3.0, weiss: 3.1 }, LEDFARBE = { rot: "#ef4444", gelb: "#facc15", gruen: "#22c55e", blau: "#3b82f6", weiss: "#f1f5f9" };
  var D = KW.load(KEY, null) || { quelle: 5, teile: [{ typ: "led", a: "c5", b: "c6", farbe: "rot" }, { typ: "r", a: "d6", b: "d10", ohm: 220 }, { typ: "draht", a: "+o5", b: "b5" }, { typ: "draht", a: "a10", b: "-o10" }] };
  var sichern = function () { KW.save(KEY, D); };
  var werkzeug = "led", erster = null, gedrueckt = {};
  function zeileY(z) { var i = ZEILEN.indexOf(z), y = Y0 + i * G; if (i >= 2) y += 12; if (i >= 7) y += 22; if (i >= 12) y += 12; return y; }
  function loch(id) { var m = id.match(/^([+-][ou]|[a-j])(\d+)$/); return m ? { z: m[1], s: +m[2] } : null; }
  function pos(id) { var l = loch(id); return { x: X0 + (l.s - 1) * G, y: zeileY(l.z) }; }
  function netz(id) { var l = loch(id); if (l.z.length === 2) return "rail" + l.z; return (("abcde".indexOf(l.z) >= 0) ? "o" : "u") + l.s; }
  function ohmText(r) { return r >= 1e6 ? (r / 1e6).toString().replace(".", ",") + " MΩ" : r >= 1000 ? (r / 1000).toString().replace(".", ",") + " kΩ" : r + " Ω"; }

  /* ---------- Simulation ---------- */
  function simulieren() {
    var eltern = {}; function f(x) { while (eltern[x] && eltern[x] !== x) x = eltern[x]; return x; } function u(a, b) { a = f(a); b = f(b); if (a !== b) eltern[a] = b; }
    D.teile.forEach(function (t) { if (t.typ === "draht" || (t.typ === "taster" && t.zu)) u(netz(t.a), netz(t.b)); });
    u("rail+o", "rail+u"); u("rail-o", "rail-u"); // Schienen oben und unten verbunden (wie mit zwei Kabeln an der Quelle)
    var PLUS = f("rail+o"), MINUS = f("rail-o"), out = { meldungen: [], led: {} };
    if (PLUS === MINUS) { out.stufe = "schlecht"; out.meldungen.push("⚡ Kurzschluss! Plus und Minus sind direkt verbunden – das kann Akku oder Arduino kaputt machen."); return out; }
    var kanten = D.teile.map(function (t, i) { return { i: i, t: t, a: f(netz(t.a)), b: f(netz(t.b)) }; }).filter(function (k) { return (k.t.typ === "r" || k.t.typ === "led") && k.a !== k.b; });
    var wege = [];
    (function dfs(n, besucht, weg) {
      if (n === MINUS) { wege.push(weg.slice()); return; }
      if (wege.length > 40) return;
      kanten.forEach(function (k) { if (weg.indexOf(k) >= 0) return; var nach = k.a === n ? k.b : k.b === n ? k.a : null; if (!nach || besucht[nach]) return; besucht[nach] = true; weg.push({ k: k, vorwaerts: k.a === n }); dfs(nach, besucht, weg); weg.pop(); besucht[nach] = false; });
    })(PLUS, (function () { var b = {}; b[PLUS] = true; return b; })(), []);
    if (!wege.length) { out.stufe = ""; out.meldungen.push("Kein geschlossener Stromkreis von + nach −. Verbinde die Bauteile mit der Plus- und der Minus-Schiene."); return out; }
    out.stufe = "gut";
    wege.forEach(function (w, wi) {
      var R = 0, Vf = 0, sperrt = false, leds = [];
      w.forEach(function (s) { var t = s.k.t; if (t.typ === "r") R += t.ohm; else { leds.push(s.k.i); Vf += VF[t.farbe] || 2; if (!s.vorwaerts) sperrt = true; } });
      var name = "Weg " + (wi + 1) + ": ";
      if (sperrt) { out.meldungen.push(name + "Eine LED steckt falsch herum (langes Bein = + muss Richtung Plus) – hier fließt kein Strom."); return; }
      if (D.quelle <= Vf) { out.meldungen.push(name + "Die Spannung (" + D.quelle + " V) reicht nicht für " + leds.length + " LEDs in Reihe."); return; }
      if (R === 0) { out.stufe = "schlecht"; out.meldungen.push(name + (leds.length ? "🔥 Ohne Vorwiderstand brennt die LED sofort durch! Bau einen Widerstand ein (bei " + D.quelle + " V z. B. " + ohmText(vorwiderstand(D.quelle, Vf, 0.015)) + ")." : "Kurzschluss!")); leds.forEach(function (i) { out.led[i] = "kaputt"; }); return; }
      var I = (D.quelle - Vf) / R * 1000;
      leds.forEach(function (i) { out.led[i] = Math.max(out.led[i] || 0, I); });
      var txt = name + "Strom " + I.toFixed(1).replace(".", ",") + " mA";
      if (leds.length && I > 30) { out.stufe = "schlecht"; txt += " – 🔥 zu viel für eine LED (max. ca. 20 mA). Nimm einen größeren Widerstand."; leds.forEach(function (i) { out.led[i] = "kaputt"; }); }
      else if (leds.length && I > 20) { if (out.stufe === "gut") out.stufe = "warn"; txt += " – sehr hell, an der Grenze. Etwas größerer Widerstand ist sicherer."; }
      else if (leds.length && I < 1) txt += " – die LED leuchtet kaum. Kleinerer Widerstand?";
      else if (leds.length) txt += " – passt, die LED leuchtet. ✔";
      out.meldungen.push(txt);
    });
    if (wege.length > 1) out.meldungen.push("Hinweis: Es gibt mehrere Wege. Jeder Weg wird hier einzeln gerechnet – bei gemeinsamen Widerständen ist der echte Strom etwas kleiner.");
    return out;
  }
  var E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];
  function vorwiderstand(U, Vf, I) { var r = (U - Vf) / I; for (var d = 1; d <= 1e6; d *= 10) for (var i = 0; i < E12.length; i++) if (E12[i] * d >= r) return Math.round(E12[i] * d); return 1e6; }

  /* ---------- Zeichnen ---------- */
  function zeichnen() {
    var sim = simulieren(), W = X0 + (SP - 1) * G + 30, H = zeileY("-u") + 30;
    var s = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Steckbrett mit ' + D.teile.length + ' Bauteilen">';
    s += '<rect x="8" y="6" width="' + (W - 16) + '" height="' + (H - 12) + '" rx="10" fill="#f5f2e8" stroke="#d6d0bd"/>';
    [["+o", "#ef4444"], ["-o", "#3b82f6"], ["+u", "#ef4444"], ["-u", "#3b82f6"]].forEach(function (r) { var y = zeileY(r[0]); s += '<line x1="' + (X0 - 10) + '" y1="' + (y + (r[0][0] === "+" ? -9 : 9)) + '" x2="' + (W - 22) + '" y2="' + (y + (r[0][0] === "+" ? -9 : 9)) + '" stroke="' + r[1] + '" stroke-width="2"/><text x="18" y="' + (y + 4) + '" font-size="13" font-weight="700" fill="' + r[1] + '">' + r[0][0] + "</text>"; });
    s += '<rect x="' + (X0 - 10) + '" y="' + (zeileY("e") + 14) + '" width="' + ((SP - 1) * G + 20) + '" height="10" fill="#e7e1cf"/>';
    ZEILEN.forEach(function (z) { if (z.length === 1) s += '<text x="20" y="' + (zeileY(z) + 4) + '" font-size="11" fill="#8a8370">' + z + "</text>"; for (var c = 1; c <= SP; c++) { var id = z + c, p = pos(id); s += '<rect class="loch" data-l="' + id + '" x="' + (p.x - 5) + '" y="' + (p.y - 5) + '" width="10" height="10" rx="2" fill="' + (erster === id ? "#ff8a3c" : "#3b3a36") + '" opacity="' + (erster === id ? 1 : .75) + '"/>'; } });
    for (var c = 1; c <= SP; c += 5) s += '<text x="' + (X0 + (c - 1) * G - 4) + '" y="' + (zeileY("a") - 8) + '" font-size="9" fill="#8a8370">' + c + "</text>";
    D.teile.forEach(function (t, i) {
      var a = pos(t.a), b = pos(t.b), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI;
      s += '<g class="teil" data-t="' + i + '" style="cursor:pointer">';
      if (t.typ === "draht") s += '<path d="M' + a.x + " " + a.y + " Q " + mx + " " + (my - 18) + " " + b.x + " " + b.y + '" stroke="' + (t.farbe || "#16a34a") + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
      else {
        s += '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#9ca3af" stroke-width="2.5"/><g transform="translate(' + mx + " " + my + ") rotate(" + ang + ')">';
        if (t.typ === "r") s += '<rect x="-14" y="-6" width="28" height="12" rx="5" fill="#d2b48c" stroke="#8b6b3d"/>' + ringe(t.ohm).map(function (f, k) { return '<rect x="' + (-9 + k * 5) + '" y="-6" width="2.6" height="12" fill="' + f + '"/>'; }).join("");
        else if (t.typ === "led") { var st = sim.led[i], an = typeof st === "number" && st >= 1, kap = st === "kaputt", col = LEDFARBE[t.farbe]; s += (an ? '<circle r="' + Math.min(22, 8 + st / 2) + '" fill="' + col + '" opacity=".35"/>' : "") + '<circle r="8" fill="' + (kap ? "#444" : col) + '" stroke="#555" opacity="' + (an || kap ? 1 : .55) + '"/>' + (kap ? '<text x="-6" y="5" font-size="12">💥</text>' : "") + '<text x="-13" y="-10" font-size="9" fill="#555">+</text>'; }
        else if (t.typ === "taster") s += '<rect x="-10" y="-10" width="20" height="20" rx="3" fill="#374151"/><circle r="6" fill="' + (t.zu ? "#22c55e" : "#ef4444") + '"/>';
        s += "</g>";
      }
      s += "</g>";
    });
    s += "</svg>";
    var w = { led: "💡 LED", r: "〰️ Widerstand", taster: "🔘 Taster", draht: "➰ Kabel", weg: "🗑️ Entfernen" };
    app.innerHTML = '<div class="sp-werkzeug" role="toolbar" aria-label="Bauteil wählen">' + Object.keys(w).map(function (k) { return '<button type="button" data-w="' + k + '" aria-pressed="' + (werkzeug === k) + '">' + w[k] + "</button>"; }).join("") + '</div><p class="muted sp-hinweis">' + (werkzeug === "weg" ? "Tippe auf ein Bauteil, um es zu entfernen." : erster ? "Jetzt das zweite Loch antippen." : "Tippe auf zwei Löcher, um das Bauteil dazwischen zu stecken." + (werkzeug === "led" ? " Erstes Loch = langes Bein (+)." : "")) + " Tipp auf einen Taster, um ihn zu drücken.</p>" +
      '<div class="sp-brett">' + s + "</div>" +
      '<div class="row" style="align-items:center;margin-top:8px"><label class="row" style="gap:6px;align-items:center">Stromquelle <select class="inp" id="q" style="width:auto">' + [[5, "Arduino 5 V"], [3.3, "Arduino 3,3 V"], [9, "9-V-Block"], [4.5, "3 × AA (4,5 V)"]].map(function (q) { return '<option value="' + q[0] + '"' + (D.quelle === q[0] ? " selected" : "") + ">" + q[1] + "</option>"; }).join("") + '</select></label><button type="button" class="btn small" id="leer">Alles abräumen</button></div>' +
      '<div class="sp-erg ' + sim.stufe + '" aria-live="polite"><b>Ergebnis</b><ul>' + sim.meldungen.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul></div>" + rechner();
    $$("[data-w]").forEach(function (b) { b.onclick = function () { werkzeug = b.getAttribute("data-w"); erster = null; zeichnen(); }; });
    $$(".loch").forEach(function (l) { l.onclick = function () { lochTipp(l.getAttribute("data-l")); }; });
    $$(".teil").forEach(function (g) { g.onclick = function (e) { e.stopPropagation(); var i = +g.getAttribute("data-t"), t = D.teile[i]; if (werkzeug === "weg") { D.teile.splice(i, 1); sichern(); zeichnen(); } else if (t.typ === "taster") { t.zu = !t.zu; zeichnen(); } else teilBearbeiten(t); }; });
    $("#q").onchange = function () { D.quelle = +this.value; sichern(); zeichnen(); };
    $("#leer").onclick = function () { if (!confirm("Alle Bauteile entfernen?")) return; D.teile = []; sichern(); zeichnen(); };
    rechnerVerbinden();
  }
  function lochTipp(id) {
    if (werkzeug === "weg") return;
    if (!erster) { erster = id; return zeichnen(); }
    if (erster === id) { erster = null; return zeichnen(); }
    var t = { typ: werkzeug, a: erster, b: id };
    if (werkzeug === "r") t.ohm = 220; if (werkzeug === "led") t.farbe = "rot"; if (werkzeug === "taster") t.zu = false; if (werkzeug === "draht") t.farbe = ["#16a34a", "#dc2626", "#2563eb", "#f59e0b", "#111827"][D.teile.length % 5];
    D.teile.push(t); erster = null; sichern(); zeichnen();
    if (werkzeug === "r") teilBearbeiten(t);
  }
  function teilBearbeiten(t) {
    var d = KWT.sheet(t.typ === "r" ? '<h2>Widerstand</h2><label class="field"><span>Wert</span><select class="inp" id="v">' + [100, 150, 220, 330, 470, 680, 1000, 2200, 4700, 10000, 100000].map(function (o) { return '<option value="' + o + '"' + (t.ohm === o ? " selected" : "") + ">" + ohmText(o) + "</option>"; }).join("") + '</select></label><div class="sheet-foot"><button class="btn primary" data-x>Fertig</button></div>'
      : t.typ === "led" ? '<h2>LED</h2><label class="field"><span>Farbe</span><select class="inp" id="v">' + Object.keys(VF).map(function (f) { return '<option value="' + f + '"' + (t.farbe === f ? " selected" : "") + ">" + f + " (" + String(VF[f]).replace(".", ",") + " V)</option>"; }).join("") + '</select></label><button class="btn" id="dreh">↔ Umdrehen</button><div class="sheet-foot"><button class="btn primary" data-x>Fertig</button></div>'
        : '<h2>Kabel</h2><p class="muted">Kabel verbinden zwei Reihen ohne Widerstand.</p><div class="sheet-foot"><button class="btn primary" data-x>Fertig</button></div>');
    if ($("#v", d)) $("#v", d).onchange = function () { if (t.typ === "r") t.ohm = +this.value; else t.farbe = this.value; sichern(); zeichnen(); };
    if ($("#dreh", d)) $("#dreh", d).onclick = function () { var x = t.a; t.a = t.b; t.b = x; sichern(); zeichnen(); KW.toast("LED umgedreht."); };
  }
  /* ---------- Rechner ---------- */
  var FARBEN = [["schwarz", "#111"], ["braun", "#7c3f12"], ["rot", "#dc2626"], ["orange", "#f97316"], ["gelb", "#facc15"], ["grün", "#16a34a"], ["blau", "#2563eb"], ["violett", "#7c3aed"], ["grau", "#9ca3af"], ["weiß", "#fff"]];
  function ringe(ohm) { var s = String(Math.round(ohm)), m = s.length - 2; if (s.length < 2) { s = "0" + s; m = 0; } return [FARBEN[+s[0]][1], FARBEN[+s[1]][1], FARBEN[Math.max(0, m)][1], "#c9a227"]; }
  function rechner() {
    return '<section class="card sp-rechner"><h3 style="margin-top:0">🎨 Farbringe ablesen</h3><div class="row">' + [0, 1, 2].map(function (k) { return '<label class="field"><span>' + ["1. Ring", "2. Ring", "Multiplikator"][k] + '</span><select class="inp" data-ring="' + k + '">' + FARBEN.map(function (f, i) { return '<option value="' + i + '"' + ((k === 0 && i === 2) || (k === 1 && i === 2) || (k === 2 && i === 1) ? " selected" : "") + ">" + f[0] + "</option>"; }).join("") + "</select></label>"; }).join("") + '</div><div class="sp-ringe" id="rv"></div><div class="sp-wert" id="rw"></div></section>' +
      '<section class="card sp-rechner"><h3 style="margin-top:0">💡 Vorwiderstand für eine LED</h3><div class="row"><label class="field"><span>Spannung (V)</span><input class="inp" id="vu" value="5" inputmode="decimal"></label><label class="field"><span>LED</span><select class="inp" id="vl">' + Object.keys(VF).map(function (f) { return '<option value="' + VF[f] + '">' + f + "</option>"; }).join("") + '</select></label><label class="field"><span>Strom (mA)</span><input class="inp" id="vi" value="15" inputmode="decimal"></label></div><div class="sp-wert" id="vr"></div><p class="muted" style="margin:4px 0 0">Formel: R = (U − U<sub>LED</sub>) : I – aufgerundet auf den nächsten Normwert (E12).</p></section>';
  }
  function rechnerVerbinden() {
    function farbe() { var r = $$("[data-ring]").map(function (s) { return +s.value; }), w = (r[0] * 10 + r[1]) * Math.pow(10, r[2]); $("#rv").innerHTML = r.map(function (i) { return '<span class="sp-ring" style="background:' + FARBEN[i][1] + '"></span>'; }).join("") + '<span class="sp-ring" style="background:#c9a227" title="Toleranz gold"></span>'; $("#rw").textContent = "= " + ohmText(w); }
    function vor() { var u = parseFloat($("#vu").value.replace(",", ".")), vf = +$("#vl").value, i = parseFloat($("#vi").value.replace(",", ".")) / 1000; if (!(u > vf) || !(i > 0)) { $("#vr").textContent = "Die Spannung muss größer als die LED-Spannung sein."; return; } var exakt = (u - vf) / i; $("#vr").textContent = "≈ " + Math.round(exakt) + " Ω → nimm " + ohmText(vorwiderstand(u, vf, i)); }
    $$("[data-ring]").forEach(function (s) { s.onchange = farbe; }); ["#vu", "#vl", "#vi"].forEach(function (s) { $(s).oninput = vor; $(s).onchange = vor; }); farbe(); vor();
  }
  zeichnen();
  KW.footer("schaltplan", function () { return D; }, function (d) { if (d && d.teile) { D = d; sichern(); zeichnen(); } });
})();
