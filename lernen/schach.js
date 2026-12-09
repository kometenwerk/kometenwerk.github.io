/* FIDELIA Lernen – Schach: gezeichnete Figuren, 3 Bretter, gegen Kompi, zu zweit, Rätsel, Figuren lernen */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$, S = window.SchachEngine;
  var NAME = { k: "König", q: "Dame", r: "Turm", b: "Läufer", n: "Springer", p: "Bauer" }, KURZ = { k: "K", q: "D", r: "T", b: "L", n: "S", p: "" };

  /* ---------- Figuren (selbst gezeichnet) ---------- */
  var FORM = {
    p: '<path d="M38 79 Q40 62 44 55 L56 55 Q60 62 62 79 Z"/><rect x="37" y="49" width="26" height="7" rx="3.5"/><circle cx="50" cy="37" r="12.5"/>',
    r: '<path d="M33 79 L37 44 L63 44 L67 79 Z"/><path d="M29 45 L29 20 L39 20 L39 28 L45 28 L45 20 L55 20 L55 28 L61 28 L61 20 L71 20 L71 45 Z"/><path class="glanz" d="M40 50 L39 72" fill="none"/>',
    b: '<path d="M36 79 Q40 62 44 57 L56 57 Q60 62 64 79 Z"/><rect x="36" y="50" width="28" height="7" rx="3.5"/><path d="M50 15 C63 25 66 38 59 51 L41 51 C34 38 37 25 50 15 Z"/><path class="schnitt" d="M56 27 L47 39" fill="none"/><circle cx="50" cy="12" r="4.5"/>',
    n: '<path d="M30 80 L35 62 L51 52 C45 52 38 56 30 58 C23 57 21 50 25 45 L43 29 C45 21 51 15 58 13 L60 6 L65 15 C76 21 80 36 78 52 C76 64 71 72 71 80 Z"/><circle class="auge" cx="53" cy="27" r="3.2"/><path class="glanz" d="M66 19 C73 31 73 48 69 66" fill="none"/>',
    q: '<path d="M33 79 L40 51 L60 51 L67 79 Z"/><path d="M27 28 L36 51 L64 51 L73 28 L61 41 L58 17 L50 37 L42 17 L39 41 Z"/><circle cx="27" cy="26" r="4.5"/><circle cx="42" cy="15" r="4.5"/><circle cx="58" cy="15" r="4.5"/><circle cx="73" cy="26" r="4.5"/><circle cx="50" cy="35" r="3.5"/>',
    k: '<path d="M33 79 L40 51 L60 51 L67 79 Z"/><path d="M35 51 C28 40 33 29 42 32 C44 25 56 25 58 32 C67 29 72 40 65 51 Z"/><rect x="47" y="6" width="6" height="22" rx="1.5"/><rect x="40" y="12" width="20" height="6" rx="1.5"/>'
  };
  var DEFS = '<defs><linearGradient id="gW" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd3e6"/></linearGradient><linearGradient id="gB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a4372"/><stop offset="1" stop-color="#141029"/></linearGradient></defs>';
  L.figurSVG = function (p) {
    var w = p === p.toUpperCase(), t = p.toLowerCase();
    return '<svg viewBox="0 0 100 100" aria-hidden="true">' + DEFS + '<g class="' + (w ? "fw" : "fb") + '">' + FORM[t] + '<rect x="22" y="78" width="56" height="11" rx="5"/></g></svg>';
  };

  /* ---------- Brett-Baustein ---------- */
  L.schachBrett = function (ziel, o) {
    var D = L.D(), stand = o.stand, seite = o.seite || "w", letzter = null, auswahl = -1, ziele = [], figuren = [], nextId = 1, sperre = false;
    ziel.innerHTML = '<div class="sb thema-' + (D.brett || "lila") + '"><div class="sb-felder"></div><div class="sb-figuren"></div><div class="sb-wahl" hidden></div></div>';
    var felder = $(".sb-felder", ziel), schicht = $(".sb-figuren", ziel), wahlBox = $(".sb-wahl", ziel);
    function pos(i) { var f = i & 7, r = i >> 3; if (seite === "b") { f = 7 - f; r = 7 - r; } return { x: f * 12.5, y: (7 - r) * 12.5 }; }
    function felderMalen() {
      var h = "";
      for (var vr = 0; vr < 8; vr++) for (var vf = 0; vf < 8; vf++) {
        var f = seite === "w" ? vf : 7 - vf, r = seite === "w" ? 7 - vr : vr, i = r * 8 + f, hell = (f + r) % 2 === 1;
        h += '<button type="button" class="sb-feld ' + (hell ? "h" : "d") + '" data-i="' + i + '" aria-label="' + S.feld(i) + '">' + (vf === 0 ? '<span class="sb-k r">' + (r + 1) + "</span>" : "") + (vr === 7 ? '<span class="sb-k f">' + "abcdefgh"[f] + "</span>" : "") + "</button>";
      }
      felder.innerHTML = h;
      $$(".sb-feld", felder).forEach(function (b) { b.onclick = function () { tippe(+b.getAttribute("data-i")); }; });
      markieren();
    }
    function figurenNeu() {
      figuren = []; for (var i = 0; i < 64; i++) if (stand.b[i]) figuren.push({ id: nextId++, p: stand.b[i], i: i });
      zeichneFiguren(true);
    }
    function zeichneFiguren(alles) {
      if (alles) schicht.innerHTML = "";
      var da = {}; $$(".sb-fig", schicht).forEach(function (e) { da[e.getAttribute("data-id")] = e; });
      figuren.forEach(function (f) {
        var e = da[f.id]; delete da[f.id];
        if (!e) { e = document.createElement("div"); e.className = "sb-fig"; e.setAttribute("data-id", f.id); schicht.appendChild(e); }
        if (e.getAttribute("data-p") !== f.p) { e.setAttribute("data-p", f.p); e.innerHTML = L.figurSVG(f.p); }
        var p = pos(f.i); e.style.left = p.x + "%"; e.style.top = p.y + "%";
      });
      Object.keys(da).forEach(function (k) { var e = da[k]; e.classList.add("weg"); setTimeout(function () { e.remove(); }, 250); });
    }
    function markieren() {
      $$(".sb-feld", felder).forEach(function (b) {
        var i = +b.getAttribute("data-i"); b.classList.toggle("letzter", !!letzter && (letzter.von === i || letzter.nach === i)); b.classList.toggle("sel", i === auswahl);
        var z = ziele.filter(function (m) { return m.nach === i; })[0]; b.classList.toggle("ziel", !!z && !stand.b[i] && !(z && z.ep)); b.classList.toggle("fang", !!z && (!!stand.b[i] || !!(z && z.ep)));
      });
      var k = S.imSchach(stand) ? S.koenig(stand, stand.zug) : -1;
      $$(".sb-feld", felder).forEach(function (b) { b.classList.toggle("schach", +b.getAttribute("data-i") === k); });
    }
    function tippe(i) {
      if (sperre || !o.darf || !o.darf(stand)) return;
      var p = stand.b[i];
      var m = ziele.filter(function (z) { return z.nach === i; });
      if (m.length) {
        if (m.length > 1) return umwandeln(m);
        return ausfuehren(m[0], true);
      }
      if (p && (p === p.toUpperCase() ? "w" : "b") === stand.zug) { auswahl = i; ziele = S.zuege(stand).filter(function (z) { return z.von === i; }); if (o.tick) o.tick(); }
      else { auswahl = -1; ziele = []; }
      markieren();
    }
    function umwandeln(liste) {
      wahlBox.hidden = false;
      wahlBox.innerHTML = '<div class="sb-wahl-in"><b>Umwandeln in …</b><div>' + liste.map(function (m, n) { return '<button type="button" data-n="' + n + '" aria-label="' + NAME[m.umw.toLowerCase()] + '">' + L.figurSVG(m.umw) + "</button>"; }).join("") + "</div></div>";
      $$("button", wahlBox).forEach(function (b) { b.onclick = function () { wahlBox.hidden = true; ausfuehren(liste[+b.getAttribute("data-n")], true); }; });
    }
    function bewege(m) {
      figuren = figuren.filter(function (f) { return !(f.i === m.nach || (m.ep && f.i === m.nach + (stand.zug === "w" ? -8 : 8))); });
      figuren.forEach(function (f) {
        if (f.i === m.von) { f.i = m.nach; if (m.umw) f.p = m.umw; }
        else if (m.rochade === "k" && f.i === m.nach + 1) f.i = m.nach - 1;
        else if (m.rochade === "q" && f.i === m.nach - 2) f.i = m.nach + 1;
      });
    }
    function ausfuehren(m, vomSpieler) {
      $$(".sb-feld.tipp", felder).forEach(function (b) { b.classList.remove("tipp"); });
      bewege(m); var vorher = stand; stand = S.ziehe(stand, m); letzter = m; auswahl = -1; ziele = [];
      zeichneFiguren(false); markieren();
      if (D.ton) { if (m.geschlagen) L.ton(180, .09, "square", .08); else L.ton(420, .05, "triangle", .12); }
      if (o.nachZug) o.nachZug(m, stand, vorher, vomSpieler);
    }
    felderMalen(); figurenNeu();
    return {
      stand: function () { return stand; },
      zug: function (m) { ausfuehren(m, false); },
      setze: function (s, lz) { stand = s; letzter = lz || null; auswahl = -1; ziele = []; figurenNeu(); markieren(); },
      seite: function (x) { seite = x; felderMalen(); zeichneFiguren(true); },
      sperre: function (x) { sperre = x; },
      markiere: function (felderListe, klasse) { $$(".sb-feld", felder).forEach(function (b) { b.classList.toggle(klasse, felderListe.indexOf(+b.getAttribute("data-i")) >= 0); }); },
      neuMalen: function () { felderMalen(); }
    };
  };
  L.zugText = function (m) {
    if (m.rochade) return m.rochade === "k" ? "0-0" : "0-0-0";
    return KURZ[m.figur.toLowerCase()] + S.feld(m.von) + (m.geschlagen ? "×" : "–") + S.feld(m.nach) + (m.umw ? KURZ[m.umw.toLowerCase()] : "");
  };

  /* ---------- Schach-Zentrale ---------- */
  L.SPIELE = L.SPIELE || {};
  L.SPIELE.schach = function () {
    var D = L.D(), g = D.schach || {}, gel = Object.keys(g.geloest || {}).length;
    var h = L.zurueck("fach/schach", "Schach") + '<section class="l-hero">' + L.kompi("froh", "schach") + "<div><h2>Schach</h2><p>" + (g.siege ? g.siege + " Siege gegen Kompi · " : "") + gel + " Rätsel gelöst</p></div></section>";
    h += '<div class="l-grid" style="margin-top:14px"><a class="l-tile" style="--c:#4f46e5" href="#schach/kompi"><span class="s">🤖</span><b>Gegen Kompi</b><small>5 Stufen – vom Anfänger bis Profi</small></a><a class="l-tile" style="--c:#f59e0b" href="#schach/raetsel"><span class="s">🧩</span><b>Rätsel</b><small>' + (RAETSEL.length) + " Aufgaben: Matt in 1 und Matt in 2</small></a>" +
      '<a class="l-tile" style="--c:#16a34a" href="#schach/zuzweit"><span class="s">👥</span><b>Zu zweit</b><small>An einem Gerät gegeneinander</small></a><a class="l-tile" style="--c:#e11d48" href="#freunde"><span class="s">🌐</span><b>Online mit Freund</b><small>Mit Code verbinden</small></a><a class="l-tile" style="--c:#78350f" href="#spiel/figuren"><span class="s">♞</span><b>Figuren lernen</b><small>Wohin darf welche Figur?</small></a><a class="l-tile" style="--c:#0369a1" href="#thema/schach/regeln"><span class="s">📖</span><b>Regeln</b><small>Erklärt von Kompi</small></a></div>';
    h += '<h2 class="sec">Brett-Design</h2><div class="l-seg" id="brettWahl">' + [["lila", "🌌 Weltraum-Lila"], ["holz", "🪵 Holz"], ["gruen", "🌿 Turnier-Grün"]].map(function (t) { return '<button data-t="' + t[0] + '" aria-pressed="' + ((D.brett || "lila") === t[0]) + '">' + t[1] + "</button>"; }).join("") + '</div><div id="vorschau" style="max-width:260px;margin:12px auto 0"></div>';
    L.zeige(h);
    var v = L.schachBrett($("#vorschau"), { stand: S.ausFEN(S.START) });
    $$("#brettWahl button").forEach(function (b) { b.onclick = function () { D.brett = b.getAttribute("data-t"); L.speichern(); $$("#brettWahl button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); $("#vorschau .sb").className = "sb thema-" + D.brett; }; });
  };
  L.seite("schach", function (modus) { if (modus === "kompi") return gegenKompi(); if (modus === "raetsel") return raetselListe(); if (modus === "zuzweit") return zuZweit(); L.SPIELE.schach(); });

  /* ---------- Gegen Kompi ---------- */
  var STUFEN = ["Anfänger", "Leicht", "Mittel", "Stark", "Profi"];
  function gegenKompi() {
    var D = L.D(); D.schach = D.schach || {};
    var st = D.schach.stufe || 2, fa = D.schach.farbe || "w";
    L.zeige(L.zurueck("spiel/schach", "Schach") + '<div class="l-titel"><span class="s">🤖</span><h2>Gegen Kompi</h2></div><p><b>Wie stark soll Kompi sein?</b></p><div class="l-seg" id="stufe">' + STUFEN.map(function (n, i) { return '<button data-s="' + (i + 1) + '" aria-pressed="' + (st === i + 1) + '">' + (i + 1) + " · " + n + "</button>"; }).join("") + '</div><p style="margin-top:16px"><b>Deine Farbe</b></p><div class="l-seg" id="farbe"><button data-f="w" aria-pressed="' + (fa === "w") + '">⚪ Weiß</button><button data-f="b" aria-pressed="' + (fa === "b") + '">⚫ Schwarz</button><button data-f="z" aria-pressed="false">🎲 Zufall</button></div><button class="l-gross" id="los" style="margin-top:20px">Spiel starten</button>' + (D.schach.partie ? '<p style="text-align:center"><button class="btn" id="weiter" style="margin-top:12px">↩ Letzte Partie weiterspielen</button></p>' : ""));
    $$("#stufe button").forEach(function (b) { b.onclick = function () { st = +b.getAttribute("data-s"); $$("#stufe button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    $$("#farbe button").forEach(function (b) { b.onclick = function () { fa = b.getAttribute("data-f"); $$("#farbe button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    $("#los").onclick = function () { var f = fa === "z" ? (Math.random() < .5 ? "w" : "b") : fa; D.schach.stufe = st; D.schach.farbe = fa; L.speichern(); partie({ stufe: st, farbe: f, fens: [S.START], zuege: [] }); };
    if ($("#weiter")) $("#weiter").onclick = function () { partie(D.schach.partie); };
  }
  function partie(P) {
    var D = L.D(), ende = false, denkt = null;
    function sichern() { D.schach.partie = ende ? null : P; L.speichern(); }
    L.zeige('<div class="l-runde"><div class="l-spiel-top"><a href="#schach/kompi" class="l-back" style="margin:0">‹ Zurück</a><span>🤖 Kompi · ' + STUFEN[P.stufe - 1] + '</span><span id="amZug"></span></div><div class="sb-spieler">' + L.kompi("", "schach") + '<div class="l-blase" id="kompiSagt">Viel Glück! Ich bin bereit.</div></div><div id="brett"></div><div class="sb-zuege" id="liste"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="zurueck">↶ Zug zurück</button><button class="btn" id="tipp">💡 Tipp</button><button class="btn" id="drehen">🔄 Drehen</button><button class="btn danger" id="aufgeben">🏳 Aufgeben</button></div></div>');
    var brett = L.schachBrett($("#brett"), { stand: S.ausFEN(P.fens[P.fens.length - 1]), seite: P.farbe, darf: function (s) { return !ende && s.zug === P.farbe; }, nachZug: function (m, s) { P.zuege.push(L.zugText(m)); P.fens.push(S.zuFEN(s)); sichern(); liste(); if (!pruefeEnde(s)) if (s.zug !== P.farbe) kompiZieht(); } });
    function sag(t, st) { $("#kompiSagt").innerHTML = t; var k = $(".sb-spieler .kompi"); if (k && st) k.outerHTML = L.kompi(st, "schach", st === "froh" ? "jubel" : st === "traurig" ? "traurig" : ""); }
    function liste() { var h = ""; for (var i = 0; i < P.zuege.length; i += 2) h += "<span><b>" + (i / 2 + 1) + ".</b> " + esc(P.zuege[i]) + (P.zuege[i + 1] ? " " + esc(P.zuege[i + 1]) : "") + "</span>"; $("#liste").innerHTML = h; $("#liste").scrollLeft = 1e6; var s = brett.stand(); $("#amZug").textContent = s.zug === P.farbe ? "Du bist dran" : "Kompi denkt …"; }
    function pruefeEnde(s) {
      var st = S.status(s);
      if (st === "schach") { sag(s.zug === P.farbe ? "Schach! Pass auf deinen König auf. 😏" : "Ui, Schach! Gut gemacht."); return false; }
      if (st === "matt") {
        ende = true; sichern(); var sieg = s.zug !== P.farbe;
        if (sieg) { D.schach.siege = (D.schach.siege || 0) + 1; L.zaehle("schach"); L.xp(10 + P.stufe * 5); L.konfetti(); L.klang("ende"); sag("<b>Schachmatt!</b> Du hast gewonnen! 🏆 Revanche?", "traurig"); }
        else { sag("<b>Schachmatt!</b> Diesmal habe ich gewonnen. Probier es nochmal – du wirst besser!", "froh"); L.xp(3); }
        L.abzPruefen(); nochmalKnopf(); return true;
      }
      if (st === "patt" || st === "remis") { ende = true; sichern(); L.xp(5); sag(st === "patt" ? "<b>Patt!</b> Unentschieden – keiner hat gewonnen." : "<b>Remis!</b> Unentschieden."); nochmalKnopf(); return true; }
      return false;
    }
    function nochmalKnopf() { $("#aufgeben").outerHTML = '<button class="btn primary" id="neu">Neues Spiel</button>'; $("#neu").onclick = gegenKompi; }
    function kompiZieht() {
      brett.sperre(true); $("#amZug").textContent = "Kompi denkt …";
      denkt = setTimeout(function () {
        var s = brett.stand(), m = S.besterZug(s, P.stufe); brett.sperre(false);
        if (m && !ende) brett.zug(m);
      }, 350 + Math.random() * 400);
    }
    L.stopp(function () { clearTimeout(denkt); });
    $("#zurueck").onclick = function () { if (ende || P.fens.length < 2) return; clearTimeout(denkt); brett.sperre(false); var n = brett.stand().zug === P.farbe ? 2 : 1; if (P.fens.length - n < 1) n = P.fens.length - 1; P.fens.splice(-n); P.zuege.splice(-n); sichern(); brett.setze(S.ausFEN(P.fens[P.fens.length - 1])); liste(); sag("Okay, wir nehmen den Zug zurück. 😉"); if (brett.stand().zug !== P.farbe) kompiZieht(); };
    $("#tipp").onclick = function () { var s = brett.stand(); if (ende || s.zug !== P.farbe) return; var m = S.besterZug(s, 4); if (m) { brett.markiere([m.von, m.nach], "tipp"); sag("Schau mal auf <b>" + S.feld(m.von) + "</b> nach <b>" + S.feld(m.nach) + "</b>. 💡"); } };
    var ansicht = P.farbe; $("#drehen").onclick = function () { ansicht = ansicht === "w" ? "b" : "w"; brett.seite(ansicht); };
    $("#aufgeben").onclick = function () { if (!confirm("Wirklich aufgeben?")) return; ende = true; sichern(); sag("Gut gespielt! Beim nächsten Mal klappt es. 💪", "froh"); nochmalKnopf(); };
    liste(); pruefeEnde(brett.stand());
    if (brett.stand().zug !== P.farbe && !ende) kompiZieht();
  }

  /* ---------- Zu zweit am Gerät ---------- */
  function zuZweit() {
    var dreh = true, s0 = S.ausFEN(S.START), zuege = [];
    L.zeige('<div class="l-runde"><div class="l-spiel-top"><a href="#spiel/schach" class="l-back" style="margin:0">‹ Schach</a><span>👥 Zu zweit</span><span id="amZug">⚪ Weiß</span></div><div id="brett"></div><div class="sb-zuege" id="liste"></div><div class="row" style="justify-content:center;margin-top:10px"><label class="chip" style="padding:8px 12px"><input type="checkbox" id="auto" checked> Brett automatisch drehen</label><button class="btn" id="neu">Neues Spiel</button></div><p class="l-hinweis" id="info" hidden></p></div>');
    var brett = L.schachBrett($("#brett"), { stand: s0, darf: function () { return true; }, nachZug: function (m, s) {
      zuege.push(L.zugText(m)); var h = ""; for (var i = 0; i < zuege.length; i += 2) h += "<span><b>" + (i / 2 + 1) + ".</b> " + esc(zuege[i]) + (zuege[i + 1] ? " " + esc(zuege[i + 1]) : "") + "</span>"; $("#liste").innerHTML = h; $("#liste").scrollLeft = 1e6;
      var st = S.status(s), wer = s.zug === "w" ? "⚪ Weiß" : "⚫ Schwarz";
      $("#amZug").textContent = wer + (st === "schach" ? " – Schach!" : "");
      if (st === "matt" || st === "patt" || st === "remis") { $("#info").hidden = false; $("#info").innerHTML = st === "matt" ? "🏆 <b>Schachmatt!</b> " + (s.zug === "w" ? "Schwarz" : "Weiß") + " gewinnt." : "🤝 <b>Unentschieden</b> (" + (st === "patt" ? "Patt" : "Remis") + ")."; L.konfetti(); L.zaehle("spiele"); L.abzPruefen(); }
      else if ($("#auto").checked) setTimeout(function () { brett.seite(s.zug); }, 450);
    } });
    $("#neu").onclick = zuZweit;
  }

  /* ---------- Rätsel ---------- */
  var HAND = [
    ["Grundreihen-Matt", "6k1/5ppp/8/8/8/8/8/R5K1 w", "Die eigenen Bauern sperren den König ein."],
    ["Turm auf die 8. Reihe", "1k6/ppp5/8/8/8/8/8/K3R3 w", "Der König kommt nicht an seinen Bauern vorbei."],
    ["Dame und König", "7k/8/6K1/8/8/8/8/1Q6 w", "Dein König bewacht g7 und h7."],
    ["Turm am Rand", "k7/8/1K6/8/8/8/8/7R w", "Der König steht am Rand und hat keine Fluchtfelder."],
    ["Narrenmatt", "rnbqkbnr/ppppp2p/5p2/6p1/4P3/8/PPPP1PPP/RNBQKBNR w", "Schwarz hat die Diagonale zum König geöffnet."],
    ["Schäfermatt", "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w", "Der Bauer auf f7 ist nur vom König geschützt."],
    ["Ersticktes Matt", "6rk/6pp/8/6N1/8/8/8/6K1 w", "Der König ist von seinen eigenen Figuren umzingelt."],
    ["Turm von hinten", "k7/pp6/8/8/8/8/8/3R2K1 w", "Die Bauern versperren den Fluchtweg."],
    ["Dame und Läufer", "6k1/5p1p/8/8/8/2Q5/1B6/7K w", "Die lange Diagonale ist offen."],
    ["Dame bringt Matt", "3k4/8/3K4/8/8/8/8/7Q w", "Die Dame kann die ganze 8. Reihe kontrollieren."],
    ["Dame mit König", "6k1/8/5QK1/8/8/8/8/8 w", "Dein König schützt die Dame."],
    ["Schwarz schlägt zu", "r1b1k2r/pppp1ppp/2n2n2/2b1p3/2B1P2q/2N2N2/PPPP1PPP/R1BQK2R b", "Der Läufer auf c5 hilft der Dame."]
  ];
  var M1G = ["6k1/R4ppp/8/R7/8/8/1K6/8 w", "6k1/5ppp/2p1B3/3Q4/8/5r2/8/K7 w", "5k2/4ppp1/1K5R/7Q/2r5/8/8/8 w", "5k2/4p1p1/5pB1/8/8/4R3/3K4/1Q6 w", "1k6/Rpp5/p1Q4K/8/8/2R5/5b2/8 w", "4b2k/6pp/1p6/8/8/8/4R3/3K4 w", "1k5n/5R2/p7/8/8/8/2K3NR/8 w", "2kr4/1pp5/8/3N4/8/3K4/5b2/2QR4 w", "5k2/Q5p1/8/3p4/1R6/K7/4p3/4R3 w", "6k1/6pp/5Q2/1N6/4n3/8/8/3QK3 w", "Q2K1k2/5pp1/4p3/8/6P1/8/4P3/8 w", "k1b4B/1pK5/1Q3b2/8/8/8/8/8 w", "2k5/1ppp4/2Q5/8/8/8/R7/K3B3 w", "2k5/1pp5/8/3R3R/8/2B5/3K4/8 w", "5k2/2K1ppp1/8/8/8/8/NQ6/1Q6 w", "6k1/5ppp/8/8/7Q/6K1/8/8 w", "k1K1B3/8/p2R4/8/3P4/8/8/8 w", "6k1/3R1ppp/8/8/8/8/8/6K1 w", "2k5/1ppp2R1/8/8/6Q1/8/8/7K w", "n4k2/4pppR/8/8/8/4p3/3N4/K7 w", "1b2K2k/N5pp/8/3r1R2/8/8/8/8 w", "2k5/1pp5/8/8/5B2/6K1/3P4/2Q5 w", "3K3k/8/Q7/3p4/7P/6Q1/8/8 w", "1k6/ppp5/8/8/8/6r1/1K6/3Q4 w", "6k1/5p2/1r2B3/4p3/8/4K2R/5Q2/8 w", "1k4K1/ppR5/8/4p3/1R6/7P/8/2Q5 w", "k7/pp5R/6R1/8/8/b5K1/8/Q1Q5 w", "7k/6pp/1R6/2N5/8/2K5/8/8 w", "k7/pp6/1p6/3RK3/8/p7/6N1/3R4 w", "k5n1/p2p4/3N4/8/2NK4/6Q1/8/8 w"];
  var M2G = ["6k1/1p5p/5p2/7K/4p3/8/n2R4/2R5 w", "1k6/pp6/3P4/8/6r1/KQ6/1N2n3/6Q1 w", "2N4k/4K1p1/6R1/8/8/8/8/1R6 w", "7k/R7/5Kbp/8/8/8/6R1/8 w", "5B1k/6p1/7p/8/1K1R3Q/8/7B/8 w", "3K4/k3B3/8/8/8/N5B1/8/3Q4 w", "1k6/R4R2/ppp5/2R5/3K4/8/8/8 w", "6k1/1Pp5/5p1p/8/2Kp1Qp1/6R1/8/8 w", "Bk1n4/1p6/1B2R3/8/8/4p3/1B6/7K w", "1k6/p1pQ4/8/8/r1R5/2p2p2/8/6K1 w", "2k5/1ppp2B1/p7/p6R/8/2B1rB2/8/K7 w", "4K2k/7p/8/7P/8/8/8/5R1B w", "1r4k1/8/8/7N/3R4/1p6/8/1K2Q3 w", "6k1/6p1/1R6/2Q4K/8/7N/8/8 w", "5k2/R3p1p1/5p2/5K2/8/3R4/7p/8 w", "6k1/5p1p/5p1R/8/4B3/8/2Q1K3/8 w", "1k6/1pp5/8/2P3R1/8/5r2/R7/3K4 w", "6k1/5p2/8/2K3B1/2P3R1/8/r7/1B6 w", "6k1/1B5p/4R2K/8/8/8/8/7N w", "3bN2k/6pB/7p/5Q2/3K4/5P2/8/8 w"];
  var RAETSEL = HAND.map(function (r, i) { return { id: "h" + i, titel: r[0], fen: r[1], tipp: r[2], n: 1 }; })
    .concat(M1G.map(function (f, i) { return { id: "a" + i, titel: "Matt in 1 · Nr. " + (i + 1), fen: f, tipp: "Such nach Schach-Zügen, die dem König kein Fluchtfeld lassen.", n: 1 }; }))
    .concat(M2G.map(function (f, i) { return { id: "b" + i, titel: "Matt in 2 · Nr. " + (i + 1), fen: f, tipp: "Der erste Zug muss nicht Schach sein – oft ist es ein stiller Zug, der alle Fluchtwege abschneidet.", n: 2 }; }));
  function raetselListe() {
    var D = L.D(); D.schach = D.schach || {}; var gel = D.schach.geloest || {};
    var h = L.zurueck("spiel/schach", "Schach") + '<div class="l-titel"><span class="s">🧩</span><div><h2>Schach-Rätsel</h2><small class="muted">' + Object.keys(gel).length + " von " + RAETSEL.length + " gelöst</small></div></div>";
    [["Klassiker", "h"], ["Matt in 1", "a"], ["Matt in 2 – für Profis", "b"]].forEach(function (g) {
      h += '<h2 class="sec">' + g[0] + '</h2><div class="sb-raster">' + RAETSEL.filter(function (r) { return r.id[0] === g[1]; }).map(function (r) { var i = RAETSEL.indexOf(r); return '<button class="sb-r ' + (gel[r.id] ? "ok" : "") + '" data-i="' + i + '" aria-label="' + esc(r.titel) + (gel[r.id] ? " (gelöst)" : "") + '">' + (gel[r.id] ? "✔" : r.id[0] === "h" ? (+r.id.slice(1) + 1) : r.id.slice(1) * 1 + 1) + "</button>"; }).join("") + "</div>";
    });
    L.zeige(h);
    $$(".sb-r").forEach(function (b) { b.onclick = function () { raetsel(+b.getAttribute("data-i")); }; });
  }
  function raetsel(i) {
    var D = L.D(), r = RAETSEL[i], start = S.ausFEN(r.fen), fehler = 0, rest = r.n, fertig = false;
    D.schach.geloest = D.schach.geloest || {};
    L.zeige('<div class="l-runde"><div class="l-spiel-top"><a href="#schach/raetsel" class="l-back" style="margin:0">‹ Alle Rätsel</a><span>' + esc(r.titel) + '</span><span>' + (i + 1) + "/" + RAETSEL.length + '</span></div><div class="sb-spieler">' + L.kompi("", "schach") + '<div class="l-blase" id="kompiSagt">' + (start.zug === "w" ? "Weiß" : "Schwarz") + " ist am Zug. Setze <b>Matt in " + r.n + "</b>!" + (r.n === 2 ? " Ich verteidige mich natürlich. 😏" : "") + '</div></div><div id="brett"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn" id="tipp">💡 Tipp</button><button class="btn" id="nochmal">↺ Neu starten</button><button class="btn primary" id="naechstes">Nächstes ›</button></div></div>');
    var spieler = start.zug;
    var brett = L.schachBrett($("#brett"), { stand: start, seite: spieler, darf: function (s) { return !fertig && s.zug === spieler; }, nachZug: function (m, s, vorher) {
      if (s.zug === spieler) return;
      var gut = rest === 1 ? S.status(s) === "matt" : S.erzwingtMatt(s, rest - 1);
      if (!gut) { fehler++; L.klang("no"); sag(fehler >= 2 ? "💡 " + esc(r.tipp) : "Das klappt nicht ganz – versuch es nochmal!", "traurig"); setTimeout(function () { brett.setze(vorher); }, 650); return; }
      rest--;
      if (rest === 0) {
        fertig = true; L.klang("ende"); L.konfetti(); var neu = !D.schach.geloest[r.id]; D.schach.geloest[r.id] = 1; L.zaehle("schach"); L.xp(neu ? (r.n === 2 ? 15 : 8) - (fehler ? 3 : 0) : 2); L.abzPruefen();
        sag("<b>Schachmatt!</b> ♚ " + (fehler ? "Geschafft!" : "Beim ersten Versuch – stark!"), "froh"); return;
      }
      sag("Guter Zug! Jetzt verteidige ich mich …");
      brett.sperre(true);
      setTimeout(function () { var v = L.zufall(S.zuege(s)); brett.sperre(false); brett.zug(v); sag("Und jetzt? Setz mich Matt!"); }, 700);
    } });
    function sag(t, st) { $("#kompiSagt").innerHTML = t; var k = $(".sb-spieler .kompi"); if (k && st) k.outerHTML = L.kompi(st, "schach", st === "froh" ? "jubel" : "traurig"); }
    $("#tipp").onclick = function () { var m = S.mattIn(brett.stand(), rest); sag("💡 " + esc(r.tipp) + (fehler >= 1 && m ? " Die Figur auf <b>" + S.feld(m.von) + "</b> spielt die Hauptrolle." : "")); fehler++; };
    $("#nochmal").onclick = function () { raetsel(i); };
    $("#naechstes").onclick = function () { var gel = D.schach.geloest, n = (i + 1) % RAETSEL.length; for (var k = 0; k < RAETSEL.length; k++) { var j = (i + 1 + k) % RAETSEL.length; if (!gel[RAETSEL[j].id]) { n = j; break; } } raetsel(n); };
  }

  /* ---------- Figuren lernen ---------- */
  L.SPIELE.figuren = function () {
    var typ = L.zufall(["n", "b", "r", "q", "k", "n", "p"]), f = L.ganz(typ === "p" ? 0 : 1, typ === "p" ? 7 : 6), r = typ === "p" ? L.zufall([1, 1, 2, 3]) : L.ganz(1, 6), q = r * 8 + f;
    var leer = S.ausFEN("8/8/8/8/8/8/8/8 w"); leer.b[q] = typ.toUpperCase();
    var richtig = [], gewaehlt = {};
    S.zuege(Object.assign({}, leer, { b: leer.b.slice() })).forEach(function (m) { if (m.von === q && richtig.indexOf(m.nach) < 0) richtig.push(m.nach); });
    L.zeige(L.zurueck("spiel/schach", "Schach") + '<div class="l-titel"><span class="s">♞</span><h2>Figuren lernen</h2></div><div class="sb-spieler">' + L.kompi("", "schach") + '<div class="l-blase">Wohin darf der weiße <b>' + NAME[typ] + "</b> auf " + S.feld(q) + " ziehen? Tippe <b>alle</b> Felder an.</div></div><div id=\"brett\"></div><button class=\"l-gross\" id=\"pruefen\" style=\"margin-top:12px\">Prüfen</button>");
    var brett = L.schachBrett($("#brett"), { stand: leer });
    $$("#brett .sb-feld").forEach(function (b) { b.onclick = function () { var x = +b.getAttribute("data-i"); if (x === q) return; gewaehlt[x] = !gewaehlt[x]; brett.markiere(Object.keys(gewaehlt).filter(function (k) { return gewaehlt[k]; }).map(Number), "ziel"); }; });
    $("#pruefen").onclick = function () {
      var gew = Object.keys(gewaehlt).filter(function (k) { return gewaehlt[k]; }).map(Number), ok = gew.filter(function (x) { return richtig.indexOf(x) >= 0; }), falsch = gew.filter(function (x) { return richtig.indexOf(x) < 0; }), fehlt = richtig.filter(function (x) { return gew.indexOf(x) < 0; });
      brett.markiere([], "ziel"); brett.markiere(ok, "gut"); brett.markiere(falsch, "schlecht"); brett.markiere(fehlt, "fehlt");
      $$("#brett .sb-feld").forEach(function (b) { b.onclick = null; });
      var n = falsch.length + fehlt.length; L.klang(n ? "no" : "ok"); if (!n) L.xp(5);
      $("#pruefen").outerHTML = '<div class="l-weiter ' + (n ? "no" : "ok") + '"><div class="msg">' + (n ? "✘ " + n + " Felder stimmen nicht. Grün = richtig, Rot = falsch, Orange = vergessen." : "✔ Perfekt! Alle " + richtig.length + " Felder richtig.") + "</div>" + (typ === "p" ? '<div class="det">Der Bauer zieht nur geradeaus – vom Startfeld darf er 2 Felder. Schlagen tut er schräg.</div>' : typ === "n" ? '<div class="det">Der Springer zieht immer im „L“: 2 Felder geradeaus, 1 zur Seite.</div>' : "") + '<button class="l-gross" id="weiterF">Nächste Figur</button></div>';
      $("#weiterF").onclick = L.SPIELE.figuren;
    };
  };
})();
