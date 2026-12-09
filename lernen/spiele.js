/* FIDELIA Lernen – Lern-Spiele */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$;
  L.SPIELE = L.SPIELE || {};
  L.seite("spiel", function (was) { if (L.SPIELE[was]) L.SPIELE[was](); else L.geh("spiele"); });
  var LISTE = [
    ["rennen", "⚡", "Vokabel-Rennen", "60 Sekunden – wie viele schaffst du?", "#f59e0b"],
    ["memory", "🧠", "Vokabel-Memory", "Finde Wort und Übersetzung", "#7c3aed"],
    ["blitz", "🔢", "Mathe-Blitz", "Kopfrechnen gegen die Uhr", "#16a34a"],
    ["schach", "♟️", "Schach", "Gegen Kompi, Rätsel, zu zweit", "#78350f"],
    ["noten", "🎼", "Noten lesen", "Welche Note ist das?", "#db2777"],
    ["gehoer", "👂", "Gehörtraining", "Höher oder tiefer?", "#be185d"],
    ["figuren", "♞", "Figuren lernen", "Wohin darf die Figur?", "#92400e"],
    ["klavier", "🎹", "Klaviatur", "Spiel „Alle meine Entchen“", "#0ea5e9"],
    ["rakete", "🚀", "Wörter-Rakete", "Errate das Wort Buchstabe für Buchstabe", "#4f46e5"],
    ["salat", "🔤", "Buchstabensalat", "Bring die Buchstaben in Ordnung", "#16a34a"],
    ["fehler", "🔍", "Fehlerjagd", "Welches Wort ist richtig geschrieben?", "#dc2626"],
    ["rhythmus", "🥁", "Rhythmus-Ohr", "Welcher Rhythmus war das?", "#be185d"],
    ["bass", "𝄢", "Bassschlüssel", "Noten lesen für Profis", "#9d174d"]
  ];
  L.seite("spiele", function () {
    var D = L.D(), rek = D.rekorde || {};
    var h = '<section class="l-hero">' + L.kompi("froh", "sport") + '<div><h2>Lern-Spiele</h2><p>Spielen und dabei lernen – jedes Spiel bringt Punkte für Kompi.</p></div></section><div class="l-grid" style="margin-top:14px">';
    LISTE.forEach(function (s) { h += '<a class="l-tile" style="--c:' + s[4] + '" href="#spiel/' + s[0] + '"><span class="s">' + s[1] + "</span><b>" + esc(s[2]) + "</b><small>" + esc(s[3]) + (rek[s[0]] ? " · Rekord " + rek[s[0]] : "") + "</small></a>"; });
    h += '</div><h2 class="sec">Mit Freunden</h2><a class="l-row" href="#freunde" style="border:2px solid var(--app);margin-bottom:8px"><span class="s">👥</span><span class="t"><b>Freund-Modus</b><small>Schach und Wissens-Duell – am selben Gerät oder online mit Code</small></span>›</a><ul class="l-list"><li><a class="l-row" href="../buzzer/"><span class="s">🔔</span><span class="t"><b>FLARESSA Buzzer</b><small>Quiz-Show mit der ganzen Klasse ↗</small></span>›</a></li><li><a class="l-row" href="../spiele/quizduell/"><span class="s">⚔️</span><span class="t"><b>FLARESSA Quiz-Duell</b><small>1 gegen 1 am selben Gerät ↗</small></span>›</a></li></ul>';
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


  /* ---------- Wörter-Rakete ---------- */
  function ohneAkz(c) { return c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  L.SPIELE.rakete = function () {
    sprachWahl("Wörter-Rakete", "🚀", function (spr) {
      var kand = woerter(spr).filter(function (p) { var w = p[1].replace(/^(the|a|an|to|le|la|les|l'|el|los|las|il|lo|i|gli|un|una|de|het|een|en|et|at)\s+/i, "").replace(/^l'/, ""); return w.length >= 3 && w.length <= 12 && !/\s/.test(w); });
      var paar = L.zufall(kand.length ? kand : woerter(spr)), wort = paar[1].replace(/^(the|a|an|to|le|la|les|el|los|las|il|lo|i|gli|un|una|de|het|een|en|et|at)\s+/i, "").replace(/^l'/i, ""), geraten = {}, fehler = 0, MAX = 6, s = L.SPRACHEN[spr];
      var ABC = "abcdefghijklmnopqrstuvwxyz".split("").concat(spr === "da" ? ["æ", "ø", "å"] : []);
      function offen(c) { return !/[a-zæøå]/i.test(ohneAkz(c)) || geraten[ohneAkz(c)]; }
      function zeichne() {
        var fertig = wort.split("").every(offen), verloren = fehler >= MAX;
        var h = '<div class="l-runde"><div class="l-spiel-top"><a class="l-back" href="#spiele" style="margin:0">‹ Spiele</a><span>' + s.flagge + ' Wörter-Rakete</span><span>' + "⛽".repeat(MAX - fehler) + "</span></div>";
        h += '<div class="rk-start' + (fertig ? " los" : "") + '"><div class="rk-rakete" aria-hidden="true">🚀</div><div class="rk-tank"><i style="height:' + Math.round(100 * (MAX - fehler) / MAX) + '%"></i></div></div>';
        h += '<p style="text-align:center;margin:6px 0" class="muted">Tipp: Das Wort heißt auf Deutsch <b>„' + esc(paar[0]) + '“</b></p><div class="rk-wort" aria-label="Gesuchtes Wort">' + wort.split("").map(function (c) { return '<span class="' + (offen(c) || verloren ? "auf" : "") + '">' + (offen(c) || verloren ? esc(c) : "_") + "</span>"; }).join("") + "</div>";
        if (fertig || verloren) {
          h += '<div class="l-weiter ' + (fertig ? "ok" : "no") + '"><div class="msg">' + (fertig ? "🚀 Start! Die Rakete fliegt!" : "⛽ Der Tank ist leer!") + '</div><div class="det">Das Wort war: <b>' + esc(wort) + '</b></div><button class="l-gross" id="nochmal">Nächstes Wort</button></div>';
        } else h += '<div class="rk-tasten">' + ABC.map(function (c) { return '<button data-c="' + c + '"' + (geraten[c] ? " disabled" : "") + ' class="' + (geraten[c] ? (ohneAkz(wort).indexOf(c) >= 0 ? "ok" : "no") : "") + '">' + c + "</button>"; }).join("") + "</div>";
        L.zeige(h + "</div>");
        if (fertig || verloren) {
          if (fertig) { L.klang("ende"); L.konfetti(); L.xp(8); if (s.tts) L.sprich(paar[1], s.tts); } else L.klang("no");
          L.zaehle("spiele"); L.abzPruefen(); $("#nochmal").onclick = function () { L.SPIELE.rakete(); }; return;
        }
        $$(".rk-tasten button").forEach(function (b) { b.onclick = function () { rate(b.getAttribute("data-c")); }; });
      }
      function rate(c) { if (geraten[c]) return; geraten[c] = 1; if (ohneAkz(wort).indexOf(c) >= 0) L.klang("ok"); else { fehler++; L.klang("no"); } zeichne(); }
      var taste = function (e) { if (!$(".rk-tasten")) { if (!$(".rk-wort")) document.removeEventListener("keydown", taste); return; } var k = e.key.toLowerCase(); if (ABC.indexOf(k) >= 0) rate(k); };
      document.addEventListener("keydown", taste); L.stopp(function () { document.removeEventListener("keydown", taste); });
      zeichne();
    });
  };

  /* ---------- Buchstabensalat ---------- */
  L.SPIELE.salat = function () {
    sprachWahl("Buchstabensalat", "🔤", function (spr) {
      var s = L.SPRACHEN[spr], runde = 0, punkte = 0;
      var kand = woerter(spr).map(function (p) { return [p[0], p[1].replace(/^(the|a|an|to|le|la|les|el|los|las|il|lo|i|gli|un|una|de|het|een|en|et|at)\s+/i, "").replace(/^l'/i, "")]; }).filter(function (p) { return p[1].length >= 3 && p[1].length <= 10 && !/[\s']/.test(p[1]); });
      kand = L.mischen(kand).slice(0, 8);
      function naechstes() {
        if (runde >= kand.length) return ende("salat", punkte, "Wörter richtig", punkte * 2);
        var p = kand[runde], buch = p[1].split(""), misch; do { misch = L.mischen(buch.map(function (c, i) { return [c, i]; })); } while (misch.map(function (x) { return x[0]; }).join("") === p[1] && p[1].length > 2);
        var gelegt = [];
        L.zeige('<div class="l-runde"><div class="l-spiel-top"><span>' + s.flagge + " Buchstabensalat</span><span>⭐ " + punkte + "</span><span>" + (runde + 1) + "/" + kand.length + '</span></div><div class="l-frage">' + L.kompi("", spr) + '<div class="l-blase"><span class="klein">BRING DIE BUCHSTABEN IN ORDNUNG</span>Auf Deutsch: <b>' + esc(p[0]) + '</b></div></div><div class="l-bau" id="bau" style="justify-content:center"></div><div class="l-bank" id="bank">' + misch.map(function (x, n) { return '<button class="l-wort sl-b" data-n="' + n + '">' + esc(x[0]) + "</button>"; }).join("") + '</div><div class="row" style="justify-content:center;margin-top:14px"><button class="btn" id="leeren">↺ Neu legen</button><button class="btn" id="weiss">Weiß ich nicht</button></div></div>');
        function pruefen() {
          if (gelegt.length < buch.length) return;
          var w = gelegt.map(function (n) { return misch[n][0]; }).join(""), gut = w.toLowerCase() === p[1].toLowerCase();
          if (gut) { punkte++; L.klang("ok"); if (s.tts) L.sprich(p[1], s.tts); KW.toast("✔ Richtig: " + p[1]); }
          else { L.klang("no"); KW.toast("✘ Richtig wäre: " + p[1]); }
          runde++; setTimeout(naechstes, 1200);
        }
        $$("#bank .sl-b").forEach(function (b) { b.onclick = function () { if (b.classList.contains("weg")) return; b.classList.add("weg"); var n = +b.getAttribute("data-n"); gelegt.push(n); var c = document.createElement("span"); c.className = "l-wort"; c.textContent = misch[n][0]; $("#bau").appendChild(c); pruefen(); }; });
        $("#leeren").onclick = function () { gelegt = []; $("#bau").innerHTML = ""; $$("#bank .sl-b").forEach(function (b) { b.classList.remove("weg"); }); };
        $("#weiss").onclick = function () { KW.toast("Das Wort ist: " + p[1]); runde++; setTimeout(naechstes, 1400); };
      }
      naechstes();
    });
  };

  /* ---------- Fehlerjagd (Rechtschreibung) ---------- */
  var FEHLER = [["Rhythmus", "Rythmus"], ["Standard", "Standart"], ["nämlich", "nähmlich"], ["Maschine", "Maschiene"], ["Reparatur", "Reperatur"], ["tolerant", "tollerant"], ["Atmosphäre", "Athmosphäre"], ["Wiederholung", "Widerholung"], ["Fahrrad", "Farrad"], ["Paket", "Packet"], ["Karussell", "Karusell"], ["Akkusativ", "Akusativ"], ["Detektiv", "Detektief"], ["Satellit", "Sattelit"], ["Terrasse", "Terasse"], ["Ingenieur", "Ingeneur"], ["Pyramide", "Püramide"], ["Libelle", "Libele"], ["Interesse", "Interresse"], ["Zentimeter", "Zentimenter"], ["Lexikon", "Lexicon"], ["Krokodil", "Krokodill"], ["Physik", "Füsik"], ["Gymnasium", "Gymnasiom"], ["vielleicht", "vieleicht"], ["endlich", "entlich"], ["original", "orginal"], ["Abenteuer", "Abendteuer"]];
  L.SPIELE.fehler = function () {
    var fr = L.mischen(FEHLER).slice(0, 10).map(function (p) { var o = L.mischen([p[0], p[1]]); return { art: "wahl", frage: "Welches Wort ist richtig geschrieben?", optionen: o.map(esc), richtig: o.indexOf(p[0]) }; });
    L.runde({ titel: "Fehlerjagd", deko: "deutsch", fragen: fr, zurueck: "spiele", xp: 10, zaehler: "spiele", nochmal: L.SPIELE.fehler });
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
