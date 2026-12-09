/* FIDELIA Lernen – Schach: Matt-in-1-Rätsel (geprüft) und Figuren lernen */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$;
  var GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var NAME = { k: "König", q: "Dame", r: "Turm", b: "Läufer", n: "Springer", p: "Bauer" };
  /* [Titel, FEN, [Lösungszüge], Tipp] – alle Lösungen mit einem Schachprogramm geprüft */
  var RAETSEL = [
    ["Grundreihen-Matt", "6k1/5ppp/8/8/8/8/8/R5K1 w", ["a1a8"], "Die eigenen Bauern sperren den König ein."],
    ["Turm auf die 8. Reihe", "1k6/ppp5/8/8/8/8/8/K3R3 w", ["e1e8"], "Der König kommt nicht an seinen Bauern vorbei."],
    ["Dame und König", "7k/8/6K1/8/8/8/8/1Q6 w", ["b1b8"], "Dein König bewacht g7 und h7."],
    ["Turm am Rand", "k7/8/1K6/8/8/8/8/7R w", ["h1h8"], "Der König steht am Rand und hat keine Fluchtfelder."],
    ["Narrenmatt", "rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR w", ["d1h5"], "Schwarz hat die Diagonale zum König geöffnet."],
    ["Schäfermatt", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w", ["f3f7"], "Der Bauer auf f7 ist nur vom König geschützt."],
    ["Ersticktes Matt", "6rk/6pp/8/6N1/8/8/8/6K1 w", ["g5f7"], "Der König ist von seinen eigenen Figuren umzingelt."],
    ["Turm von hinten", "k7/pp6/8/8/8/8/8/3R2K1 w", ["d1d8"], "Die Bauern versperren den Fluchtweg."],
    ["Dame und Läufer", "6k1/5p1p/8/8/8/2Q5/1B6/7K w", ["c3g7", "c3h8", "c3c8"], "Die lange Diagonale ist offen."],
    ["Dame bringt Matt", "3k4/8/3K4/8/8/8/8/7Q w", ["h1h8", "h1a8"], "Die Dame kann die ganze 8. Reihe kontrollieren."],
    ["Dame mit König", "6k1/8/5QK1/8/8/8/8/8 w", ["f6g7", "f6d8"], "Dein König schützt die Dame."],
    ["Schwarz schlägt zu", "r1b1k2r/pppp1ppp/2n2n2/2b1p3/2B1P2q/2N2N2/PPPP1PPP/R1BQK2R b", ["h4f2"], "Der Läufer auf c5 hilft der Dame."]
  ];
  function lies(fen) { var t = fen.split(" "), b = {}; t[0].split("/").forEach(function (reihe, r) { var f = 0; reihe.split("").forEach(function (c) { if (/\d/.test(c)) f += +c; else { b["abcdefgh"[f] + (8 - r)] = c; f++; } }); }); return { brett: b, zug: t[1] || "w" }; }
  function brettHTML(b, extra) {
    var h = '<div class="l-brett" role="grid" aria-label="Schachbrett">';
    for (var r = 8; r >= 1; r--) for (var f = 0; f < 8; f++) {
      var q = "abcdefgh"[f] + r, p = b[q], hell = (f + r) % 2 === 1, weiss = p && p === p.toUpperCase();
      h += '<button class="l-feld ' + (hell ? "h" : "d") + (p && weiss ? " w" : "") + '" data-q="' + q + '" aria-label="' + q + (p ? ": " + (weiss ? "weißer " : "schwarzer ") + NAME[p.toLowerCase()] : "") + '">' + (p ? GLYPH[p.toLowerCase()] : "") + (f === 0 ? '<span class="koord">' + r + "</span>" : "") + (r === 1 ? '<span class="koord" style="left:auto;right:3px">' + "abcdefgh"[f] + "</span>" : "") + "</button>";
    }
    return h + "</div>" + (extra || "");
  }

  /* ---------- Matt-Rätsel ---------- */
  L.seite("spiel", function (was) { if (SPIELE[was]) SPIELE[was](); else if (L.SPIELE && L.SPIELE[was]) L.SPIELE[was](); else L.geh("spiele"); });
  var SPIELE = L.SPIELE_SCHACH = {};
  SPIELE.schach = function () {
    var D = L.D(); D.schach = D.schach || { geloest: {} };
    var offen = RAETSEL.map(function (r, i) { return i; }).filter(function (i) { return !D.schach.geloest[i]; }), i = offen.length ? offen[0] : Math.floor(Math.random() * RAETSEL.length), sel = null, fehler = 0;
    function zeige() {
      var r = RAETSEL[i], s = lies(r[1]), weissAm = s.zug === "w";
      L.zeige(L.zurueck("fach/schach", "Schach") + '<div class="l-titel"><span class="s">🧩</span><div><h2>Matt in 1</h2><small class="muted">Rätsel ' + (i + 1) + " von " + RAETSEL.length + " · " + Object.keys(D.schach.geloest).length + ' gelöst</small></div></div><div class="l-frage">' + L.kompi("", "schach") + '<div class="l-blase"><span class="klein">' + esc(r[0].toUpperCase()) + "</span>" + (weissAm ? "Weiß" : "Schwarz") + ' ist am Zug. Finde den Zug, der sofort <b>Matt</b> setzt!</div></div>' + brettHTML(s.brett) + '<div class="row" style="justify-content:center"><button class="btn" id="tipp">💡 Tipp</button><button class="btn" id="naechstes">Nächstes Rätsel ›</button></div><p class="muted" style="text-align:center;font-size:.85rem">Tippe erst deine Figur an, dann das Zielfeld.</p>');
      $("#tipp").onclick = function () { KW.toast("💡 " + r[3]); };
      $("#naechstes").onclick = function () { i = (i + 1) % RAETSEL.length; sel = null; fehler = 0; zeige(); };
      $$(".l-feld").forEach(function (f) { f.onclick = function () {
        var q = f.getAttribute("data-q"), p = s.brett[q], eigen = p && ((p === p.toUpperCase()) === weissAm);
        if (eigen) { $$(".l-feld").forEach(function (x) { x.classList.remove("sel"); }); f.classList.add("sel"); sel = q; return; }
        if (!sel) return;
        var zug = sel + q, ok = r[2].indexOf(zug) >= 0, von = $('[data-q="' + sel + '"]');
        if (ok) {
          f.innerHTML = von.innerHTML.replace(/<span.*$/, ""); f.className = von.className.replace(" sel", "") + " ok"; von.innerHTML = ""; von.className = von.className.replace(" sel", "").replace(" w", "");
          L.klang("ok"); L.konfetti(); var neuGeloest = !D.schach.geloest[i]; D.schach.geloest[i] = 1; L.zaehle("schach"); L.xp(neuGeloest ? (fehler ? 5 : 10) : 2); L.abzPruefen();
          $(".l-frage").outerHTML = '<div class="l-frage">' + L.kompi("jubel", "schach") + '<div class="l-blase"><b>Schachmatt! ♚</b> ' + (fehler ? "Geschafft!" : "Beim ersten Versuch – stark!") + "</div></div>";
          $$(".l-feld").forEach(function (x) { x.onclick = null; });
        } else {
          f.classList.add("no"); fehler++; L.klang("no"); setTimeout(function () { f.classList.remove("no"); }, 600);
          KW.toast(fehler >= 2 ? "💡 " + r[3] : "Das ist kein Matt. Versuch es nochmal!");
        }
        $$(".l-feld").forEach(function (x) { x.classList.remove("sel"); }); sel = null;
      }; });
    }
    zeige();
  };

  /* ---------- Figuren lernen: Wohin darf die Figur? ---------- */
  function zuege(typ, q) {
    var f = "abcdefgh".indexOf(q[0]), r = +q[1], z = [], add = function (x, y) { if (x >= 0 && x < 8 && y >= 1 && y <= 8) z.push("abcdefgh"[x] + y); };
    var linie = function (dx, dy) { for (var k = 1; k < 8; k++) add(f + dx * k, r + dy * k); };
    if (typ === "r" || typ === "q") { linie(1, 0); linie(-1, 0); linie(0, 1); linie(0, -1); }
    if (typ === "b" || typ === "q") { linie(1, 1); linie(1, -1); linie(-1, 1); linie(-1, -1); }
    if (typ === "n") [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].forEach(function (d) { add(f + d[0], r + d[1]); });
    if (typ === "k") [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]].forEach(function (d) { add(f + d[0], r + d[1]); });
    if (typ === "p") { add(f, r + 1); if (r === 2) add(f, r + 2); }
    return z;
  }
  SPIELE.figuren = function () {
    var typ = L.zufall(["n", "b", "r", "q", "k", "n", "p"]), q = typ === "p" ? "abcdefgh"[L.ganz(0, 7)] + L.zufall([2, 2, 3, 4]) : "abcdefgh"[L.ganz(1, 6)] + L.ganz(2, 7), b = {}, gewaehlt = {};
    b[q] = typ.toUpperCase();
    var richtig = zuege(typ, q);
    L.zeige(L.zurueck("fach/schach", "Schach") + '<div class="l-titel"><span class="s">♞</span><h2>Figuren lernen</h2></div><div class="l-frage">' + L.kompi("", "schach") + '<div class="l-blase">Wohin darf der weiße <b>' + NAME[typ] + "</b> auf " + q + " ziehen? Tippe <b>alle</b> Felder an.</div></div>" + brettHTML(b) + '<button class="l-gross" id="pruefen">Prüfen</button><p style="text-align:center"><button class="btn" id="neu" style="margin-top:12px">Andere Figur ›</button></p>');
    $$(".l-feld").forEach(function (f) { f.onclick = function () { var x = f.getAttribute("data-q"); if (x === q) return; gewaehlt[x] = !gewaehlt[x]; f.classList.toggle("ziel", gewaehlt[x]); }; });
    $("#neu").onclick = SPIELE.figuren;
    $("#pruefen").onclick = function () {
      var fehler = 0;
      $$(".l-feld").forEach(function (f) { var x = f.getAttribute("data-q"), soll = richtig.indexOf(x) >= 0, ist = !!gewaehlt[x]; f.classList.remove("ziel"); if (soll && ist) f.classList.add("ok"); else if (soll !== ist) { f.classList.add("no"); fehler++; } if (soll && !ist) f.classList.add("ziel"); f.onclick = null; });
      L.klang(fehler ? "no" : "ok");
      if (!fehler) { L.xp(5); L.zaehle("schach-figuren"); }
      $("#pruefen").outerHTML = '<div class="l-weiter ' + (fehler ? "no" : "ok") + '"><div class="msg">' + (fehler ? "✘ " + fehler + " Felder stimmen nicht. Grün = richtig, Rot = falsch, Punkt = vergessen." : "✔ Perfekt! Alle " + richtig.length + " Felder richtig.") + '</div>' + (typ === "p" ? '<div class="det">Der Bauer zieht nur geradeaus – vom Startfeld darf er 2 Felder. Schlagen tut er schräg.</div>' : typ === "n" ? '<div class="det">Der Springer zieht immer im „L“: 2 Felder geradeaus, 1 zur Seite.</div>' : "") + '<button class="l-gross" id="weiterF">Nächste Figur</button></div>';
      $("#weiterF").onclick = SPIELE.figuren;
    };
  };
})();
