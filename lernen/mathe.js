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

  GEN.negativ = function () {
    var a = L.ganz(-15, 15), b = L.ganz(-15, 15), art = L.ganz(0, 2), z = function (x) { return x < 0 ? "(" + x + ")" : String(x); };
    if (art === 0) return num(a + b, ["Plus eine negative Zahl heißt: nach links auf dem Zahlenstrahl.", z(a) + " + " + z(b) + " = " + (a + b)], "Rechne mit negativen Zahlen:", z(a) + " + " + z(b) + " = ?");
    if (art === 1) return num(a - b, ["Minus eine negative Zahl ist dasselbe wie Plus: −(−3) = +3", z(a) + " − " + z(b) + " = " + (a - b)], "Rechne mit negativen Zahlen:", z(a) + " − " + z(b) + " = ?");
    a = L.ganz(-9, 9) || 2; b = L.ganz(-9, 9) || -3; return num(a * b, ["Gleiche Vorzeichen → Ergebnis positiv, verschiedene → negativ.", z(a) + " · " + z(b) + " = " + a * b], "Rechne mit negativen Zahlen:", z(a) + " · " + z(b) + " = ?");
  };
  GEN.dezimal = function () {
    var art = L.ganz(0, 2), a = L.ganz(11, 99) / 10, b = L.ganz(11, 99) / 10, k = function (x) { return String(x).replace(".", ","); }, r = function (x) { return Math.round(x * 100) / 100; };
    if (art === 0) return num(r(a + b), ["Komma unter Komma schreiben und addieren.", k(a) + " + " + k(b) + " = " + k(r(a + b))], "Dezimalzahlen:", k(a) + " + " + k(b) + " = ?");
    if (art === 1) { var g = Math.max(a, b), kl = Math.min(a, b); return num(r(g - kl), ["Komma unter Komma schreiben und subtrahieren.", k(g) + " − " + k(kl) + " = " + k(r(g - kl))], "Dezimalzahlen:", k(g) + " − " + k(kl) + " = ?"); }
    var f = L.zufall([10, 100]); return num(r(a * f), ["Mal " + f + ": Das Komma rutscht " + (f === 10 ? "eine Stelle" : "zwei Stellen") + " nach rechts.", k(a) + " · " + f + " = " + k(r(a * f))], "Dezimalzahlen:", k(a) + " · " + f + " = ?");
  };
  GEN.dreisatz = function () {
    var dinge = L.zufall([["Hefte", "€", 2], ["Brötchen", "€", 1], ["Kinokarten", "€", 8], ["Liter Saft", "€", 2]]), n = L.ganz(2, 6), m = L.ganz(3, 12), preis = dinge[2] * L.ganz(1, 3) * 0.5 + (dinge[2] === 1 ? 0 : 0);
    preis = Math.round(preis * 2) / 2 || 1; var gesamt = Math.round(n * preis * 100) / 100, loes = Math.round(m * preis * 100) / 100, k = function (x) { return String(x).replace(".", ","); };
    return num(loes, [n + " " + dinge[0] + " kosten " + k(gesamt) + " €", "1 " + dinge[0].replace(/e$/, "") + " kostet " + k(gesamt) + " : " + n + " = " + k(preis) + " €", m + " kosten " + m + " · " + k(preis) + " = " + k(loes) + " €"], "Dreisatz:", n + " " + dinge[0] + " kosten " + k(gesamt) + " €.<br>Wie viel kosten " + m + "?", { platz: "Ergebnis in €" });
  };
  GEN.winkel = function () {
    var art = L.ganz(0, 1);
    if (art === 0) { var a = L.ganz(30, 90), b = L.ganz(20, 150 - a); return num(180 - a - b, ["Im Dreieck sind alle Winkel zusammen 180°.", "180° − " + a + "° − " + b + "° = " + (180 - a - b) + "°"], "Winkel im Dreieck:", "α = " + a + "°, β = " + b + "°<br><small class=\"muted\">γ = ? (in Grad)</small>"); }
    var w = L.ganz(20, 160); return num(180 - w, ["Nebenwinkel ergänzen sich zu 180° (gestreckter Winkel).", "180° − " + w + "° = " + (180 - w) + "°"], "Nebenwinkel:", "Ein Winkel ist " + w + "°. Wie groß ist sein Nebenwinkel?");
  };
  GEN.terme = function () {
    var art = L.ganz(0, 1);
    if (art === 0) { var a = L.ganz(2, 9), b = L.ganz(2, 9), c = L.ganz(1, Math.min(5, a + b - 2)); return { art: "tippen", frage: "Fasse zusammen (schreib z. B. 7x):", gross: a + "x + " + b + "x − " + c + "x", loesung: (a + b - c) + "x", platz: "z. B. 7x", weg: ["Gleiche Variablen zusammenfassen: " + a + " + " + b + " − " + c + " = " + (a + b - c), "Ergebnis: " + (a + b - c) + "x"], pruefe: function (t) { return String(t).replace(/\s/g, "").toLowerCase() === (a + b - c) + "x" ? "ok" : "no"; } }; }
    var x = L.ganz(2, 9), m = L.ganz(2, 6), n = L.ganz(1, 12); return num(m * x + n, ["x = " + x + " einsetzen: " + m + " · " + x + " + " + n, "= " + m * x + " + " + n + " = " + (m * x + n)], "Setze ein:", m + "x + " + n + " für x = " + x);
  };
  L.MATHE = {};
  Object.keys(GEN).forEach(function (k) { L.MATHE[k] = function (n) { var a = []; for (var i = 0; i < n; i++) a.push(GEN[k]()); return a; }; });
  L.MATHE_GEN = GEN;
  L.MATHE_THEMEN = [
    ["kopf", "Kopfrechnen", ["<h3>Plus und Minus ➕➖</h3><p>Zerlege schwierige Zahlen: 47 + 38 = 47 + 30 + 8 = 77 + 8 = <b>85</b>.</p>", "<h3>Mal und Geteilt ✖️➗</h3><p>Das Einmaleins ist der Schlüssel. Geteilt ist die Umkehrung: 56 : 8 = 7, weil 7 · 8 = 56.</p>"], "kopf"],
    ["brueche", "Brüche", ["<h3>Was ist ein Bruch? 🍕</h3><p>Der <b>Nenner</b> (unten) sagt, in wie viele gleiche Teile das Ganze geteilt ist. Der <b>Zähler</b> (oben) sagt, wie viele Teile du hast.</p>", "<h3>Kürzen ✂️</h3><p>Zähler und Nenner durch dieselbe Zahl teilen: 6/8 = 3/4 (beide durch 2). Der Wert bleibt gleich!</p>", "<h3>Addieren</h3><p>Bei gleichem Nenner addierst du nur die Zähler: 2/7 + 3/7 = <b>5/7</b>.</p>"], "brueche"],
    ["prozent", "Prozente", ["<h3>Prozent = von Hundert 💯</h3><p>25 % heißt 25 von 100, also ein Viertel.</p>", "<h3>Der Trick</h3><p>Erst 1 % ausrechnen (durch 100 teilen), dann mal die Prozentzahl: 30 % von 200 → 1 % = 2 → 30 · 2 = <b>60</b>.</p>"], "prozent"],
    ["gleich", "Gleichungen", ["<h3>Die Waage ⚖️</h3><p>Eine Gleichung ist wie eine Waage: Was du links machst, musst du auch rechts machen.</p>", "<h3>Schritt für Schritt</h3><p>3x + 5 = 20 → minus 5 auf beiden Seiten → 3x = 15 → durch 3 → <b>x = 5</b>.</p>"], "gleich"],
    ["negativ", "Negative Zahlen", ["<h3>Unter null 🌡️</h3><p>Auf dem Zahlenstrahl liegen negative Zahlen <b>links von 0</b>: −3 ist kleiner als −1.</p>", "<h3>Plus und Minus</h3><p>5 + (−3) = 2. Minus mal Minus: 4 − (−2) = 4 + 2 = <b>6</b>.</p>", "<h3>Malnehmen</h3><p>Gleiche Vorzeichen → <b>plus</b>, verschiedene → <b>minus</b>: (−3) · (−4) = 12, (−3) · 4 = −12.</p>"], "negativ"],
    ["dezimal", "Dezimalzahlen", ["<h3>Das Komma</h3><p>Hinter dem Komma kommen Zehntel, Hundertstel … 2,5 heißt 2 Ganze und 5 Zehntel.</p>", "<h3>Addieren</h3><p>Komma unter Komma schreiben: 3,4 + 1,25 = <b>4,65</b>.</p>", "<h3>Mal 10, mal 100</h3><p>Das Komma rutscht nach rechts: 3,7 · 10 = 37 · 3,7 · 100 = 370.</p>"], "dezimal"],
    ["dreisatz", "Dreisatz", ["<h3>Von vielen auf eins</h3><p>3 Hefte kosten 6 €. Erst ausrechnen, was <b>eins</b> kostet: 6 : 3 = 2 €.</p>", "<h3>Von eins auf viele</h3><p>Dann malnehmen: 5 Hefte kosten 5 · 2 = <b>10 €</b>.</p>"], "dreisatz"],
    ["winkel", "Winkel", ["<h3>Grad 📐</h3><p>Ein rechter Winkel hat <b>90°</b>, ein gestreckter <b>180°</b>, ein Vollwinkel <b>360°</b>.</p>", "<h3>Im Dreieck</h3><p>Die drei Winkel eines Dreiecks ergeben zusammen immer <b>180°</b>.</p>", "<h3>Nebenwinkel</h3><p>Zwei Nebenwinkel an einer Geraden ergänzen sich zu <b>180°</b>.</p>"], "winkel"],
    ["terme", "Terme", ["<h3>Buchstaben statt Zahlen</h3><p>In einem <b>Term</b> steht x für eine Zahl, die wir einsetzen können.</p>", "<h3>Zusammenfassen</h3><p>Gleiche Variablen kann man addieren: 3x + 4x = <b>7x</b>.</p>", "<h3>Einsetzen</h3><p>2x + 5 für x = 3: 2 · 3 + 5 = <b>11</b>.</p>"], "terme"],
    ["geo", "Flächen & Körper", ["<h3>Rechteck ▭</h3><p>Fläche = Länge · Breite. Umfang = 2 · (Länge + Breite).</p>", "<h3>Dreieck △</h3><p>Fläche = Grundseite · Höhe : 2 – ein Dreieck ist ein halbes Rechteck.</p>", "<h3>Würfel 🧊</h3><p>Volumen = a · a · a. Ein Würfel mit 3 cm Kantenlänge hat 27 cm³.</p>"], "geo"]
  ];
})();
