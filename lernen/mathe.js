/* FIDELIA Lernen – Mathe: Aufgaben werden immer neu erzeugt, mit Lösungsweg */
(function () {
  "use strict";
  var g = L.ganz, esc = L.esc;
  function zahl(t) { var s = String(t).trim().replace(/\s/g, "").replace(/[€%°]|cm²|cm³|cm|m²|m/g, "").replace(",", "."); return s === "" ? NaN : Number(s); }
  function ggt(a, b) { return b ? ggt(b, a % b) : Math.abs(a); }
  function num(loesung, weg, frage, gross, extra) {
    return Object.assign({ art: "tippen", zahl: true, frage: frage, gross: gross, loesung: String(loesung).replace(".", ","), weg: weg, pruefe: function (a) { return Math.abs(zahl(a) - loesung) < 1e-9 ? "ok" : "no"; } }, extra || {});
  }
  function torte(z, n) {
    var s = '<svg viewBox="-55 -55 110 110" width="120" height="120" style="display:block;margin:0 auto 12px" aria-hidden="true">';
    for (var i = 0; i < n; i++) {
      var a1 = 2 * Math.PI * i / n - Math.PI / 2, a2 = 2 * Math.PI * (i + 1) / n - Math.PI / 2;
      s += '<path d="M0 0 L' + (50 * Math.cos(a1)).toFixed(2) + " " + (50 * Math.sin(a1)).toFixed(2) + " A50 50 0 " + (n === 1 ? 1 : 0) + " 1 " + (50 * Math.cos(a2)).toFixed(2) + " " + (50 * Math.sin(a2)).toFixed(2) + ' Z" fill="' + (i < z ? "#16a34a" : "var(--soft)") + '" stroke="var(--card)" stroke-width="2"/>';
    }
    return s + "</svg>";
  }
  var GEN = {
    kopf: function () {
      var art = g(0, 3), a, b;
      if (art === 0) { a = g(12, 89); b = g(11, 79); return num(a + b, [a + " + " + b + " = " + (a + b)], "Rechne im Kopf:", a + " + " + b + " = ?"); }
      if (art === 1) { a = g(40, 150); b = g(11, a - 5); return num(a - b, [a + " − " + b + " = " + (a - b)], "Rechne im Kopf:", a + " − " + b + " = ?"); }
      if (art === 2) { a = g(3, 12); b = g(3, 12); return num(a * b, ["Einmaleins: " + a + " · " + b + " = " + (a * b)], "Rechne im Kopf:", a + " · " + b + " = ?"); }
      b = g(3, 12); a = b * g(3, 12); return num(a / b, ["Frage: Wie oft passt " + b + " in " + a + "?", b + " · " + a / b + " = " + a + ", also " + a + " : " + b + " = " + a / b], "Rechne im Kopf:", a + " : " + b + " = ?");
    },
    brueche: function () {
      var art = g(0, 2);
      if (art === 0) {
        var n = L.zufall([3, 4, 5, 6, 8]), z = g(1, n - 1), k = L.zufall([2, 3, 4]); var t = ggt(z, n), zz = z / t, nn = n / t;
        return { art: "tippen", frage: "Kürze so weit wie möglich (schreib z. B. 2/3):", gross: (z * k) + "/" + (n * k), html: torte(z * k, n * k), loesung: zz + "/" + nn, platz: "z. B. 2/3", weg: ["Größte Zahl suchen, durch die Zähler und Nenner teilbar sind: " + (k * t), (z * k) + " : " + (k * t) + " = " + zz + " und " + (n * k) + " : " + (k * t) + " = " + nn, "Ergebnis: " + zz + "/" + nn],
          pruefe: function (a) { var m = String(a).replace(/\s/g, "").match(/^(\d+)\/(\d+)$/); if (!m) return zz === nn * 1 && zahl(a) === 1 ? "ok" : "no"; return +m[1] === zz && +m[2] === nn ? "ok" : (+m[1] * nn === +m[2] * zz ? "fast" : "no"); } };
      }
      if (art === 1) {
        var n2 = L.zufall([5, 6, 7, 8, 9, 10, 12]), a = g(1, n2 - 2), b = g(1, n2 - a - 1), s = a + b;
        return { art: "tippen", frage: "Addiere (schreib z. B. 3/5):", gross: a + "/" + n2 + " + " + b + "/" + n2, html: torte(a + b, n2), loesung: s + "/" + n2, platz: "z. B. 3/5", weg: ["Gleicher Nenner → nur die Zähler addieren: " + a + " + " + b + " = " + s, "Der Nenner bleibt " + n2 + ": " + s + "/" + n2],
          pruefe: function (x) { var m = String(x).replace(/\s/g, "").match(/^(\d+)\/(\d+)$/); return m && +m[1] * n2 === +m[2] * s ? "ok" : "no"; } };
      }
      var p = L.mischen([[1, 2], [1, 3], [2, 3], [3, 4], [1, 4], [2, 5], [3, 5], [5, 6]]).slice(0, 2); if (p[0][0] * p[1][1] === p[1][0] * p[0][1]) p[1] = [4, 5];
      var gr = p[0][0] / p[0][1] > p[1][0] / p[1][1] ? 0 : 1;
      return { art: "wahl", frage: "Welcher Bruch ist größer?", gross: "", html: '<div style="display:flex;justify-content:center;gap:24px">' + torte(p[0][0], p[0][1]) + torte(p[1][0], p[1][1]) + "</div>", optionen: [p[0][0] + "/" + p[0][1], p[1][0] + "/" + p[1][1]], richtig: gr, erkl: "Tipp: Vergleiche die Torten – oder bring beide Brüche auf den gleichen Nenner." };
    },
    prozent: function () {
      var p = L.zufall([10, 20, 25, 50, 75, 5, 30]), G = L.zufall([20, 40, 60, 80, 120, 200, 300, 400]); var W = G * p / 100;
      if (W !== Math.round(W)) { G = 200; W = G * p / 100; }
      return num(W, ["1 % von " + G + " = " + G + " : 100 = " + (G / 100).toString().replace(".", ","), p + " % = " + p + " · " + (G / 100).toString().replace(".", ",") + " = " + String(W).replace(".", ",")], "Prozentrechnung:", p + " % von " + G + " = ?");
    },
    gleich: function () {
      var x = g(1, 12), a = g(2, 9), b = g(1, 20), c = a * x + b;
      return num(x, [a + "x + " + b + " = " + c + "   | − " + b, a + "x = " + (c - b) + "   | : " + a, "x = " + x], "Löse die Gleichung:", a + "x + " + b + " = " + c + "<br><small class=\"muted\">x = ?</small>");
    },
    geo: function () {
      var art = g(0, 3), a = g(3, 15), b = g(2, 12);
      if (art === 0) return num(a * b, ["Fläche Rechteck = Länge · Breite", a + " · " + b + " = " + a * b + " cm²"], "Wie groß ist die Fläche des Rechtecks?", a + " cm × " + b + " cm", { html: rechteck(a, b) });
      if (art === 1) return num(2 * (a + b), ["Umfang Rechteck = 2 · (Länge + Breite)", "2 · (" + a + " + " + b + ") = " + 2 * (a + b) + " cm"], "Wie groß ist der Umfang des Rechtecks?", a + " cm × " + b + " cm", { html: rechteck(a, b) });
      if (art === 2) { var gg = 2 * g(2, 9), h = g(3, 12); return num(gg * h / 2, ["Fläche Dreieck = Grundseite · Höhe : 2", gg + " · " + h + " : 2 = " + gg * h / 2 + " cm²"], "Fläche des Dreiecks (in cm²)?", "g = " + gg + " cm, h = " + h + " cm"); }
      var w = g(2, 6); return num(w * w * w, ["Volumen Würfel = a · a · a", w + " · " + w + " · " + w + " = " + w * w * w + " cm³"], "Volumen des Würfels (in cm³)?", "a = " + w + " cm");
    }
  };
  function rechteck(a, b) { var s = 160 / Math.max(a, b); return '<svg viewBox="0 0 ' + (a * s + 20) + " " + (b * s + 20) + '" width="' + (a * s + 20) + '" style="display:block;margin:0 auto 12px;max-width:100%" aria-hidden="true"><rect x="10" y="10" width="' + a * s + '" height="' + b * s + '" fill="#16a34a33" stroke="#16a34a" stroke-width="3" rx="3"/></svg>'; }
  L.MATHE = {};
  Object.keys(GEN).forEach(function (k) { L.MATHE[k] = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(GEN[k]()); return a; }; });
  L.MATHE_GEN = GEN;
  L.MATHE_THEMEN = [
    ["kopf", "Kopfrechnen", ["<h3>Plus und Minus ➕➖</h3><p>Zerlege schwierige Zahlen: 47 + 38 = 47 + 30 + 8 = 77 + 8 = <b>85</b>.</p>", "<h3>Mal und Geteilt ✖️➗</h3><p>Das Einmaleins ist der Schlüssel. Geteilt ist die Umkehrung: 56 : 8 = 7, weil 7 · 8 = 56.</p>"], "kopf"],
    ["brueche", "Brüche", ["<h3>Was ist ein Bruch? 🍕</h3><p>Der <b>Nenner</b> (unten) sagt, in wie viele gleiche Teile das Ganze geteilt ist. Der <b>Zähler</b> (oben) sagt, wie viele Teile du hast.</p>", "<h3>Kürzen ✂️</h3><p>Zähler und Nenner durch dieselbe Zahl teilen: 6/8 = 3/4 (beide durch 2). Der Wert bleibt gleich!</p>", "<h3>Addieren</h3><p>Bei gleichem Nenner addierst du nur die Zähler: 2/7 + 3/7 = <b>5/7</b>.</p>"], "brueche"],
    ["prozent", "Prozente", ["<h3>Prozent = von Hundert 💯</h3><p>25 % heißt 25 von 100, also ein Viertel.</p>", "<h3>Der Trick</h3><p>Erst 1 % ausrechnen (durch 100 teilen), dann mal die Prozentzahl: 30 % von 200 → 1 % = 2 → 30 · 2 = <b>60</b>.</p>"], "prozent"],
    ["gleich", "Gleichungen", ["<h3>Die Waage ⚖️</h3><p>Eine Gleichung ist wie eine Waage: Was du links machst, musst du auch rechts machen.</p>", "<h3>Schritt für Schritt</h3><p>3x + 5 = 20 → minus 5 auf beiden Seiten → 3x = 15 → durch 3 → <b>x = 5</b>.</p>"], "gleich"],
    ["geo", "Flächen & Körper", ["<h3>Rechteck ▭</h3><p>Fläche = Länge · Breite. Umfang = 2 · (Länge + Breite).</p>", "<h3>Dreieck △</h3><p>Fläche = Grundseite · Höhe : 2 – ein Dreieck ist ein halbes Rechteck.</p>", "<h3>Würfel 🧊</h3><p>Volumen = a · a · a. Ein Würfel mit 3 cm Kantenlänge hat 27 cm³.</p>"], "geo"]
  ];
})();
