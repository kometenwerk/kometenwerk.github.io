// FLARESSA Party – Werwolf, Undercover und Scharade. Ein Gerät wird reihum weitergegeben (kein Server).
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-party";
  var D = KW.load(KEY, null) || { namen: ["Anna", "Ben", "Cem", "Dana", "Emil", "Fiona"], scharadeSek: 60, scharadeKat: "Gemischt" };
  var sichern = function () { KW.save(KEY, D); };
  function mischen(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function vib(ms) { if (navigator.vibrate) navigator.vibrate(ms); }

  var PAARE = [["Hund", "Katze"], ["Pizza", "Burger"], ["Strand", "Schwimmbad"], ["Fußball", "Handball"], ["Kino", "Theater"], ["Schule", "Kindergarten"], ["Apfel", "Birne"], ["Gitarre", "Geige"], ["Zug", "Straßenbahn"], ["Winter", "Herbst"],
    ["Handy", "Tablet"], ["Kaffee", "Tee"], ["Polizei", "Feuerwehr"], ["Zahnarzt", "Hausarzt"], ["Ketchup", "Senf"], ["Zelt", "Wohnwagen"], ["Rakete", "Flugzeug"], ["Roblox", "Minecraft"], ["Geburtstag", "Hochzeit"], ["Bäcker", "Metzger"], ["Spaghetti", "Lasagne"], ["Löwe", "Tiger"], ["Berg", "Hügel"], ["Schnee", "Regen"], ["Bus", "Taxi"]];
  var SCHARADE = {
    "Tiere": ["Elefant", "Pinguin", "Känguru", "Schlange", "Affe", "Krokodil", "Hase", "Frosch", "Giraffe", "Eule", "Hai", "Schmetterling", "Hund", "Pferd", "Huhn"],
    "Berufe": ["Feuerwehrmann", "Ärztin", "Koch", "Polizist", "Pilotin", "Lehrer", "Friseurin", "Bauarbeiter", "Zahnarzt", "Astronautin", "Kellner", "Busfahrer", "Gärtner", "DJ"],
    "Sport": ["Schwimmen", "Tennis", "Boxen", "Skifahren", "Bowling", "Reiten", "Basketball", "Golf", "Gewichtheben", "Surfen", "Seilspringen", "Fechten", "Bogenschießen"],
    "Alltag": ["Zähne putzen", "Staubsaugen", "Einkaufen", "Kochen", "Auto fahren", "Schlafen", "Telefonieren", "Selfie machen", "Duschen", "Schuhe binden", "Hausaufgaben", "Geschenk auspacken", "Regenschirm aufspannen"],
    "Dinge": ["Regenschirm", "Staubsauger", "Kamera", "Waschmaschine", "Rasenmäher", "Klavier", "Fahrrad", "Leiter", "Bügeleisen", "Föhn", "Trampolin", "Mikrofon"]
  };

  function start() {
    app.innerHTML = '<h2>Spieler</h2><div class="p-namen" id="namen"></div><button type="button" class="btn small" id="plus">+ Spieler</button>' +
      '<h2>Spiel wählen</h2><div class="p-spiele">' +
      '<button type="button" class="p-spiel" data-s="werwolf"><span class="e">🐺</span><span><b>Werwolf</b><span class="muted">Ab 6 Spielern. Rollen geheim verteilen, Erzähler führt durch die Nacht.</span></span></button>' +
      '<button type="button" class="p-spiel" data-s="undercover"><span class="e">🕵️</span><span><b>Undercover</b><span class="muted">Ab 3 Spielern. Alle haben ein Wort – einer ein anderes. Wer ist es?</span></span></button>' +
      '<button type="button" class="p-spiel" data-s="scharade"><span class="e">🎭</span><span><b>Scharade</b><span class="muted">Begriff pantomimisch darstellen, die anderen raten. In zwei Teams.</span></span></button></div>';
    var box = $("#namen");
    function namen() {
      box.innerHTML = D.namen.map(function (n, i) { return '<div><input class="inp" data-n="' + i + '" value="' + esc(n) + '" aria-label="Spieler ' + (i + 1) + '"><button type="button" class="btn small" data-w="' + i + '" aria-label="Spieler entfernen">✕</button></div>'; }).join("");
      $$("[data-n]", box).forEach(function (i) { i.oninput = function () { D.namen[+i.getAttribute("data-n")] = i.value; sichern(); }; });
      $$("[data-w]", box).forEach(function (b) { b.onclick = function () { D.namen.splice(+b.getAttribute("data-w"), 1); sichern(); namen(); }; });
    }
    namen();
    $("#plus").onclick = function () { D.namen.push("Spieler " + (D.namen.length + 1)); sichern(); namen(); };
    $$("[data-s]").forEach(function (b) { b.onclick = function () {
      var n = D.namen.map(function (x) { return x.trim(); }).filter(Boolean); D.namen = n; sichern();
      var s = b.getAttribute("data-s");
      if (s === "werwolf" && n.length < 6) return KW.toast("Werwolf braucht mindestens 6 Spieler.");
      if (s === "undercover" && n.length < 3) return KW.toast("Undercover braucht mindestens 3 Spieler.");
      if (s === "scharade" && n.length < 2) return KW.toast("Scharade braucht mindestens 2 Spieler.");
      ({ werwolf: werwolf, undercover: undercover, scharade: scharade })[s](n);
    }; });
  }

  // Karte reihum: Namen zeigen → antippen → geheime Info → antippen → nächster
  function reihum(spieler, inhalt, fertig) {
    var i = 0, offen = false;
    function zeig() {
      if (i >= spieler.length) return fertig();
      app.innerHTML = '<div class="p-karte' + (offen ? "" : " zu") + '" id="k" role="button" tabindex="0">' + (offen ? inhalt(i) + '<small>Antippen, verstecken und weitergeben</small>' : '<span class="gross">🙈</span><h2>' + esc(spieler[i]) + '</h2><small>Nur du schaust! Antippen zum Aufdecken.</small>') + '</div><p class="muted" style="text-align:center">' + (i + 1) + " von " + spieler.length + "</p>";
      var k = $("#k"); k.focus();
      k.onclick = k.onkeydown = function (e) { if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return; if (offen) i++; offen = !offen; vib(30); zeig(); };
    }
    zeig();
  }

  function werwolf(n) {
    var anzahlWW = n.length >= 12 ? 3 : n.length >= 8 ? 2 : 1;
    var rollen = []; for (var w = 0; w < anzahlWW; w++) rollen.push("Werwolf");
    rollen.push("Seherin"); if (n.length >= 7) rollen.push("Hexe"); if (n.length >= 9) rollen.push("Jäger");
    while (rollen.length < n.length) rollen.push("Dorfbewohner");
    rollen = mischen(rollen);
    var INFO = { Werwolf: ["🐺", "Du bist ein WERWOLF. Nachts sucht ihr Werwölfe gemeinsam ein Opfer aus. Tagsüber tust du unschuldig."], Seherin: ["🔮", "Du bist die SEHERIN. Jede Nacht darfst du die Rolle eines Spielers ansehen."], Hexe: ["🧪", "Du bist die HEXE. Du hast einen Heiltrank und einen Gifttrank – jeden nur einmal."], Jäger: ["🏹", "Du bist der JÄGER. Wenn du stirbst, darfst du jemanden mitnehmen."], Dorfbewohner: ["🧑‍🌾", "Du bist DORFBEWOHNER. Finde mit den anderen die Werwölfe!"] };
    reihum(n, function (i) { var r = INFO[rollen[i]]; return '<span class="gross">' + r[0] + "</span><h2>" + rollen[i] + "</h2><p>" + r[1] + "</p>"; }, function () {
      var tot = {};
      function tafel() {
        var lebend = n.filter(function (x, i) { return !tot[i]; }), ww = n.filter(function (x, i) { return !tot[i] && rollen[i] === "Werwolf"; }).length;
        var sieg = ww === 0 ? "🎉 Das Dorf hat gewonnen!" : ww >= lebend.length - ww ? "🐺 Die Werwölfe haben gewonnen!" : "";
        app.innerHTML = '<h2>Erzähler-Tafel</h2><p class="muted">Gib das Handy jetzt dem Erzähler (spielt nicht mit). Nur er sieht diese Seite.</p>' + (sieg ? '<div class="card" style="padding:14px;font-size:1.2rem;font-weight:600">' + sieg + "</div>" : "") +
          '<details class="card" style="padding:12px;margin:10px 0" open><summary><b>So läuft eine Runde</b></summary><ol class="p-schritte"><li>🌙 „Alle schließen die Augen.“</li><li>🐺 „Werwölfe, wacht auf und zeigt auf euer Opfer.“ – Opfer merken.</li><li>🔮 „Seherin, zeig auf jemanden.“ – Rolle unten antippen und zeigen.</li>' + (rollen.indexOf("Hexe") >= 0 ? "<li>🧪 „Hexe, willst du heilen oder vergiften?“</li>" : "") + '<li>☀️ „Alle wachen auf.“ – Opfer verraten, unten als ausgeschieden markieren.</li><li>🗳️ Das Dorf diskutiert und stimmt ab – wer die meisten Stimmen hat, scheidet aus.</li></ol></details>' +
          '<ul class="p-spieler">' + n.map(function (x, i) { return '<li class="card' + (tot[i] ? " tot" : "") + '"><span style="flex:1"><b>' + esc(x) + '</b> <span class="muted" data-r="' + i + '">(Rolle antippen)</span></span><button type="button" class="btn small" data-t="' + i + '">' + (tot[i] ? "Zurück ins Spiel" : "Ausgeschieden") + "</button></li>"; }).join("") + '</ul><div class="p-leiste"><button type="button" class="btn" id="neu">Neues Spiel</button></div>';
        $$("[data-r]").forEach(function (s) { s.onclick = function () { var i = +s.getAttribute("data-r"); s.textContent = s.textContent.indexOf("(") === 0 ? INFO[rollen[i]][0] + " " + rollen[i] : "(Rolle antippen)"; }; });
        $$("[data-t]").forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-t"); tot[i] = !tot[i]; tafel(); }; });
        $("#neu").onclick = start;
      }
      tafel();
    });
  }

  function undercover(n) {
    var paar = mischen(PAARE)[0], tausch = Math.random() < .5; if (tausch) paar = [paar[1], paar[0]];
    var uc = Math.floor(Math.random() * n.length), mw = n.length >= 6 ? (uc + 1 + Math.floor(Math.random() * (n.length - 1))) % n.length : -1;
    reihum(n, function (i) { return i === mw ? '<span class="gross">❔</span><h2>Mister White</h2><p>Du hast kein Wort! Hör gut zu und bluffe.</p>' : '<small>Dein Wort</small><div class="p-wort">' + esc(i === uc ? paar[1] : paar[0]) + "</div>"; }, function () {
      var raus = {};
      function tafel() {
        app.innerHTML = '<h2>Jetzt reihum</h2><p>Jeder sagt <b>ein Wort</b>, das zu seinem Begriff passt – nicht zu offensichtlich! Dann wird abgestimmt, wer rausfliegt.</p><p class="muted">Start: <b>' + esc(n[Math.floor(Math.random() * n.length)]) + "</b></p>" +
          '<ul class="p-spieler">' + n.map(function (x, i) { return '<li class="card' + (raus[i] ? " tot" : "") + '"><b style="flex:1">' + esc(x) + "</b>" + (raus[i] ? '<span class="muted">' + (i === uc ? "🕵️ Undercover" : i === mw ? "❔ Mister White" : "Zivilist") + "</span>" : '<button type="button" class="btn small" data-raus="' + i + '">Rausgewählt</button>') + "</li>"; }).join("") + "</ul>" +
          '<div class="p-leiste"><button type="button" class="btn" id="aufl">Auflösen</button><button type="button" class="btn primary" id="neu">Neue Runde</button></div>';
        $$("[data-raus]").forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-raus"); raus[i] = true; vib(80); KW.toast(n[i] + " war " + (i === uc ? "der Undercover! 🎉" : i === mw ? "Mister White!" : "Zivilist.")); tafel(); }; });
        $("#aufl").onclick = function () { alert("Zivilisten: " + paar[0] + "\nUndercover (" + n[uc] + "): " + paar[1] + (mw >= 0 ? "\nMister White: " + n[mw] : "")); };
        $("#neu").onclick = function () { undercover(n); };
      }
      tafel();
    });
  }

  function scharade(n) {
    var kats = Object.keys(SCHARADE);
    app.innerHTML = '<h2>Scharade</h2><label class="field"><span>Thema</span><select class="inp" id="k"><option>Gemischt</option>' + kats.map(function (k) { return "<option" + (D.scharadeKat === k ? " selected" : "") + ">" + k + "</option>"; }).join("") + '</select></label><label class="field"><span>Sekunden pro Runde</span><select class="inp" id="s">' + [30, 60, 90].map(function (s) { return "<option" + (D.scharadeSek === s ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label>" +
      '<p class="muted">Es spielen zwei Teams abwechselnd. Wer dran ist, hält das Handy so, dass nur er den Begriff sieht, und stellt ihn ohne Worte dar.</p><div class="p-leiste"><button type="button" class="btn primary" id="go">Los geht\'s</button><button type="button" class="btn" id="back">Zurück</button></div>';
    $("#back").onclick = start;
    $("#go").onclick = function () {
      D.scharadeKat = $("#k").value; D.scharadeSek = +$("#s").value; sichern();
      var stapel = mischen(D.scharadeKat === "Gemischt" ? kats.reduce(function (a, k) { return a.concat(SCHARADE[k]); }, []) : SCHARADE[D.scharadeKat]);
      var teams = [0, 0], dran = 0;
      function runde() {
        app.innerHTML = '<div class="card" style="padding:16px;text-align:center"><p>Team ' + (dran + 1) + ' ist dran</p><p style="font-size:1.3rem"><b>Team 1: ' + teams[0] + " · Team 2: " + teams[1] + '</b></p><button type="button" class="btn primary" id="r" style="font-size:1.1rem;padding:14px 22px">▶ Runde starten</button> <button type="button" class="btn" id="ende">Spiel beenden</button></div>';
        $("#ende").onclick = start;
        $("#r").onclick = function () {
          var zeit = D.scharadeSek, punkte = 0, uhr;
          function wort() { if (!stapel.length) stapel = mischen(D.scharadeKat === "Gemischt" ? kats.reduce(function (a, k) { return a.concat(SCHARADE[k]); }, []) : SCHARADE[D.scharadeKat]); return stapel.pop(); }
          var w = wort();
          function zeichnen() { app.innerHTML = '<div class="p-timer" id="t">' + zeit + '</div><div class="p-karte"><small>Stell dar:</small><div class="p-wort">' + esc(w) + '</div><small>' + punkte + ' richtig</small></div><div class="p-leiste"><button type="button" class="btn" id="skip">⏭ Überspringen</button><button type="button" class="btn primary" id="ok">✔ Erraten</button></div>';
            $("#ok").onclick = function () { punkte++; vib(40); w = wort(); zeichnen(); }; $("#skip").onclick = function () { w = wort(); zeichnen(); }; }
          zeichnen();
          uhr = setInterval(function () { zeit--; var t = $("#t"); if (t) t.textContent = zeit; if (zeit <= 0) { clearInterval(uhr); vib([200, 100, 200]); teams[dran] += punkte; KW.toast("Zeit um! Team " + (dran + 1) + ": " + punkte + " Punkte"); dran = 1 - dran; runde(); } }, 1000);
        };
      }
      runde();
    };
  }
  start();
  KW.footer("party", function () { return D; }, function (d) { if (d && d.namen) { D = d; sichern(); start(); } });
})();
