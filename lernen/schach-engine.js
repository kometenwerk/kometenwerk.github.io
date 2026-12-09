/* FIDELIA Lernen – Schach-Regeln und Kompi als Gegner (eigene Engine, alle Regeln inkl. Rochade, en passant, Umwandlung) */
(function (wurzel) {
  "use strict";
  var S = {};
  var FILES = "abcdefgh";
  S.feld = function (i) { return FILES[i & 7] + ((i >> 3) + 1); };
  S.index = function (q) { return (+q[1] - 1) * 8 + FILES.indexOf(q[0]); };
  function weiss(p) { return p && p === p.toUpperCase(); }
  function farbe(p) { return p ? (weiss(p) ? "w" : "b") : null; }

  S.ausFEN = function (fen) {
    var t = fen.trim().split(/\s+/), b = new Array(64).fill(null), r = 7, f = 0;
    t[0].split("").forEach(function (c) { if (c === "/") { r--; f = 0; } else if (/\d/.test(c)) f += +c; else { b[r * 8 + f] = c; f++; } });
    return { b: b, zug: t[1] || "w", rochade: t[2] && t[2] !== "-" ? t[2] : "", ep: t[3] && t[3] !== "-" ? S.index(t[3]) : -1, halb: +(t[4] || 0), voll: +(t[5] || 1) };
  };
  S.START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  S.zuFEN = function (s) {
    var o = "";
    for (var r = 7; r >= 0; r--) { var leer = 0; for (var f = 0; f < 8; f++) { var p = s.b[r * 8 + f]; if (!p) leer++; else { if (leer) o += leer; leer = 0; o += p; } } if (leer) o += leer; if (r) o += "/"; }
    return o + " " + s.zug + " " + (s.rochade || "-") + " " + (s.ep >= 0 ? S.feld(s.ep) : "-") + " " + s.halb + " " + s.voll;
  };

  var N = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]], K = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
  var GERADE = [[1, 0], [-1, 0], [0, 1], [0, -1]], SCHRAEG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  function auf(f, r) { return f >= 0 && f < 8 && r >= 0 && r < 8; }

  /* Wird Feld i von Farbe c angegriffen? */
  S.angegriffen = function (s, i, c) {
    var f = i & 7, r = i >> 3, b = s.b, k, j, p;
    var bauer = c === "w" ? "P" : "p", dr = c === "w" ? -1 : 1;
    if (auf(f - 1, r + dr) && b[(r + dr) * 8 + f - 1] === bauer) return true;
    if (auf(f + 1, r + dr) && b[(r + dr) * 8 + f + 1] === bauer) return true;
    var sp = c === "w" ? "N" : "n", ko = c === "w" ? "K" : "k";
    for (k = 0; k < 8; k++) { if (auf(f + N[k][0], r + N[k][1]) && b[(r + N[k][1]) * 8 + f + N[k][0]] === sp) return true; if (auf(f + K[k][0], r + K[k][1]) && b[(r + K[k][1]) * 8 + f + K[k][0]] === ko) return true; }
    var tu = c === "w" ? "R" : "r", la = c === "w" ? "B" : "b", da = c === "w" ? "Q" : "q";
    for (k = 0; k < 4; k++) {
      for (j = 1; j < 8; j++) { var x = f + GERADE[k][0] * j, y = r + GERADE[k][1] * j; if (!auf(x, y)) break; p = b[y * 8 + x]; if (p) { if (p === tu || p === da) return true; break; } }
      for (j = 1; j < 8; j++) { x = f + SCHRAEG[k][0] * j; y = r + SCHRAEG[k][1] * j; if (!auf(x, y)) break; p = b[y * 8 + x]; if (p) { if (p === la || p === da) return true; break; } }
    }
    return false;
  };
  S.koenig = function (s, c) { var k = c === "w" ? "K" : "k"; return s.b.indexOf(k); };
  S.imSchach = function (s, c) { c = c || s.zug; var k = S.koenig(s, c); return k >= 0 && S.angegriffen(s, k, c === "w" ? "b" : "w"); };

  function pseudo(s) {
    var z = [], b = s.b, c = s.zug, geg = c === "w" ? "b" : "w";
    for (var i = 0; i < 64; i++) {
      var p = b[i]; if (!p || farbe(p) !== c) continue;
      var t = p.toLowerCase(), f = i & 7, r = i >> 3, k, j, x, y, ziel;
      var add = function (von, nach, extra) { var m = { von: von, nach: nach, figur: b[von], geschlagen: b[nach] }; if (extra) for (var e in extra) m[e] = extra[e]; z.push(m); };
      if (t === "p") {
        var dr = c === "w" ? 1 : -1, start = c === "w" ? 1 : 6, letzte = c === "w" ? 7 : 0;
        var vor = function (von, nach, ex) { if ((nach >> 3) === letzte) "qrbn".split("").forEach(function (u) { var e = {}; for (var a in ex) e[a] = ex[a]; e.umw = c === "w" ? u.toUpperCase() : u; add(von, nach, e); }); else add(von, nach, ex); };
        if (auf(f, r + dr) && !b[(r + dr) * 8 + f]) { vor(i, (r + dr) * 8 + f); if (r === start && !b[(r + 2 * dr) * 8 + f]) add(i, (r + 2 * dr) * 8 + f, { doppel: true }); }
        [-1, 1].forEach(function (d) { if (!auf(f + d, r + dr)) return; var n = (r + dr) * 8 + f + d; if (b[n] && farbe(b[n]) === geg) vor(i, n); else if (n === s.ep) add(i, n, { ep: true, geschlagen: c === "w" ? "p" : "P" }); });
      } else if (t === "n" || t === "k") {
        var liste = t === "n" ? N : K;
        for (k = 0; k < 8; k++) { x = f + liste[k][0]; y = r + liste[k][1]; if (!auf(x, y)) continue; ziel = b[y * 8 + x]; if (!ziel || farbe(ziel) === geg) add(i, y * 8 + x); }
        if (t === "k") {
          var ro = s.rochade, w = c === "w";
          if ((w ? ro.indexOf("K") : ro.indexOf("k")) >= 0 && i === (w ? 4 : 60) && !b[i + 1] && !b[i + 2] && b[i + 3] === (w ? "R" : "r") && !S.angegriffen(s, i, geg) && !S.angegriffen(s, i + 1, geg) && !S.angegriffen(s, i + 2, geg)) add(i, i + 2, { rochade: "k" });
          if ((w ? ro.indexOf("Q") : ro.indexOf("q")) >= 0 && i === (w ? 4 : 60) && !b[i - 1] && !b[i - 2] && !b[i - 3] && b[i - 4] === (w ? "R" : "r") && !S.angegriffen(s, i, geg) && !S.angegriffen(s, i - 1, geg) && !S.angegriffen(s, i - 2, geg)) add(i, i - 2, { rochade: "q" });
        }
      } else {
        var richt = t === "r" ? GERADE : t === "b" ? SCHRAEG : GERADE.concat(SCHRAEG);
        for (k = 0; k < richt.length; k++) for (j = 1; j < 8; j++) { x = f + richt[k][0] * j; y = r + richt[k][1] * j; if (!auf(x, y)) break; ziel = b[y * 8 + x]; if (!ziel) add(i, y * 8 + x); else { if (farbe(ziel) === geg) add(i, y * 8 + x); break; } }
      }
    }
    return z;
  }
  S.ziehe = function (s, m) {
    var b = s.b.slice(), c = s.zug, n = { b: b, zug: c === "w" ? "b" : "w", rochade: s.rochade, ep: -1, halb: s.halb + 1, voll: s.voll + (c === "b" ? 1 : 0) };
    b[m.nach] = m.umw || b[m.von]; b[m.von] = null;
    if (m.ep) b[m.nach + (c === "w" ? -8 : 8)] = null;
    if (m.rochade === "k") { b[m.nach - 1] = b[m.nach + 1]; b[m.nach + 1] = null; }
    if (m.rochade === "q") { b[m.nach + 1] = b[m.nach - 2]; b[m.nach - 2] = null; }
    if (m.doppel) n.ep = (m.von + m.nach) / 2;
    if (m.figur.toLowerCase() === "p" || m.geschlagen) n.halb = 0;
    var weg = function (ch) { n.rochade = n.rochade.replace(ch, ""); };
    if (m.figur === "K") { weg("K"); weg("Q"); } if (m.figur === "k") { weg("k"); weg("q"); }
    [m.von, m.nach].forEach(function (q) { if (q === 0) weg("Q"); if (q === 7) weg("K"); if (q === 56) weg("q"); if (q === 63) weg("k"); });
    return n;
  };
  S.zuege = function (s) { return pseudo(s).filter(function (m) { return !S.imSchach(S.ziehe(s, m), s.zug); }); };
  S.status = function (s) {
    var z = S.zuege(s), schach = S.imSchach(s);
    if (!z.length) return schach ? "matt" : "patt";
    var fig = s.b.filter(Boolean).map(function (p) { return p.toLowerCase(); }).sort().join("");
    if (fig === "kk" || fig === "bkk" || fig === "kkn") return "remis";
    if (s.halb >= 100) return "remis";
    return schach ? "schach" : "";
  };
  S.perft = function (s, t) { if (!t) return 1; var z = S.zuege(s), n = 0; for (var i = 0; i < z.length; i++) n += S.perft(S.ziehe(s, z[i]), t - 1); return n; };

  /* ---------- Kompi denkt ---------- */
  var WERT = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, -20, -20, 10, 10, 5, 5, -5, -10, 0, 0, -10, -5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, 5, 10, 25, 25, 10, 5, 5, 10, 10, 20, 30, 30, 20, 10, 10, 50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 5, 5, 0, -20, -40, -30, 5, 10, 15, 15, 10, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 10, 15, 15, 10, 0, -30, -40, -20, 0, 0, 0, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 5, 0, 0, 0, 0, 5, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 5, 5, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 5, 10, 10, 10, 10, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 5, 0, 0, 0, 0, -10, -10, 5, 5, 5, 5, 5, 0, -10, 0, 0, 5, 5, 5, 5, 0, -5, -5, 0, 5, 5, 5, 5, 0, -5, -10, 0, 5, 5, 5, 5, 0, -10, -10, 0, 0, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [20, 30, 10, 0, 0, 10, 30, 20, 20, 20, 0, 0, 0, 0, 20, 20, -10, -20, -20, -20, -20, -20, -20, -10, -20, -30, -30, -40, -40, -30, -30, -20, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30]
  };
  function bewerte(s) {
    var w = 0;
    for (var i = 0; i < 64; i++) { var p = s.b[i]; if (!p) continue; var t = p.toLowerCase(); if (weiss(p)) w += WERT[t] + PST[t][i]; else w -= WERT[t] + PST[t][(7 - (i >> 3)) * 8 + (i & 7)]; }
    return s.zug === "w" ? w : -w;
  }
  function ordne(z) { return z.sort(function (a, b) { return ((b.geschlagen ? 10 * WERT[b.geschlagen.toLowerCase()] - WERT[b.figur.toLowerCase()] / 10 : 0) + (b.umw ? 800 : 0)) - ((a.geschlagen ? 10 * WERT[a.geschlagen.toLowerCase()] - WERT[a.figur.toLowerCase()] / 10 : 0) + (a.umw ? 800 : 0)); }); }
  var knoten = 0;
  function ruhe(s, a, b, t) {
    knoten++; var st = bewerte(s); if (st >= b) return b; if (a < st) a = st; if (t <= 0) return a;
    var z = ordne(S.zuege(s).filter(function (m) { return m.geschlagen || m.umw; }));
    for (var i = 0; i < z.length; i++) { var v = -ruhe(S.ziehe(s, z[i]), -b, -a, t - 1); if (v >= b) return b; if (v > a) a = v; }
    return a;
  }
  function suche(s, tiefe, a, b, ruheTiefe, ply) {
    knoten++;
    var z = S.zuege(s);
    if (!z.length) return S.imSchach(s) ? -100000 + ply : 0;
    if (tiefe <= 0) return ruheTiefe ? ruhe(s, a, b, ruheTiefe) : bewerte(s);
    ordne(z);
    for (var i = 0; i < z.length; i++) { var v = -suche(S.ziehe(s, z[i]), tiefe - 1, -b, -a, ruheTiefe, ply + 1); if (v >= b) return b; if (v > a) a = v; }
    return a;
  }
  /* stufe 1–5 */
  S.besterZug = function (s, stufe) {
    var z = S.zuege(s); if (!z.length) return null;
    if (stufe <= 1) { var cap = z.filter(function (m) { return m.geschlagen; }); return Math.random() < .4 && cap.length ? cap[Math.floor(Math.random() * cap.length)] : z[Math.floor(Math.random() * z.length)]; }
    var tiefe = [0, 0, 1, 2, 3, 4][stufe], ruheT = stufe >= 4 ? 4 : stufe === 3 ? 2 : 0, streu = [0, 0, 120, 40, 10, 0][stufe];
    knoten = 0; ordne(z);
    var best = null, bestV = -Infinity;
    for (var i = 0; i < z.length; i++) {
      var v = -suche(S.ziehe(s, z[i]), tiefe - 1, -Infinity, -bestV + streu, ruheT, 1) + (streu ? Math.random() * streu : 0);
      if (v > bestV) { bestV = v; best = z[i]; }
    }
    return best;
  };
  /* Rätsel: Matt in n prüfen */
  S.mattIn = function (s, n) {
    var z = S.zuege(s);
    for (var i = 0; i < z.length; i++) if (S.erzwingtMatt(S.ziehe(s, z[i]), n - 1)) return z[i];
    return null;
  };
  S.erzwingtMatt = function (s, n) { /* s: Gegner ist am Zug, wir haben gerade gezogen */
    var z = S.zuege(s);
    if (!z.length) return S.imSchach(s);
    if (n <= 0) return false;
    for (var i = 0; i < z.length; i++) if (!S.mattIn(S.ziehe(s, z[i]), n)) return false;
    return true;
  };

  if (typeof module !== "undefined" && module.exports) module.exports = S; else wurzel.SchachEngine = S;
})(this);
