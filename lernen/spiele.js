/* FIDELIA Lernen – Lern-Spiele */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$;
  L.SPIELE = L.SPIELE || {};
  var LISTE = [
    ["rennen", "⚡", "Vokabel-Rennen", "60 Sekunden – wie viele schaffst du?", "#f59e0b"],
    ["memory", "🧠", "Vokabel-Memory", "Finde Wort und Übersetzung", "#7c3aed"],
    ["blitz", "🔢", "Mathe-Blitz", "Kopfrechnen gegen die Uhr", "#16a34a"],
    ["schach", "🧩", "Schach-Rätsel", "Matt in einem Zug", "#78350f"],
    ["noten", "🎼", "Noten lesen", "Welche Note ist das?", "#db2777"],
    ["gehoer", "👂", "Gehörtraining", "Höher oder tiefer?", "#be185d"],
    ["figuren", "♞", "Figuren lernen", "Wohin darf die Figur?", "#92400e"],
    ["klavier", "🎹", "Klaviatur", "Spiel „Alle meine Entchen“", "#0ea5e9"]
  ];
  L.seite("spiele", function () {
    var D = L.D(), rek = D.rekorde || {};
    var h = '<section class="l-hero">' + L.kompi("froh", "sport") + '<div><h2>Lern-Spiele</h2><p>Spielen und dabei lernen – jedes Spiel bringt Punkte für Kompi.</p></div></section><div class="l-grid" style="margin-top:14px">';
    LISTE.forEach(function (s) { h += '<a class="l-tile" style="--c:' + s[4] + '" href="#spiel/' + s[0] + '"><span class="s">' + s[1] + "</span><b>" + esc(s[2]) + "</b><small>" + esc(s[3]) + (rek[s[0]] ? " · Rekord " + rek[s[0]] : "") + "</small></a>"; });
    h += '</div><h2 class="sec">Mit Freunden</h2><ul class="l-list"><li><a class="l-row" href="../buzzer/"><span class="s">🔔</span><span class="t"><b>FLARESSA Buzzer</b><small>Quiz-Show mit der ganzen Klasse ↗</small></span>›</a></li><li><a class="l-row" href="../spiele/quizduell/"><span class="s">⚔️</span><span class="t"><b>FLARESSA Quiz-Duell</b><small>1 gegen 1 am selben Gerät ↗</small></span>›</a></li></ul><div class="l-hinweis">🌐 Duelle über das Internet und Ranglisten kommen später – zusammen mit dem OMNIVIA-Konto.</div>';
    L.zeige(h);
  });
  function rekord(name, wert) { var D = L.D(); D.rekorde = D.rekorde || {}; var neu = wert > (D.rekorde[name] || 0); if (neu) D.rekorde[name] = wert; L.zaehle("spiele"); L.speichern(); return neu; }

  /* Wörter: aus dem Karteikasten, sonst aus dem Lernpfad */
  function woerter(spr) {
    var k = L.D().karten.filter(function (x) { return x.spr === spr; }).map(function (x) { return [x.r, x.v]; });
    if (k.length >= 8) return k;
    var s = L.SPRACHEN[spr], a = []; s.e.forEach(function (u, ui) { for (var i = 0; i < 6; i++) a.push([L.EINHEIT_DE(ui, i), u[i]]); }); return a.concat(k);
  }
  function sprachWahl(titel, sym, weiter) {
    var w = L.weiterSprache(), akt = w.code;
    L.zeige(L.zurueck("spiele", "Spiele") + '<div class="l-titel"><span class="s">' + sym + "</span><h2>" + esc(titel) + '</h2></div><p class="muted">Mit welcher Sprache willst du spielen?</p><div class="l-grid">' + Object.keys(L.SPRACHEN).map(function (c) { return '<button class="l-tile" data-c="' + c + '" style="--c:#0ea5e9;' + (c === akt ? "border-color:var(--app);border-width:2px" : "") + '"><span class="s">' + L.SPRACHEN[c].flagge + "</span><b>" + L.SPRACHEN[c].name + "</b></button>"; }).join("") + "</div>");
    $$("[data-c]").forEach(function (b) { b.onclick = function () { weiter(b.getAttribute("data-c")); }; });
  }

  /* ---------- Vokabel-Rennen ---------- */
  L.SPIELE.rennen = function () {
    sprachWahl("Vokabel-Rennen", "⚡", function (spr) {
      var W = woerter(spr), punkte = 0, zeit = 60, uhr = null, s = L.SPRACHEN[spr];
      function frage() {
        if (zeit <= 0) return;
        var p = L.zufall(W), o = L.optionen(p[1], W.map(function (x) { return x[1]; }));
        $("#feld").innerHTML = '<div class="l-blase" style="text-align:center;margin-bottom:14px"><span class="klein">WAS HEISST …</span><span class="gross">' + esc(p[0]) + '</span></div><div class="l-opts zwei">' + o.optionen.map(function (t, n) { return '<button class="l-opt" data-n="' + n + '">' + esc(t) + "</button>"; }).join("") + "</div>";
        $$("#feld .l-opt").forEach(function (b) { b.onclick = function () {
          var gut = +b.getAttribute("data-n") === o.richtig; b.classList.add(gut ? "ok" : "no"); L.klang(gut ? "ok" : "no");
          if (gut) { punkte++; if (s.tts) L.sprich(p[1], s.tts); } else { zeit = Math.max(0, zeit - 3); $$("#feld .l-opt")[o.richtig].classList.add("ok"); }
          $("#punkte").textContent = "⭐ " + punkte; $$("#feld .l-opt").forEach(function (x) { x.disabled = true; });
          setTimeout(frage, gut ? 250 : 700);
        }; });
      }
      L.zeige('<div class="l-runde"><div class="l-spiel-top"><span>' + s.flagge + ' Vokabel-Rennen</span><span id="punkte">⭐ 0</span><span id="zeit">⏱ 60</span></div><div class="l-zeitbalken"><i id="balken" style="width:100%"></i></div><div id="feld"></div><p class="muted" style="text-align:center;font-size:.85rem">Falsche Antwort kostet 3 Sekunden.</p></div>');
      uhr = setInterval(function () {
        zeit--; if ($("#zeit")) { $("#zeit").textContent = "⏱ " + Math.max(0, zeit); $("#balken").style.width = Math.max(0, zeit / 60 * 100) + "%"; }
        if (zeit <= 0) { clearInterval(uhr); ende("rennen", punkte, "richtige Wörter", Math.min(30, punkte * 2)); }
      }, 1000);
      L.stopp(function () { clearInterval(uhr); });
      frage();
    });
  };
  function ende(name, punkte, einheit, xp) {
    var neu = rekord(name, punkte); if (xp) L.xp(xp); L.abzPruefen(); L.klang("ende"); if (neu || punkte) L.konfetti();
    L.zeige('<div class="l-runde l-ende">' + L.kompi("jubel") + "<h2>" + (neu ? "Neuer Rekord! 🏆" : "Zeit ist um!") + '</h2><div class="zahlen"><div style="--c:#f59e0b"><small>ERGEBNIS</small><b>' + punkte + '</b></div><div style="--c:#7c3aed"><small>REKORD</small><b>' + (L.D().rekorde[name] || 0) + '</b></div><div style="--c:#16a34a"><small>PUNKTE</small><b>⚡ ' + (xp || 0) + '</b></div></div><p class="muted">' + punkte + " " + esc(einheit) + '</p><button class="l-gross" id="nochmal">Nochmal spielen</button><p><a class="btn" href="#spiele" style="margin-top:12px">Andere Spiele</a></p></div>');
    $("#nochmal").onclick = function () { L.SPIELE[name](); };
  }

  /* ---------- Memory ---------- */
  L.SPIELE.memory = function () {
    sprachWahl("Vokabel-Memory", "🧠", function (spr) {
      var paare = L.mischen(woerter(spr)).filter(function (p, i, a) { return a.map(function (x) { return x[1]; }).indexOf(p[1]) === i; }).slice(0, 8), karten = [], offen = [], gefunden = 0, zuege = 0, s = L.SPRACHEN[spr];
      paare.forEach(function (p, i) { karten.push({ t: p[0], i: i }, { t: p[1], i: i, fremd: true }); });
      karten = L.mischen(karten);
      L.zeige('<div class="l-runde"><div class="l-spiel-top"><span>' + s.flagge + ' Memory</span><span id="zuege">Züge: 0</span><span id="paare">0 / 8</span></div><div class="l-memory">' + karten.map(function (k, n) { return '<button class="l-mem" data-n="' + n + '" aria-label="Verdeckte Karte">?</button>'; }).join("") + "</div></div>");
      $$(".l-mem").forEach(function (b) { b.onclick = function () {
        var n = +b.getAttribute("data-n"), k = karten[n];
        if (b.classList.contains("offen") || b.classList.contains("weg") || offen.length >= 2) return;
        b.classList.add("offen"); b.textContent = k.t; b.setAttribute("aria-label", k.t); if (k.fremd && s.tts) L.sprich(k.t, s.tts);
        offen.push([b, k]);
        if (offen.length === 2) {
          zuege++; $("#zuege").textContent = "Züge: " + zuege;
          var a = offen[0], c = offen[1];
          if (a[1].i === c[1].i) { setTimeout(function () { [a[0], c[0]].forEach(function (x) { x.classList.remove("offen"); x.classList.add("weg"); }); L.klang("ok"); offen = []; gefunden++; $("#paare").textContent = gefunden + " / 8"; if (gefunden === 8) setTimeout(function () { ende("memory", Math.max(1, 40 - zuege), "Punkte (" + zuege + " Züge)", 15); }, 500); }, 350); }
          else setTimeout(function () { [a[0], c[0]].forEach(function (x) { x.classList.remove("offen"); x.textContent = "?"; x.setAttribute("aria-label", "Verdeckte Karte"); }); offen = []; }, 900);
        }
      }; });
    });
  };

  /* ---------- Mathe-Blitz ---------- */
  L.SPIELE.blitz = function () {
    var punkte = 0, zeit = 60, uhr, aufgabe;
    function neue() {
      aufgabe = L.MATHE_GEN.kopf();
      $("#aufgabe").innerHTML = aufgabe.gross; $("#ant").value = ""; $("#ant").focus();
    }
    L.zeige('<div class="l-runde"><div class="l-spiel-top"><span>🔢 Mathe-Blitz</span><span id="punkte">⭐ 0</span><span id="zeit">⏱ 60</span></div><div class="l-zeitbalken"><i id="balken" style="width:100%"></i></div><div class="l-blase" style="text-align:center;font-size:2rem;font-weight:700;margin-bottom:14px" id="aufgabe"></div><input class="l-tipp" id="ant" inputmode="numeric" autocomplete="off" placeholder="Ergebnis + Enter" aria-label="Ergebnis"><button class="l-gross" id="ok" style="margin-top:12px">OK</button></div>');
    function pruefen() { var v = $("#ant").value.trim(); if (!v) return; var gut = aufgabe.pruefe(v) === "ok"; L.klang(gut ? "ok" : "no"); if (gut) { punkte++; $("#punkte").textContent = "⭐ " + punkte; } else KW.toast("✘ Richtig wäre " + aufgabe.loesung); neue(); }
    $("#ant").onkeydown = function (e) { if (e.key === "Enter") pruefen(); };
    $("#ok").onclick = pruefen;
    uhr = setInterval(function () { zeit--; if ($("#zeit")) { $("#zeit").textContent = "⏱ " + zeit; $("#balken").style.width = zeit / 60 * 100 + "%"; } if (zeit <= 0) { clearInterval(uhr); L.zaehle("mathe"); ende("blitz", punkte, "Aufgaben gelöst", Math.min(30, punkte * 2)); } }, 1000);
    L.stopp(function () { clearInterval(uhr); });
    neue();
  };
})();
