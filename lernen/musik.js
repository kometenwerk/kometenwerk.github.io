/* FIDELIA Lernen – Musik: Noten lesen, Gehörtraining, Klaviatur */
(function () {
  "use strict";
  var $ = L.$, $$ = L.$$;
  L.SPIELE = L.SPIELE || {};
  /* Position auf dem Notensystem (0 = unterste Linie e'), Name, Frequenz */
  var NOTEN = [[-2, "C", 261.63], [-1, "D", 293.66], [0, "E", 329.63], [1, "F", 349.23], [2, "G", 392.0], [3, "A", 440.0], [4, "H", 493.88], [5, "C", 523.25], [6, "D", 587.33], [7, "E", 659.25], [8, "F", 698.46], [9, "G", 783.99], [10, "A", 880.0]];
  function klavierTon(f, dauer, wann) { L.ton(f, dauer || .6, "triangle", .22, wann); L.ton(f * 2, (dauer || .6) * .7, "sine", .05, wann); }
  function system(pos, bass) {
    var y = function (p) { return 100 - p * 8; }, s = '<svg class="l-noten" viewBox="0 0 260 140" aria-label="Notensystem mit einer Note">';
    for (var l = 0; l <= 8; l += 2) s += '<line x1="10" x2="250" y1="' + y(l) + '" y2="' + y(l) + '" stroke="currentColor" stroke-width="1.6"/>';
    s += bass ? '<text x="16" y="' + (y(6) + 30) + '" font-size="58" fill="currentColor" font-family="serif">𝄢</text>' : '<text x="14" y="' + (y(0) + 12) + '" font-size="74" fill="currentColor" font-family="serif">𝄞</text>';
    if (pos <= -2) s += '<line x1="140" x2="176" y1="' + y(-2) + '" y2="' + y(-2) + '" stroke="currentColor" stroke-width="1.6"/>';
    if (pos >= 10) s += '<line x1="140" x2="176" y1="' + y(10) + '" y2="' + y(10) + '" stroke="currentColor" stroke-width="1.6"/>';
    var ny = y(pos);
    s += '<ellipse cx="158" cy="' + ny + '" rx="10" ry="7.5" transform="rotate(-20 158 ' + ny + ')" fill="#db2777"/>';
    s += pos < 4 ? '<line x1="167" x2="167" y1="' + ny + '" y2="' + (ny - 52) + '" stroke="#db2777" stroke-width="2.4"/>' : '<line x1="149" x2="149" y1="' + ny + '" y2="' + (ny + 52) + '" stroke="#db2777" stroke-width="2.4"/>';
    return s + "</svg>";
  }
  L.SPIELE.noten = function () {
    var fr = [];
    for (var i = 0; i < 8; i++) {
      var n = L.zufall(NOTEN), opts = ["C", "D", "E", "F", "G", "A", "H"];
      (function (n) { fr.push({ art: "html", frage: "Welche Note ist das? (Violinschlüssel)", html: '<div style="color:var(--ink)">' + system(n[0]) + "</div>", optionen: opts, richtig: opts.indexOf(n[1]), nachher: function () { klavierTon(n[2]); }, erkl: "Merksatz für die Linien von unten: <b>E – G – H – D – F</b> („Es geht hurtig durch Fleiß“)." }); })(n);
    }
    L.runde({ titel: "Musik · Noten lesen", deko: "musik", fragen: fr, zurueck: "fach/musik", xp: 10, zaehler: "musik", nochmal: L.SPIELE.noten });
  };
  L.SPIELE.gehoer = function () {
    var fr = [];
    for (var i = 0; i < 8; i++) {
      (function () {
        var a = L.ganz(0, NOTEN.length - 1), b; do { b = L.ganz(Math.max(0, a - 5), Math.min(NOTEN.length - 1, a + 5)); } while (b === a);
        var spiel = function () { klavierTon(NOTEN[a][2], .55); klavierTon(NOTEN[b][2], .55, .7); };
        fr.push({ art: "wahl", frage: "Hör zu: Ist der zweite Ton höher oder tiefer?", html: '<p style="text-align:center"><button class="btn" id="nochmalHoeren">🔊 Nochmal anhören</button></p>', optionen: ["⬆️ höher", "⬇️ tiefer"], richtig: b > a ? 0 : 1, start: function () { setTimeout(spiel, 300); var k = $("#nochmalHoeren"); if (k) k.onclick = spiel; }, erkl: "Der erste Ton war " + NOTEN[a][1] + ", der zweite " + NOTEN[b][1] + "." });
      })();
    }
    L.runde({ titel: "Musik · Gehörtraining", deko: "musik", fragen: fr, zurueck: "fach/musik", xp: 10, zaehler: "musik", nochmal: L.SPIELE.gehoer });
  };

  /* Bassschlüssel: unterste Linie = G (großes G) */
  var BASS = [[-1, "F", 87.31], [0, "G", 98.0], [1, "A", 110.0], [2, "H", 123.47], [3, "C", 130.81], [4, "D", 146.83], [5, "E", 164.81], [6, "F", 174.61], [7, "G", 196.0], [8, "A", 220.0], [9, "H", 246.94], [10, "C", 261.63]];
  L.SPIELE.bass = function () {
    var fr = [], opts = ["C", "D", "E", "F", "G", "A", "H"];
    for (var i = 0; i < 8; i++) (function (n) { fr.push({ art: "html", frage: "Welche Note ist das? (Bassschlüssel)", html: '<div style="color:var(--ink)">' + system(n[0], true) + "</div>", optionen: opts, richtig: opts.indexOf(n[1]), nachher: function () { klavierTon(n[2] * 2); }, erkl: "Linien im Bassschlüssel von unten: <b>G – H – D – F – A</b> („Grüne Hasen dösen fast alle“)." }); })(L.zufall(BASS));
    L.runde({ titel: "Musik · Bassschlüssel", deko: "musik", fragen: fr, zurueck: "fach/musik", xp: 12, zaehler: "musik", nochmal: L.SPIELE.bass });
  };
  /* Rhythmus-Ohr: ♩ = Viertel (1 Schlag), ♫ = zwei Achtel */
  L.SPIELE.rhythmus = function () {
    function muster() { var m = []; for (var i = 0; i < 4; i++) m.push(Math.random() < .45 ? 2 : 1); return m; }
    function text(m) { return m.map(function (x) { return '<span class="rh">' + (x === 2 ? "♫" : "♩") + "</span>"; }).join(""); }
    function spiel(m) { var t = 0.2, schlag = 0.55; L.ton(1600, .05, "square", .08, t - .15); m.forEach(function (x) { for (var k = 0; k < x; k++) L.ton(880, .08, "triangle", .3, t + k * schlag / x); t += schlag; }); }
    var fr = [];
    for (var i = 0; i < 8; i++) (function () {
      var r = muster(), andere = [], key = r.join("");
      while (andere.length < 2) { var a = muster(); if (a.join("") !== key && andere.every(function (x) { return x.join("") !== a.join(""); })) andere.push(a); }
      var alle = L.mischen([r].concat(andere));
      fr.push({ art: "wahl", frage: "Hör zu: Welcher Rhythmus war das? (♩ = 1 Schlag, ♫ = 2 schnelle Töne)", html: '<p style="text-align:center"><button class="btn" id="nochmalHoeren">🔊 Nochmal anhören</button></p>', optionen: alle.map(text), richtig: alle.indexOf(r), start: function () { setTimeout(function () { spiel(r); }, 300); var k = $("#nochmalHoeren"); if (k) k.onclick = function () { spiel(r); }; } });
    })();
    L.runde({ titel: "Musik · Rhythmus-Ohr", deko: "musik", fragen: fr, zurueck: "fach/musik", xp: 10, zaehler: "musik", nochmal: L.SPIELE.rhythmus });
  };
  L.SPIELE.klavier = function () {
    var WEISS = [["C", 261.63, "a"], ["D", 293.66, "s"], ["E", 329.63, "d"], ["F", 349.23, "f"], ["G", 392.0, "g"], ["A", 440.0, "h"], ["H", 493.88, "j"], ["C", 523.25, "k"]];
    var SCHWARZ = [["Cis", 277.18, 1, "w"], ["Dis", 311.13, 2, "e"], ["Fis", 369.99, 4, "t"], ["Gis", 415.3, 5, "z"], ["Ais", 466.16, 6, "u"]];
    var ENTCHEN = "C D E F G G A A A A G A A A A G F F F F E E D D D D C".split(" "), ZEIT = [1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4, 1, 1, 1, 1, 4, 1, 1, 1, 1, 2, 2, 1, 1, 1, 1, 4];
    var h = L.zurueck("fach/musik", "Musik") + '<div class="l-titel"><span class="s">🎹</span><h2>Klaviatur</h2></div><p class="muted">Tippe auf die Tasten – oder spiel am Computer mit den Tasten A S D F G H J K (schwarze: W E T Z U).</p><div class="l-klavier" id="klavier">';
    WEISS.forEach(function (w, i) { h += '<button class="l-taste" data-i="' + i + '" aria-label="Taste ' + w[0] + '">' + w[0] + "</button>"; });
    SCHWARZ.forEach(function (s, i) { h += '<button class="l-schwarz" data-s="' + i + '" style="left:calc(' + (s[2] * 12.5) + '% - 4.5%)" aria-label="Taste ' + s[0] + '">' + s[0] + "</button>"; });
    h += '</div><div class="row" style="justify-content:center"><button class="btn primary" id="vorspielen">▶ „Alle meine Entchen“ vorspielen</button><button class="btn" id="nachspielen">🎯 Nachspielen üben</button></div><p class="muted" style="text-align:center" id="info"></p>';
    L.zeige(h);
    function drueck(el, f) { klavierTon(f); el.classList.add("an"); setTimeout(function () { el.classList.remove("an"); }, 220); }
    var ziel = null, pos = 0;
    function weissGedrueckt(i) {
      drueck($$(".l-taste")[i], WEISS[i][1]);
      if (ziel) {
        var name = WEISS[i][0], soll = ENTCHEN[pos];
        if (name === soll && !(soll === "C" && pos === ENTCHEN.length - 1 && i !== 0)) { pos++; markiere(); if (pos >= ENTCHEN.length) { ziel = null; L.xp(10); L.zaehle("musik"); L.abzPruefen(); L.konfetti(); $("#info").textContent = "🎉 Super! Du hast das ganze Lied gespielt!"; } }
        else { $("#info").textContent = "Fast! Gesucht ist " + soll + ". Probier nochmal."; }
      }
    }
    function markiere() { $$(".l-taste").forEach(function (t) { t.style.outline = ""; }); if (!ziel || pos >= ENTCHEN.length) return; var idx = ENTCHEN[pos] === "C" ? 0 : WEISS.map(function (w) { return w[0]; }).indexOf(ENTCHEN[pos]); $$(".l-taste")[idx].style.outline = "4px solid #ff8a3c"; $("#info").textContent = "Ton " + (pos + 1) + " von " + ENTCHEN.length + ": spiel " + ENTCHEN[pos]; }
    $$(".l-taste").forEach(function (b) { b.onpointerdown = function (e) { e.preventDefault(); weissGedrueckt(+b.getAttribute("data-i")); }; b.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); weissGedrueckt(+b.getAttribute("data-i")); } }; });
    $$(".l-schwarz").forEach(function (b) { b.onpointerdown = function (e) { e.preventDefault(); drueck(b, SCHWARZ[+b.getAttribute("data-s")][1]); }; });
    var taste = function (e) {
      if (!$("#klavier")) { document.removeEventListener("keydown", taste); return; }
      if (e.repeat || e.target.tagName === "INPUT") return; var k = e.key.toLowerCase();
      WEISS.forEach(function (w, i) { if (w[2] === k) weissGedrueckt(i); });
      SCHWARZ.forEach(function (s, i) { if (s[3] === k) drueck($$(".l-schwarz")[i], s[1]); });
    };
    document.addEventListener("keydown", taste);
    L.stopp(function () { document.removeEventListener("keydown", taste); });
    $("#vorspielen").onclick = function () {
      var t = 0; ENTCHEN.forEach(function (n, j) { var idx = n === "C" ? 0 : WEISS.map(function (w) { return w[0]; }).indexOf(n); klavierTon(WEISS[idx][1], .35 * ZEIT[j], t); (function (idx, t) { setTimeout(function () { var el = $$(".l-taste")[idx]; if (el) { el.classList.add("an"); setTimeout(function () { el.classList.remove("an"); }, 250); } }, t * 1000); })(idx, t); t += .32 * ZEIT[j]; });
    };
    $("#nachspielen").onclick = function () { ziel = true; pos = 0; markiere(); };
  };
})();
