/* FIDELIA Lernen – Kern: Speicher, Kompi, Navigation, Übungs-Runden, Start, Fokus, Profil */
(function () {
  "use strict";
  var L = window.L = {};
  var esc = L.esc = KW.esc;
  var $ = L.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = L.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var app = $("#app"), KEY = "kw-lernen";

  /* ---------- Speicher ---------- */
  function neu() { return { xp: 0, tage: {}, serie: 0, letzter: "", ziel: 30, ton: true, sprachen: {}, karten: [], importiert: {}, themen: {}, zaehler: {}, abz: {}, fokusMin: 25 }; }
  var D = KW.load(KEY, null);
  if (!D || typeof D !== "object") D = neu();
  var vorlage = neu(); Object.keys(vorlage).forEach(function (k) { if (D[k] == null) D[k] = vorlage[k]; });
  L.D = function () { return D; };
  L.speichern = function () { if (!KW.save(KEY, D)) KW.toast("⚠️ Der Speicher ist voll."); };
  L.mischen = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  L.zufall = function (a) { return a[Math.floor(Math.random() * a.length)]; };
  L.ganz = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  L.zaehle = function (k, n) { D.zaehler[k] = (D.zaehler[k] || 0) + (n || 1); };

  /* ---------- XP, Serie, Level ---------- */
  function gestern() { return KW.addDays(KW.today(), -1); }
  L.serie = function () { return D.letzter === KW.today() || D.letzter === gestern() ? D.serie : 0; };
  L.heuteXP = function () { return D.tage[KW.today()] || 0; };
  L.level = function () { return Math.floor(D.xp / 100) + 1; };
  L.stufe = function () { var l = L.level(); return l >= 15 ? 4 : l >= 8 ? 3 : l >= 4 ? 2 : 1; };
  L.xp = function (n) {
    var h = KW.today(), vorher = L.heuteXP(), lvAlt = L.level();
    if (D.letzter !== h) { D.serie = D.letzter === gestern() ? D.serie + 1 : 1; D.letzter = h; }
    D.xp += n; D.tage[h] = vorher + n;
    var alt = Object.keys(D.tage).sort(); while (alt.length > 120) delete D.tage[alt.shift()];
    L.speichern(); L.leiste();
    if (vorher < D.ziel && D.tage[h] >= D.ziel) setTimeout(function () { KW.toast("🎯 Tagesziel geschafft! Kompi ist stolz auf dich."); }, 900);
    if (L.level() > lvAlt) setTimeout(function () { KW.toast("⬆️ Level " + L.level() + "! Kompi bekommt ein Upgrade."); }, 1600);
  };
  L.leiste = function () {
    var b = $("#barStat"); if (!b) return;
    b.innerHTML = '<span title="Serie">🔥 ' + L.serie() + '</span><span class="y" title="Punkte">⚡ ' + D.xp + '</span><span class="x" title="Level">⭐ ' + L.level() + "</span>";
  };

  /* ---------- Abzeichen ---------- */
  L.ABZ = [
    ["erste", "🚀", "Erste Runde", function () { return (D.zaehler.runden || 0) >= 1; }],
    ["serie3", "🔥", "3 Tage am Stück", function () { return D.serie >= 3; }],
    ["serie7", "☄️", "7 Tage am Stück", function () { return D.serie >= 7; }],
    ["xp100", "⚡", "100 Punkte", function () { return D.xp >= 100; }],
    ["xp1000", "🌟", "1000 Punkte", function () { return D.xp >= 1000; }],
    ["perfekt", "💎", "Runde ohne Fehler", function () { return (D.zaehler.perfekt || 0) >= 1; }],
    ["welt", "🌍", "3 Sprachen begonnen", function () { return Object.keys(D.sprachen).filter(function (k) { return (D.sprachen[k].fertig || []).length; }).length >= 3; }],
    ["kasten", "🗂️", "20 Karten im Fach 6", function () { return D.karten.filter(function (k) { return k.box >= 5; }).length >= 20; }],
    ["mathe", "🔢", "10 Mathe-Runden", function () { return (D.zaehler.mathe || 0) >= 10; }],
    ["schach", "♟️", "5 Schach-Rätsel gelöst", function () { return (D.zaehler.schach || 0) >= 5; }],
    ["musik", "🎵", "Musik-Ohr", function () { return (D.zaehler.musik || 0) >= 3; }],
    ["faecher", "📚", "5 Fächer geübt", function () { var f = {}; Object.keys(D.themen).forEach(function (k) { f[k.split("/")[0]] = 1; }); return Object.keys(f).length >= 5; }],
    ["fokus", "⏱️", "5 Fokus-Runden", function () { return (D.zaehler.fokus || 0) >= 5; }],
    ["spiel", "🎮", "10 Spiele gespielt", function () { return (D.zaehler.spiele || 0) >= 10; }]
  ];
  L.abzPruefen = function () {
    var neueA = [];
    L.ABZ.forEach(function (a) { if (!D.abz[a[0]] && a[3]()) { D.abz[a[0]] = KW.today(); neueA.push(a); } });
    if (neueA.length) { L.speichern(); setTimeout(function () { KW.toast(neueA[0][1] + " Neues Abzeichen: " + neueA[0][2]); }, 2200); }
  };

  /* ---------- Töne ---------- */
  var AC = null;
  L.audio = function () { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } } if (AC && AC.state === "suspended") AC.resume(); return AC; };
  L.ton = function (freq, dauer, art, laut, wann) {
    var a = L.audio(); if (!a) return;
    var t = a.currentTime + (wann || 0), o = a.createOscillator(), g = a.createGain();
    o.type = art || "sine"; o.frequency.value = freq; o.connect(g); g.connect(a.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(laut || 0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (dauer || 0.3));
    o.start(t); o.stop(t + (dauer || 0.3) + 0.05);
  };
  L.klang = function (was) {
    if (!D.ton) return;
    if (was === "ok") { L.ton(660, .12, "triangle"); L.ton(990, .2, "triangle", .16, .1); }
    else if (was === "no") { L.ton(220, .25, "square", .07); L.ton(180, .3, "square", .06, .12); }
    else if (was === "ende") { [523, 659, 784, 1047].forEach(function (f, i) { L.ton(f, .25, "triangle", .15, i * .12); }); }
  };
  L.sprich = function (text, lang, langsam) {
    if (!lang || !window.speechSynthesis) return false;
    try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = langsam ? .55 : .9; speechSynthesis.speak(u); return true; } catch (e) { return false; }
  };

  /* ---------- Kompi, der Lern-Roboter ---------- */
  var DEKO = { en: "🎩", fr: "🥖", es: "🌞", it: "🍕", nl: "🌷", da: "🧣", la: "🏛️", mathe: "📐", musik: "🎧", schach: "👑", kunst: "🎨", sport: "⚽", bio: "🌱", physik: "🔭", chemie: "🧪", info: "💻", geschichte: "🏺", erdkunde: "🧭", deutsch: "✏️", fokus: "⏱️" };
  L.kompi = function (stimmung, deko, extraKlasse) {
    var s = L.stufe(), farbe = ["#7c8cff", "#6d5dfc", "#4f46e5", "#3b2fc9"][s - 1], antenne = s >= 4 ? "#f5b301" : "#ff8a3c";
    var augen;
    if (stimmung === "froh" || stimmung === "jubel") augen = '<path d="M38 52 q6 -8 12 0" stroke="#7df9ff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M62 52 q6 -8 12 0" stroke="#7df9ff" stroke-width="4" fill="none" stroke-linecap="round"/>';
    else if (stimmung === "traurig") augen = '<path d="M38 50 l12 4" stroke="#7df9ff" stroke-width="4" stroke-linecap="round"/><path d="M74 50 l-12 4" stroke="#7df9ff" stroke-width="4" stroke-linecap="round"/><circle class="k-auge" cx="44" cy="57" r="4" fill="#7df9ff"/><circle class="k-auge" cx="68" cy="57" r="4" fill="#7df9ff"/>';
    else augen = '<rect class="k-auge" x="38" y="46" width="12" height="13" rx="5" fill="#7df9ff"/><rect class="k-auge" x="62" y="46" width="12" height="13" rx="5" fill="#7df9ff"/>';
    var mund = stimmung === "traurig" ? '<path d="M48 70 q8 -6 16 0" stroke="#7df9ff" stroke-width="3" fill="none" stroke-linecap="round"/>' : (stimmung === "froh" || stimmung === "jubel") ? '<path d="M46 66 q10 10 20 0" stroke="#7df9ff" stroke-width="3" fill="#7df9ff33" stroke-linecap="round"/>' : '<rect x="50" y="67" width="12" height="3" rx="1.5" fill="#7df9ff"/>';
    var arme = stimmung === "jubel" ? '<path d="M24 100 L8 74" stroke="' + farbe + '" stroke-width="8" stroke-linecap="round"/><path d="M88 100 L104 74" stroke="' + farbe + '" stroke-width="8" stroke-linecap="round"/><circle cx="8" cy="72" r="6" fill="#ff8a3c"/><circle cx="104" cy="72" r="6" fill="#ff8a3c"/>' : '<path d="M24 98 L12 118" stroke="' + farbe + '" stroke-width="8" stroke-linecap="round"/><path d="M88 98 L100 118" stroke="' + farbe + '" stroke-width="8" stroke-linecap="round"/><circle cx="11" cy="120" r="6" fill="#ff8a3c"/><circle cx="101" cy="120" r="6" fill="#ff8a3c"/>';
    var extra = (s >= 2 ? '<circle cx="56" cy="104" r="7" fill="#7df9ff" class="k-licht"/>' : '') + (s >= 3 ? '<rect x="8" y="40" width="8" height="22" rx="4" fill="' + farbe + '"/><rect x="96" y="40" width="8" height="22" rx="4" fill="' + farbe + '"/>' : '') + (s >= 4 ? '<path d="M44 14 l6 -8 6 8 6 -8 6 8" stroke="#f5b301" stroke-width="3" fill="none"/>' : '');
    var d = deko && DEKO[deko] ? '<text class="k-deko" x="70" y="30" text-anchor="middle">' + DEKO[deko] + "</text>" : "";
    return '<div class="kompi ' + (stimmung || "") + " " + (extraKlasse || "") + '" role="img" aria-label="Kompi, dein Lern-Roboter' + (stimmung === "traurig" ? " (tröstet dich)" : stimmung === "froh" || stimmung === "jubel" ? " (freut sich)" : "") + '"><svg viewBox="-4 -6 120 150"><g class="k-ganz">' +
      '<ellipse cx="56" cy="140" rx="30" ry="4" fill="#000" opacity=".12"/>' +
      '<line x1="56" y1="24" x2="56" y2="10" stroke="' + farbe + '" stroke-width="4"/><circle class="k-licht" cx="56" cy="8" r="6" fill="' + antenne + '"/>' +
      arme +
      '<rect x="26" y="86" width="60" height="44" rx="14" fill="' + farbe + '"/><rect x="34" y="94" width="44" height="22" rx="8" fill="#ffffff22"/>' + extra +
      '<rect x="40" y="128" width="10" height="10" rx="3" fill="#2a2470"/><rect x="62" y="128" width="10" height="10" rx="3" fill="#2a2470"/>' +
      '<rect x="16" y="24" width="80" height="62" rx="22" fill="' + farbe + '"/><rect x="24" y="32" width="64" height="46" rx="15" fill="#120c3a"/>' + augen + mund +
      '<circle cx="30" cy="30" r="3" fill="#ffffff66"/>' + d + "</g></svg></div>";
  };
  L.KOMPI_LOB = ["Super gemacht!", "Stark! Weiter so!", "Genau richtig!", "Bämm! Richtig!", "Du bist auf Kurs! 🚀", "Perfekt!", "Klasse!"];
  L.KOMPI_TROST = ["Nicht ganz – schau mal:", "Kein Problem, Fehler gehören dazu.", "Nicht schlimm – so lernst du es.", "Daneben. Merk dir:"];
  L.konfetti = function () {
    var k = document.createElement("div"); k.className = "konfetti"; var f = ["#ff8a3c", "#4f46e5", "#16a34a", "#f5b301", "#0ea5e9", "#e11d48"];
    for (var i = 0; i < 60; i++) { var s = document.createElement("i"); s.style.left = Math.random() * 100 + "%"; s.style.background = f[i % f.length]; s.style.animationDelay = Math.random() * .8 + "s"; s.style.animationDuration = 1.8 + Math.random() * 1.4 + "s"; k.appendChild(s); }
    document.body.appendChild(k); setTimeout(function () { k.remove(); }, 4000);
  };

  /* ---------- Navigation ---------- */
  var SEITEN = {}, laufend = null;
  L.seite = function (name, fn) { SEITEN[name] = fn; };
  L.zeige = function (html) { app.innerHTML = html; window.scrollTo(0, 0); };
  L.app = function () { return app; };
  L.stopp = function (fn) { laufend = fn; };
  L.geh = function (h) { if (location.hash === "#" + h) route(); else location.hash = h; };
  function route() {
    if (laufend) { try { laufend(); } catch (e) {} laufend = null; }
    if (window.speechSynthesis) try { speechSynthesis.cancel(); } catch (e) {}
    var h = (location.hash || "#start").slice(1).split("/").map(decodeURIComponent), name = h[0] || "start";
    var fn = SEITEN[name] || SEITEN.start;
    var haupt = { start: "start", sprachen: "sprachen", sprache: "sprachen", kasten: "sprachen", faecher: "faecher", fach: "faecher", thema: "faecher", spiele: "spiele", spiel: "spiele", schach: "spiele", freunde: "spiele", duell: "spiele", profil: "profil", fokus: "start" }[name] || "start";
    $$("#nav a").forEach(function (a) { if (a.getAttribute("data-n") === haupt) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); });
    fn.apply(null, h.slice(1)); L.leiste();
  }
  L.zurueck = function (ziel, text) { return '<a class="l-back" href="#' + ziel + '">‹ ' + esc(text || "Zurück") + "</a>"; };

  /* ---------- Übungs-Runde (für Sprachen, Fächer, Mathe, Musik) ----------
     fragen: { art:"wahl", frage, gross, optionen:[..], richtig:index, erkl, sprich:[text,lang] }
             { art:"tippen", frage, gross, pruefe:fn(antwort)->"ok"|"fast"|"no", loesung, erkl, weg:[schritte], sonder:[zeichen] }
             { art:"bauen", frage, gross, woerter:[..], loesung:[..], erkl }
             { art:"paare", frage, paare:[[a,b],..] }
             { art:"html", frage, html, optionen, richtig, nachher:fn } */
  L.runde = function (o) {
    var fr = o.fragen.slice(), i = 0, fehler = 0, richtigAnz = 0, start = Date.now(), nochmal = [];
    function fertig() {
      laufend = null;
      var genau = Math.round(100 * richtigAnz / Math.max(1, richtigAnz + fehler)), xp = (o.xp || 10) + (fehler === 0 ? 5 : 0);
      L.zaehle("runden"); if (fehler === 0) L.zaehle("perfekt"); if (o.zaehler) L.zaehle(o.zaehler);
      L.xp(xp); if (o.ende) o.ende({ fehler: fehler, genau: genau, xp: xp });
      L.klang("ende"); L.konfetti(); L.abzPruefen();
      var min = Math.max(1, Math.round((Date.now() - start) / 60000));
      L.zeige('<div class="l-runde l-ende">' + L.kompi("jubel", o.deko) + "<h2>" + (fehler === 0 ? "Perfekte Runde! 💎" : "Runde geschafft!") + '</h2><p class="muted">' + esc(o.titel || "") + '</p><div class="zahlen"><div style="--c:#f59e0b"><small>PUNKTE</small><b>⚡ ' + xp + '</b></div><div style="--c:#16a34a"><small>GENAU</small><b>🎯 ' + genau + ' %</b></div><div style="--c:#0ea5e9"><small>ZEIT</small><b>⏱ ' + min + " min</b></div></div>" +
        '<button class="l-gross" id="weiter">Weiter</button>' + (o.nochmal ? '<p><button class="btn" id="nochmal" style="margin-top:12px">🔁 Noch eine Runde</button></p>' : "") + "</div>");
      $("#weiter").onclick = function () { L.geh(o.zurueck || "start"); };
      if (o.nochmal) $("#nochmal").onclick = o.nochmal;
      $("#weiter").focus();
    }
    function zeigeFrage() {
      if (i >= fr.length) { if (nochmal.length) { fr = fr.concat(nochmal); nochmal = []; } else return fertig(); }
      var q = L._frage = fr[i], h = '<div class="l-runde"><div class="l-rkopf"><button id="abbr" aria-label="Runde beenden">✕</button><div class="l-fort" role="progressbar" aria-valuemin="0" aria-valuemax="' + fr.length + '" aria-valuenow="' + i + '"><i style="width:' + Math.round(100 * i / fr.length) + '%"></i></div></div>';
      h += '<div class="l-frage">' + L.kompi("", o.deko) + '<div class="l-blase"><span class="klein">' + esc(q.frage || "") + "</span>" + (q.sprich ? '<button class="l-hoer" id="hoer" aria-label="Anhören">🔊</button><button class="l-hoer langsam" id="hoerL" aria-label="Langsam anhören">🐢</button>' : "") + (q.gross != null ? '<span class="gross">' + q.gross + "</span>" : "") + "</div></div>";
      if (q.html) h += q.html;
      if (q.art === "wahl" || q.art === "html") {
        h += '<div class="l-opts' + (q.optionen.every(function (x) { return String(x).length < 14; }) && q.optionen.length >= 4 ? " zwei" : "") + '">' + q.optionen.map(function (t, n) { return '<button class="l-opt" data-n="' + n + '" aria-pressed="false"><kbd>' + (n + 1) + "</kbd><span>" + t + "</span></button>"; }).join("") + "</div>";
      } else if (q.art === "tippen") {
        h += '<input class="l-tipp" id="tipp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + esc(q.platz || "Deine Antwort") + '" aria-label="Deine Antwort"' + (q.zahl ? ' inputmode="decimal"' : "") + ">" + (q.sonder ? '<div class="l-sonder">' + q.sonder.map(function (c) { return '<button type="button" data-c="' + esc(c) + '">' + esc(c) + "</button>"; }).join("") + "</div>" : "");
      } else if (q.art === "bauen") {
        h += '<div class="l-bau" id="bau" aria-label="Deine Antwort"></div><div class="l-bank" id="bank">' + L.mischen(q.woerter.map(function (w, n) { return [w, n]; })).map(function (p) { return '<button class="l-wort" data-n="' + p[1] + '">' + esc(p[0]) + "</button>"; }).join("") + "</div>";
      } else if (q.art === "paare") {
        var links = L.mischen(q.paare.map(function (p, n) { return [p[0], n]; })), rechts = L.mischen(q.paare.map(function (p, n) { return [p[1], n]; }));
        h += '<div class="l-opts zwei" id="paare">' + links.map(function (p, n) { return '<button class="l-opt" data-s="l" data-n="' + p[1] + '" aria-pressed="false">' + esc(p[0]) + '</button><button class="l-opt" data-s="r" data-n="' + rechts[n][1] + '" aria-pressed="false">' + esc(rechts[n][0]) + "</button>"; }).join("") + "</div>";
      }
      h += '<div class="l-weiter" id="unten"><button class="l-gross" id="pruefen" disabled>Prüfen</button></div></div>';
      L.zeige(h);
      $("#abbr").onclick = function () { if (confirm("Runde beenden? Dein Fortschritt in dieser Runde geht verloren.")) L.geh(o.zurueck || "start"); };
      if (q.sprich) { $("#hoer").onclick = function () { L.sprich(q.sprich[0], q.sprich[1]); }; $("#hoerL").onclick = function () { L.sprich(q.sprich[0], q.sprich[1], true); }; setTimeout(function () { L.sprich(q.sprich[0], q.sprich[1]); }, 250); }
      if (q.start) q.start();
      var pruef = $("#pruefen"), wahl = null, gelegt = [];
      if (q.art === "wahl" || q.art === "html") {
        $$(".l-opt").forEach(function (b) { b.onclick = function () { $$(".l-opt").forEach(function (x) { x.setAttribute("aria-pressed", "false"); }); b.setAttribute("aria-pressed", "true"); wahl = +b.getAttribute("data-n"); pruef.disabled = false; if (q.optSprich) L.sprich(q.optionen[wahl].replace(/<[^>]+>/g, ""), q.optSprich); }; });
      } else if (q.art === "tippen") {
        var t = $("#tipp"); t.focus(); t.oninput = function () { pruef.disabled = !t.value.trim(); };
        t.onkeydown = function (e) { if (e.key === "Enter" && t.value.trim()) { e.preventDefault(); pruef.click(); } };
        $$(".l-sonder button").forEach(function (b) { b.onclick = function () { t.value += b.getAttribute("data-c"); t.focus(); pruef.disabled = false; }; });
      } else if (q.art === "bauen") {
        $$("#bank .l-wort").forEach(function (b) { b.onclick = function () {
          if (b.classList.contains("weg")) return; b.classList.add("weg"); var n = +b.getAttribute("data-n"); gelegt.push(n);
          var c = document.createElement("button"); c.className = "l-wort"; c.textContent = q.woerter[n];
          c.onclick = function () { gelegt.splice(gelegt.indexOf(n), 1); c.remove(); b.classList.remove("weg"); pruef.disabled = !gelegt.length; };
          $("#bau").appendChild(c); pruef.disabled = false;
          if (q.sprichWort) L.sprich(q.woerter[n], q.sprichWort);
        }; });
      } else if (q.art === "paare") {
        var sel = null, rest = q.paare.length; pruef.hidden = true;
        $$("#paare .l-opt").forEach(function (b) { b.onclick = function () {
          if (b.disabled) return;
          if (b.getAttribute("data-s") === "l" && q.sprichL) L.sprich(b.textContent, q.sprichL);
          if (!sel || sel.getAttribute("data-s") === b.getAttribute("data-s")) { if (sel) sel.setAttribute("aria-pressed", "false"); sel = b; b.setAttribute("aria-pressed", "true"); return; }
          if (sel.getAttribute("data-n") === b.getAttribute("data-n")) {
            [sel, b].forEach(function (x) { x.classList.add("ok"); x.disabled = true; x.setAttribute("aria-pressed", "false"); }); L.klang("ok"); rest--;
            if (!rest) { richtigAnz++; setTimeout(function () { i++; zeigeFrage(); }, 500); }
          } else {
            var a = sel; [a, b].forEach(function (x) { x.classList.add("no"); }); fehler++; L.klang("no");
            setTimeout(function () { [a, b].forEach(function (x) { x.classList.remove("no"); x.setAttribute("aria-pressed", "false"); }); }, 500);
          }
          sel = null;
        }; });
      }
      document.onkeydown = function (e) {
        if (!$(".l-runde")) { document.onkeydown = null; return; }
        if ((q.art === "wahl" || q.art === "html") && /^[1-9]$/.test(e.key) && document.activeElement.tagName !== "INPUT") { var b = $$(".l-opt")[+e.key - 1]; if (b && !b.disabled) b.click(); }
      };
      pruef.onclick = function () {
        var erg, loesung = "";
        if (q.art === "wahl" || q.art === "html") { erg = wahl === q.richtig ? "ok" : "no"; $$(".l-opt").forEach(function (b, n) { b.disabled = true; if (n === q.richtig) b.classList.add("ok"); else if (n === wahl) b.classList.add("no"); }); loesung = q.optionen[q.richtig]; }
        else if (q.art === "tippen") { var a = $("#tipp").value; erg = q.pruefe(a); $("#tipp").disabled = true; loesung = esc(q.loesung); }
        else if (q.art === "bauen") { erg = gelegt.map(function (n) { return q.woerter[n]; }).join(" ") === q.loesung.join(" ") ? "ok" : "no"; $$(".l-wort").forEach(function (b) { b.disabled = true; }); loesung = esc(q.loesung.join(" ")); }
        var gut = erg !== "no";
        if (gut) richtigAnz++; else { fehler++; nochmal.push(q); }
        L.klang(gut ? "ok" : "no");
        var k = $(".l-frage .kompi"); if (k) k.outerHTML = L.kompi(gut ? "froh" : "traurig", o.deko, gut ? "jubel" : "traurig");
        var u = $("#unten"); u.className = "l-weiter " + (gut ? "ok" : "no");
        var msg = erg === "fast" ? "Fast richtig – kleiner Tippfehler!" : gut ? L.zufall(L.KOMPI_LOB) : L.zufall(L.KOMPI_TROST);
        u.innerHTML = '<div class="msg" role="status">' + (gut ? "✔ " : "✘ ") + esc(msg) + "</div>" + ((!gut || erg === "fast") && loesung ? '<div class="det">Richtig ist: <b>' + loesung + "</b></div>" : "") + (q.erkl ? '<div class="det">' + q.erkl + "</div>" : "") + (!gut && q.weg ? '<ol class="l-schritte">' + q.weg.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ol>" : "") + '<button class="l-gross" id="weiterQ">Weiter</button>';
        if (q.nachher) q.nachher(gut);
        var w = $("#weiterQ"); w.focus(); w.onclick = function () { i++; zeigeFrage(); };
      };
    }
    laufend = function () { document.onkeydown = null; };
    zeigeFrage();
  };
  L.optionen = function (richtig, falsche, n) {
    var f = L.mischen(falsche.filter(function (x) { return x !== richtig; })).filter(function (x, i, a) { return a.indexOf(x) === i; }).slice(0, (n || 4) - 1);
    var alle = L.mischen(f.concat([richtig]));
    return { optionen: alle, richtig: alle.indexOf(richtig) };
  };

  /* ---------- Start ---------- */
  L.seite("start", function () {
    var h = KW.today(), xp = L.heuteXP(), p = Math.min(100, Math.round(100 * xp / D.ziel)), stunde = new Date().getHours();
    var gruss = stunde < 11 ? "Guten Morgen!" : stunde < 18 ? "Hallo!" : "Guten Abend!";
    var satz = xp >= D.ziel ? "Tagesziel geschafft – alles ab jetzt ist Bonus! 🌟" : xp ? "Noch " + (D.ziel - xp) + " Punkte bis zu deinem Tagesziel." : D.xp ? "Schön, dass du da bist! Eine kurze Runde?" : "Ich bin Kompi, dein Lern-Roboter. Wollen wir loslegen?";
    var faellig = L.faelligeKarten ? L.faelligeKarten().length : 0;
    var html = '<section class="l-hero">' + L.kompi(xp >= D.ziel ? "froh" : "") + "<div><h2>" + gruss + '</h2><p>Level ' + L.level() + " · " + D.xp + ' Punkte</p><div class="l-sprech">' + esc(satz) + "</div></div></section>";
    html += '<div class="l-stats"><div class="l-stat"><div class="l-ring" style="--p:' + p + '"><i>' + p + '%</i></div><small>Tagesziel ' + D.ziel + '</small></div><div class="l-stat"><b>🔥 ' + L.serie() + '</b><small>Tage am Stück</small></div><div class="l-stat"><b>🗂️ ' + faellig + "</b><small>Karten fällig</small></div></div>";
    var test = naechsterTest();
    if (test) html += '<div class="l-hinweis">📅 <b>' + esc(test.titel) + "</b>" + (test.fach ? " (" + esc(test.fach) + ")" : "") + " ist " + (test.tage === 0 ? "heute" : test.tage === 1 ? "morgen" : "in " + test.tage + " Tagen") + ". Kompi hilft dir beim Üben!</div>";
    html += '<h2 class="sec">Weiterlernen</h2><div class="l-grid">';
    var w = L.weiterSprache ? L.weiterSprache() : null;
    if (w) html += '<a class="l-tile" style="--c:#0ea5e9" href="#sprache/' + w.code + '"><span class="s">' + w.flagge + "</span><b>" + esc(w.name) + "</b><small>" + esc(w.info) + '</small><span class="l-bar"><i style="width:' + w.prozent + '%"></i></span></a>';
    html += '<a class="l-tile" style="--c:#f59e0b" href="#kasten"><span class="s">🗂️</span><b>Karteikasten</b><small>' + (faellig ? faellig + " Karten warten auf dich" : "Alles wiederholt – stark!") + "</small></a>";
    html += '<a class="l-tile" style="--c:#16a34a" href="#fach/mathe"><span class="s">🔢</span><b>Mathe</b><small>Aufgaben gehen nie aus</small></a>';
    html += '<a class="l-tile" style="--c:#0369a1" href="#fokus"><span class="s">⏱️</span><b>Fokus-Timer</b><small>' + D.fokusMin + " Minuten konzentriert lernen</small></a>";
    html += '<a class="l-tile" style="--c:#7c3aed" href="#spiele"><span class="s">🎮</span><b>Lern-Spiele</b><small>Vokabel-Rennen, Memory & mehr</small></a>';
    html += '<a class="l-tile" style="--c:#b45309" href="#spiel/schach"><span class="s">♟️</span><b>Schach</b><small>Gegen Kompi oder Rätsel</small></a>';
    html += '<a class="l-tile" style="--c:#e11d48" href="#freunde"><span class="s">👥</span><b>Freund-Modus</b><small>Zusammen spielen und lernen</small></a>';
    html += "</div>";
    L.zeige(html);
  });
  function naechsterTest() {
    var p = KW.load("kw-planer", null); if (!p || !Array.isArray(p.eintraege)) return null;
    var h = KW.today(), t = p.eintraege.filter(function (e) { return e && e.typ === "test" && !e.erledigt && e.datum >= h && KW.days(h, e.datum) <= 14; }).sort(function (a, b) { return a.datum < b.datum ? -1 : 1; })[0];
    return t ? { titel: t.titel, fach: t.fach, tage: KW.days(h, t.datum) } : null;
  }

  /* ---------- Fokus-Timer ---------- */
  L.seite("fokus", function () {
    var gesamt = D.fokusMin * 60, rest = gesamt, tick = null, pause = false;
    function zeichne() {
      var m = Math.floor(rest / 60), s = rest % 60, u = 2 * Math.PI * 100;
      $("#ring").setAttribute("stroke-dashoffset", String(u * (1 - rest / gesamt)));
      $("#zeit").innerHTML = m + ":" + String(s).padStart(2, "0") + "<small>" + (pause ? "Pause ☕" : tick ? "Konzentriert lernen" : "Bereit?") + "</small>";
      document.title = tick ? m + ":" + String(s).padStart(2, "0") + " – FIDELIA Lernen" : "FIDELIA Lernen";
    }
    function stopp() { clearInterval(tick); tick = null; document.title = "FIDELIA Lernen"; }
    L.zeige(L.zurueck("start", "Start") + '<div class="l-titel"><span class="s">⏱️</span><h2>Fokus-Timer</h2></div><p class="muted">Handy weg, ein Fach, volle Konzentration. Danach gibt es eine Pause – und Punkte für Kompi.</p>' +
      '<div class="l-seg" role="group" aria-label="Dauer">' + [15, 25, 45].map(function (m) { return '<button data-m="' + m + '" aria-pressed="' + (D.fokusMin === m) + '">' + m + " min</button>"; }).join("") + "</div>" +
      '<div class="l-uhr"><svg viewBox="0 0 220 220"><circle cx="110" cy="110" r="100" fill="none" stroke="var(--soft)" stroke-width="14"/><circle id="ring" cx="110" cy="110" r="100" fill="none" stroke="var(--app)" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 100) + '" stroke-dashoffset="0"/></svg><div class="zeit" id="zeit" aria-live="off"></div></div>' +
      '<div class="row" style="justify-content:center"><button class="btn primary" id="los">▶ Start</button><button class="btn" id="reset">↺ Zurücksetzen</button></div><p class="muted" style="text-align:center;font-size:.85rem">Geschafft heute: ' + ((D.zaehler["fokus-" + KW.today()] || 0)) + " Fokus-Runden</p>");
    $$(".l-seg button").forEach(function (b) { b.onclick = function () { if (tick) return; D.fokusMin = +b.getAttribute("data-m"); L.speichern(); L.geh("fokus"); }; });
    $("#los").onclick = function () {
      if (tick) { stopp(); $("#los").textContent = "▶ Weiter"; zeichne(); return; }
      $("#los").textContent = "⏸ Anhalten";
      tick = setInterval(function () {
        rest--; if (rest > 0) return zeichne();
        stopp(); L.klang("ende");
        if (!pause) { L.zaehle("fokus"); L.zaehle("fokus-" + KW.today()); L.xp(10); L.abzPruefen(); L.konfetti(); KW.toast("Fokus-Runde geschafft! +10 Punkte. Jetzt 5 Minuten Pause."); pause = true; gesamt = rest = 5 * 60; }
        else { KW.toast("Pause vorbei – bereit für die nächste Runde?"); pause = false; gesamt = rest = D.fokusMin * 60; }
        $("#los").textContent = "▶ Start"; zeichne();
      }, 1000);
      zeichne();
    };
    $("#reset").onclick = function () { stopp(); pause = false; gesamt = rest = D.fokusMin * 60; $("#los").textContent = "▶ Start"; zeichne(); };
    L.stopp(stopp); zeichne();
  });

  /* ---------- Profil ---------- */
  L.seite("profil", function () {
    var tage = [], max = D.ziel;
    for (var i = 6; i >= 0; i--) { var d = KW.addDays(KW.today(), -i), x = D.tage[d] || 0; max = Math.max(max, x); tage.push([d, x]); }
    var naechstes = L.level() * 100, stufenName = ["Mini-Kompi", "Kompi 2.0", "Turbo-Kompi", "Gold-Kompi"][L.stufe() - 1];
    var h = '<section class="l-hero">' + L.kompi("froh") + "<div><h2>Kompi · " + stufenName + "</h2><p>Level " + L.level() + " · " + D.xp + " Punkte</p><p style=\"font-size:.82rem;margin-top:6px;opacity:.85\">Noch " + (naechstes - D.xp) + " Punkte bis Level " + (L.level() + 1) + ". Ab Level 4, 8 und 15 bekommt Kompi neue Teile.</p></div></section>";
    h += '<h2 class="sec">Diese Woche</h2><div class="card" style="padding:8px 12px"><div class="l-woche">' + tage.map(function (t) { var wt = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][KW.parse(t[0]).getDay()]; return "<div><b style=\"color:var(--ink)\">" + (t[1] || "") + '</b><i class="' + (t[1] >= D.ziel ? "ziel" : "") + '" style="height:' + Math.round(80 * t[1] / max) + '%"></i>' + wt + "</div>"; }).join("") + "</div></div>";
    h += '<h2 class="sec">Abzeichen</h2><div class="l-abz">' + L.ABZ.map(function (a) { return '<div class="' + (D.abz[a[0]] ? "" : "zu") + '"><span>' + a[1] + "</span>" + esc(a[2]) + "</div>"; }).join("") + "</div>";
    h += '<h2 class="sec">Einstellungen</h2><div class="card" style="padding:14px"><p style="margin:0 0 8px"><b>Tagesziel</b></p><div class="l-seg" id="ziel">' + [[10, "Locker"], [30, "Normal"], [50, "Ehrgeizig"], [100, "Profi"]].map(function (z) { return '<button data-z="' + z[0] + '" aria-pressed="' + (D.ziel === z[0]) + '">' + z[1] + " · " + z[0] + "</button>"; }).join("") + '</div><p style="margin:14px 0 8px"><b>Töne</b></p><div class="l-seg" id="ton"><button data-t="1" aria-pressed="' + D.ton + '">🔊 An</button><button data-t="0" aria-pressed="' + !D.ton + '">🔇 Aus</button></div>' +
      '<p class="muted" style="font-size:.85rem;margin:14px 0 0">Kompi erinnert dich nur hier in der App – keine nervigen Nachrichten, kein schlechtes Gewissen. Deine Daten bleiben auf diesem Gerät.</p></div>';
    L.zeige(h);
    $$("#ziel button").forEach(function (b) { b.onclick = function () { D.ziel = +b.getAttribute("data-z"); L.speichern(); L.geh("profil"); }; });
    $$("#ton button").forEach(function (b) { b.onclick = function () { D.ton = b.getAttribute("data-t") === "1"; L.speichern(); L.geh("profil"); }; });
  });

  /* ---------- Los ---------- */
  L.los = function () {
    if (L.importieren) L.importieren();
    window.addEventListener("hashchange", route);
    route();
    KW.footer("lernen", function () { return D; }, function (d) { D = d; Object.keys(vorlage).forEach(function (k) { if (D[k] == null) D[k] = vorlage[k]; }); L.speichern(); route(); });
  };
})();
