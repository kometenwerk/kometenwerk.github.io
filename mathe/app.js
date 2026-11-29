// FIDELIA Mathe-Trainer – Aufgaben werden erzeugt, jede Aufgabe kennt ihren eigenen Lösungsweg.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-mathe";
  var D = KW.load(KEY, null) || { stat: {}, stufe: 1 };
  var sichern = function () { KW.save(KEY, D); };
  var weiterUhr = null;
  function z(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function ggt(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a || 1; }
  function kgv(a, b) { return a / ggt(a, b) * b; }
  function bruch(n, d) { if (d < 0) { n = -n; d = -d; } var g = ggt(n, d); n /= g; d /= g; return { n: n, d: d }; }
  function bs(b) { return b.d === 1 ? String(b.n) : b.n + "/" + b.d; }
  function zahl(x) { return String(x).replace(".", ","); }

  var THEMEN = {
    kopf: { name: "Kopfrechnen", e: "🧠", text: "Plus, minus, mal, geteilt", neu: function (s) {
      var art = ["+", "−", "×", ":"][z(0, 3)], a, b, l, weg;
      if (art === "+") { a = z(s === 1 ? 2 : 12, s === 1 ? 50 : s === 2 ? 250 : 2500); b = z(s === 1 ? 2 : 12, s === 1 ? 50 : s === 2 ? 250 : 2500); l = a + b; var ze = Math.floor(b / 10) * 10; weg = ["Zerlege " + b + " in " + ze + " + " + (b - ze) + ".", a + " + " + ze + " = " + (a + ze), (a + ze) + " + " + (b - ze) + " = " + l]; }
      else if (art === "−") { a = z(s === 1 ? 20 : 100, s === 1 ? 99 : s === 2 ? 500 : 5000); b = z(2, a - 1); l = a - b; var z2 = Math.floor(b / 10) * 10; weg = ["Zerlege " + b + " in " + z2 + " + " + (b - z2) + ".", a + " − " + z2 + " = " + (a - z2), (a - z2) + " − " + (b - z2) + " = " + l]; }
      else if (art === "×") { a = z(2, s === 1 ? 10 : s === 2 ? 20 : 99); b = z(2, s === 1 ? 10 : 12); l = a * b; var zehn = Math.floor(a / 10) * 10; weg = a >= 10 ? ["Zerlege " + a + " in " + zehn + " + " + (a - zehn) + ".", zehn + " × " + b + " = " + zehn * b, (a - zehn) + " × " + b + " = " + (a - zehn) * b, zehn * b + " + " + (a - zehn) * b + " = " + l] : ["Das ist aus dem kleinen Einmaleins: " + a + " × " + b + " = " + l, "Tipp: " + b + " × " + a + " ist dasselbe."]; }
      else { b = z(2, s === 1 ? 10 : 12); l = z(2, s === 1 ? 10 : s === 2 ? 20 : 60); a = b * l; weg = ["Frage dich: Wie oft passt " + b + " in " + a + "?", b + " × " + l + " = " + a, "Also ist " + a + " : " + b + " = " + l]; }
      return { frage: a + " " + art + " " + b, loesung: String(l), weg: weg };
    } },
    kuerzen: { name: "Brüche kürzen", e: "🍕", text: "So weit wie möglich kürzen", neu: function (s) {
      var g = z(2, s === 1 ? 5 : 12), n = z(1, s === 1 ? 5 : 11), d = z(n + 1, s === 1 ? 9 : 15), b = bruch(n, d), N = b.n * g, De = b.d * g, t = ggt(N, De);
      return { frage: N + "/" + De + " = ?", loesung: bs(b), bruch: true, weg: ["Suche die größte Zahl, durch die Zähler " + N + " und Nenner " + De + " beide teilbar sind: " + t + ".", "Zähler: " + N + " : " + t + " = " + b.n, "Nenner: " + De + " : " + t + " = " + b.d, "Ergebnis: " + bs(b)] };
    } },
    bruchplus: { name: "Brüche addieren", e: "➕", text: "Gleiche und verschiedene Nenner", neu: function (s) {
      var d1 = z(2, s === 1 ? 6 : 10), d2 = s === 1 ? d1 : z(2, s === 2 ? 6 : 12), n1 = z(1, d1 - 1), n2 = z(1, d2 - 1), minus = s === 3 && Math.random() < .5;
      var h = kgv(d1, d2), e1 = n1 * h / d1, e2 = n2 * h / d2, r = bruch(minus ? e1 - e2 : e1 + e2, h), op = minus ? " − " : " + ";
      var weg = d1 === d2 ? ["Die Nenner sind gleich (" + d1 + "). Dann rechnest du nur die Zähler: " + n1 + op + n2 + " = " + (minus ? n1 - n2 : n1 + n2) + "."] : ["Gemeinsamer Nenner: das kleinste gemeinsame Vielfache von " + d1 + " und " + d2 + " ist " + h + ".", n1 + "/" + d1 + " = " + e1 + "/" + h + " (mal " + h / d1 + ")", n2 + "/" + d2 + " = " + e2 + "/" + h + " (mal " + h / d2 + ")", "Zähler rechnen: " + e1 + op + e2 + " = " + (minus ? e1 - e2 : e1 + e2) + ", also " + (minus ? e1 - e2 : e1 + e2) + "/" + h + "."];
      weg.push("Kürzen: " + bs(r));
      return { frage: n1 + "/" + d1 + op + n2 + "/" + d2 + " = ?", loesung: bs(r), bruch: true, weg: weg };
    } },
    bruchmal: { name: "Brüche mal & geteilt", e: "✖️", text: "Zähler mal Zähler …", neu: function (s) {
      var n1 = z(1, 9), d1 = z(2, 10), n2 = z(1, 9), d2 = z(2, 10), teil = s > 1 && Math.random() < .5;
      if (teil) { var r = bruch(n1 * d2, d1 * n2); return { frage: n1 + "/" + d1 + " : " + n2 + "/" + d2 + " = ?", loesung: bs(r), bruch: true, weg: ["Durch einen Bruch teilen = mit dem Kehrwert malnehmen: " + n2 + "/" + d2 + " → " + d2 + "/" + n2 + ".", n1 + "/" + d1 + " × " + d2 + "/" + n2 + " = " + (n1 * d2) + "/" + (d1 * n2), "Kürzen: " + bs(r)] }; }
      var r2 = bruch(n1 * n2, d1 * d2);
      return { frage: n1 + "/" + d1 + " × " + n2 + "/" + d2 + " = ?", loesung: bs(r2), bruch: true, weg: ["Zähler mal Zähler: " + n1 + " × " + n2 + " = " + n1 * n2, "Nenner mal Nenner: " + d1 + " × " + d2 + " = " + d1 * d2, "Kürzen: " + bs(r2)] };
    } },
    gleichung: { name: "Gleichungen", e: "⚖️", text: "Nach x auflösen", neu: function (s) {
      var x = z(s === 3 ? -9 : 1, 12), a, b, c, d, weg, f;
      if (s === 1) { if (Math.random() < .5) { b = z(1, 30); c = x + b; f = "x + " + b + " = " + c; weg = ["Auf beiden Seiten " + b + " abziehen:", "x = " + c + " − " + b, "x = " + x]; } else { a = z(2, 9); c = a * x; f = a + "x = " + c; weg = ["Beide Seiten durch " + a + " teilen:", "x = " + c + " : " + a, "x = " + x]; } }
      else if (s === 2) { a = z(2, 9); b = z(1, 20); c = a * x + b; f = a + "x + " + b + " = " + c; weg = ["Erst " + b + " auf beiden Seiten abziehen: " + a + "x = " + (c - b), "Dann durch " + a + " teilen: x = " + (c - b) + " : " + a, "x = " + x]; }
      else { a = z(3, 9); c = z(1, a - 1); b = z(-15, 15); d = (a - c) * x + b; f = a + "x " + (b < 0 ? "− " + -b : "+ " + b) + " = " + c + "x " + (d < 0 ? "− " + -d : "+ " + d); weg = ["Alle x nach links: " + c + "x auf beiden Seiten abziehen → " + (a - c) + "x " + (b < 0 ? "− " + -b : "+ " + b) + " = " + d, "Zahl nach rechts: " + (b < 0 ? "+ " + -b : "− " + b) + " → " + (a - c) + "x = " + (d - b), "Durch " + (a - c) + " teilen: x = " + x]; }
      weg.push("Probe: setz " + x + " für x ein – beide Seiten sind gleich.");
      return { frage: f, loesung: String(x), weg: weg, x: true };
    } }
  };
  function normal(t, aufg) {
    t = String(t).trim().replace(/\s/g, "").replace(/^x=/i, "").replace(",", ".").replace("−", "-");
    if (aufg.bruch) { var m = t.match(/^(-?\d+)(?:\/(-?\d+))?$/); if (!m) return null; return bs(bruch(+m[1], m[2] ? +m[2] : 1)); }
    return t;
  }
  function start() {
    clearTimeout(weiterUhr);
    var h = '<p class="muted">Wähle ein Thema und eine Stufe. Bei Fehlern zeigt dir die App den Lösungsweg.</p><div class="tabs m-stufe" role="tablist">' + [1, 2, 3].map(function (s) { return '<button type="button" data-st="' + s + '" aria-selected="' + (D.stufe === s) + '">' + ["", "🙂 Leicht", "💪 Mittel", "🔥 Schwer"][s] + "</button>"; }).join("") + '</div><div class="m-themen">';
    Object.keys(THEMEN).forEach(function (k) { var t = THEMEN[k], st = D.stat[k] || { r: 0, f: 0 }; h += '<button type="button" class="m-thema" data-t="' + k + '"><span class="e" aria-hidden="true">' + t.e + "</span><b>" + t.name + '</b><span class="muted">' + t.text + "</span><br><small class=\"muted\">" + (st.r + st.f ? st.r + " von " + (st.r + st.f) + " richtig" : "noch nicht geübt") + "</small></button>"; });
    app.innerHTML = h + "</div>";
    $$("[data-st]").forEach(function (b) { b.onclick = function () { D.stufe = +b.getAttribute("data-st"); sichern(); start(); }; });
    $$("[data-t]").forEach(function (b) { b.onclick = function () { ueben(b.getAttribute("data-t")); }; });
  }
  function ueben(k) {
    var T = THEMEN[k], st = D.stat[k] = D.stat[k] || { r: 0, f: 0, serie: 0, best: 0 }, aufg, versuch;
    function neu() { clearTimeout(weiterUhr); aufg = T.neu(D.stufe); versuch = 0; zeigen(); }
    function zeigen(fb) {
      app.innerHTML = '<div class="m-leiste"><button type="button" class="btn small" id="z">‹ Themen</button><span class="chip">' + T.e + " " + T.name + '</span><span class="chip">🔥 Serie ' + st.serie + "</span></div>" +
        '<div class="m-aufgabe" aria-live="polite">' + esc(aufg.frage) + '</div><form class="m-ein" id="f"><input class="inp" id="a" autocomplete="off" inputmode="' + (aufg.bruch || aufg.x ? "text" : "numeric") + '" aria-label="Deine Antwort" placeholder="' + (aufg.bruch ? "z. B. 3/4" : aufg.x ? "x = …" : "Antwort") + '"><button class="btn primary">Prüfen</button></form>' +
        (aufg.bruch ? '<p class="muted m-tipp">Brüche so eingeben: 3/4 · ganze Zahlen einfach als Zahl</p>' : "") + (fb || "") +
        '<div class="row" style="justify-content:center;margin-top:12px"><button type="button" class="btn" id="weg">Lösungsweg zeigen</button><button type="button" class="btn" id="skip">Nächste Aufgabe ›</button></div>';
      $("#z").onclick = start; $("#skip").onclick = neu;
      $("#weg").onclick = function () { st.serie = 0; sichern(); zeigen(wegHtml("So geht's:")); };
      var inp = $("#a"); if (!fb || fb.indexOf("schlecht") >= 0) inp.focus();
      $("#f").onsubmit = function (e) {
        e.preventDefault(); var ein = normal(inp.value, aufg);
        if (ein === null || ein === "") return KW.toast(aufg.bruch ? "Bitte als Bruch eingeben, z. B. 3/4." : "Bitte eine Zahl eingeben.");
        if (ein === normal(aufg.loesung, aufg)) {
          if (!versuch) { st.r++; st.serie++; st.best = Math.max(st.best, st.serie); }
          sichern(); zeigen('<div class="m-fb gut" role="status"><b>✔ Richtig!</b> ' + (st.serie > 2 && !versuch ? st.serie + " in Folge! 🔥" : "") + "</div>"); weiterUhr = setTimeout(neu, 900);
        } else {
          if (!versuch) { st.f++; st.serie = 0; } versuch++; sichern();
          zeigen(wegHtml("Leider falsch – du hast " + esc(inp.value) + " geschrieben. So kommst du drauf:", true));
        }
      };
    }
    function wegHtml(titel, fehler) { return '<div class="m-fb schlecht" role="status"><b>' + (fehler ? "✗ " : "💡 ") + titel + '</b><ol class="m-weg">' + aufg.weg.map(function (w) { return "<li>" + esc(w) + "</li>"; }).join("") + '</ol><p style="margin:8px 0 0">Lösung: <b style="color:var(--ink)">' + esc(aufg.x ? "x = " + aufg.loesung : aufg.loesung) + "</b> – probier sie einzutippen.</p></div>"; }
    neu();
  }
  start();
  KW.footer("mathe", function () { return D; }, function (d) { if (d && d.stat) { D = d; sichern(); start(); } });
})();
