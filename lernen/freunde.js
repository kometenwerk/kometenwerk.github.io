/* FIDELIA Lernen – Freund-Modus
   Am selben Gerät: Schach zu zweit, Wissens-Duell.
   Online: Raum mit 6-stelligem Code, 2 Spieler, kein Chat, keine öffentliche Liste.
   Daten liegen unter lduell/<code> in der Firebase-Datenbank (Projekt krawallzoo). Mit ?netztest=1 läuft alles im Browser (zum Testen). */
(function () {
  "use strict";
  var esc = L.esc, $ = L.$, $$ = L.$$, S = window.SchachEngine;
  var CFG = { apiKey: "AIzaSyBaCkktmwGDgr6v_8p85aa2Fl6NsjODFMQ", authDomain: "krawallzoo.firebaseapp.com", databaseURL: "https://krawallzoo-default-rtdb.europe-west1.firebasedatabase.app", projectId: "krawallzoo" };
  var ZEICHEN = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", EMOJIS = ["🦊", "🐼", "🐸", "🦁", "🐙", "🦄", "🐧", "🐢", "🚀", "⭐"];

  /* ---------- Verbindung ---------- */
  function skript(src) { return new Promise(function (ok, nein) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { nein(new Error("laden")); }; document.head.appendChild(s); }); }
  var FB = {
    db: null, uid: null,
    start: function () {
      if (this.db) return Promise.resolve();
      var self = this, B = "https://cdn.jsdelivr.net/npm/firebase@10.12.2/";
      return skript(B + "firebase-app-compat.js").then(function () { return skript(B + "firebase-auth-compat.js"); }).then(function () { return skript(B + "firebase-database-compat.js"); }).then(function () {
        var app = firebase.apps.filter(function (a) { return a.name === "lernen"; })[0] || firebase.initializeApp(CFG, "lernen");
        self.db = app.database(); return app.auth().signInAnonymously();
      }).then(function (a) { self.uid = a.user.uid; });
    },
    r: function (p) { return this.db.ref("lduell/" + p); },
    set: function (p, v) { return this.r(p).set(v); },
    update: function (p, v) { return this.r(p).update(v); },
    get: function (p) { return this.r(p).get().then(function (s) { return s.val(); }); },
    on: function (p, f) { var r = this.r(p), h = function (s) { f(s.val()); }; r.on("value", h); return function () { r.off("value", h); }; },
    weg: function (p) { return this.r(p).remove(); },
    beimTrennen: function (p) { this.r(p).onDisconnect().remove(); }
  };
  var TEST = {
    baum: {}, kanal: null, uid: null, hoerer: [],
    start: function () {
      if (this.kanal) return Promise.resolve(); var self = this;
      this.uid = "t" + Math.random().toString(36).slice(2, 8); this.kanal = new BroadcastChannel("lernen-netztest");
      this.kanal.onmessage = function (e) { var m = e.data; if (m.art === "frag") self.kanal.postMessage({ art: "alles", baum: self.baum }); if (m.art === "alles") { self.baum = Object.assign({}, m.baum, self.baum); self.melde(); } if (m.art === "set") self.lokal(m.p, m.v); };
      this.kanal.postMessage({ art: "frag" }); return new Promise(function (r) { setTimeout(r, 150); });
    },
    teile: function (p) { return p.split("/").filter(Boolean); },
    lies: function (p) { var o = this.baum; this.teile(p).forEach(function (t) { o = o == null ? null : o[t]; }); return o === undefined ? null : o; },
    lokal: function (p, v) { var t = this.teile(p), o = this.baum; for (var i = 0; i < t.length - 1; i++) { if (typeof o[t[i]] !== "object" || !o[t[i]]) o[t[i]] = {}; o = o[t[i]]; } if (v === null) delete o[t[t.length - 1]]; else o[t[t.length - 1]] = JSON.parse(JSON.stringify(v)); this.melde(); },
    melde: function () { var self = this; this.hoerer.slice().forEach(function (h) { h.f(JSON.parse(JSON.stringify(self.lies(h.p)))); }); },
    schreib: function (p, v) { this.lokal(p, v); this.kanal.postMessage({ art: "set", p: p, v: v }); },
    set: function (p, v) { this.schreib(p, v); return Promise.resolve(); },
    update: function (p, v) { var self = this; Object.keys(v).forEach(function (k) { self.schreib(p + "/" + k, v[k]); }); return Promise.resolve(); },
    get: function (p) { return Promise.resolve(this.lies(p)); },
    on: function (p, f) { var h = { p: p, f: f }, self = this; this.hoerer.push(h); setTimeout(function () { f(self.lies(p)); }, 0); return function () { self.hoerer.splice(self.hoerer.indexOf(h), 1); }; },
    weg: function (p) { this.schreib(p, null); return Promise.resolve(); },
    beimTrennen: function () {}
  };
  var NETZ = /[?&]netztest=1/.test(location.search) ? TEST : FB;

  function ich() { var D = L.D(); if (!D.freund) D.freund = { name: "", em: L.zufall(EMOJIS) }; return D.freund; }
  function code() { var c = ""; var z = crypto.getRandomValues(new Uint8Array(6)); for (var i = 0; i < 6; i++) c += ZEICHEN[z[i] % ZEICHEN.length]; return c; }

  /* ---------- Fragen für das Wissens-Duell ---------- */
  L.duellFragen = function (n) {
    var pool = [];
    Object.keys(L.FAECHER).forEach(function (id) { var f = L.FAECHER[id]; (f.themen || []).forEach(function (t) { t[3].forEach(function (q) { pool.push({ f: f.sym + " " + q[0], r: q[1], falsch: q[2] }); }); }); });
    Object.keys(L.SPRACHEN).forEach(function (c) { var s = L.SPRACHEN[c]; s.e.forEach(function (u, ui) { for (var i = 0; i < 6; i++) { var andere = s.e.map(function (x) { return x[(i + 1) % 6]; }).concat(u.slice(0, 6)); pool.push({ f: s.flagge + " Was heißt „" + L.EINHEIT_DE(ui, i) + "“ auf " + s.name + "?", r: u[i], falsch: andere }); } }); });
    return L.mischen(pool).slice(0, n).map(function (q) { var o = L.optionen(q.r, q.falsch, 4); return { f: q.f, o: o.optionen, r: o.richtig }; });
  };

  /* ---------- Übersicht ---------- */
  L.seite("freunde", function (beitretenCode) {
    var me = ich();
    if (beitretenCode) return beitreten(beitretenCode.toUpperCase());
    var h = L.zurueck("spiele", "Spiele") + '<section class="l-hero">' + L.kompi("jubel") + '<div><h2>Freund-Modus</h2><p>Zusammen lernen macht mehr Spaß! Spielt am selben Gerät oder online mit einem Code.</p></div></section>';
    h += '<h2 class="sec">Du</h2><div class="card" style="padding:14px"><div class="row" style="align-items:flex-end"><label class="field" style="flex:1"><span>Dein Spitzname (nur für deinen Freund sichtbar)</span><input class="inp" id="name" maxlength="16" placeholder="z. B. Kometenkind" value="' + esc(me.name) + '"></label></div><div class="l-seg" id="emo" aria-label="Dein Symbol">' + EMOJIS.map(function (e) { return '<button data-e="' + e + '" aria-pressed="' + (me.em === e) + '">' + e + "</button>"; }).join("") + '</div><p class="muted" style="font-size:.8rem;margin:10px 0 0">Tipp: Nimm einen Spitznamen, nicht deinen echten vollen Namen.</p></div>';
    h += '<h2 class="sec">Am selben Gerät</h2><div class="l-grid"><a class="l-tile" style="--c:#16a34a" href="#schach/zuzweit"><span class="s">♟️</span><b>Schach zu zweit</b><small>Abwechselnd am Brett</small></a><a class="l-tile" style="--c:#f59e0b" href="#duell"><span class="s">⚔️</span><b>Wissens-Duell</b><small>Wer weiß mehr? 10 Fragen</small></a><a class="l-tile" style="--c:#7c3aed" href="../buzzer/"><span class="s">🔔</span><b>Buzzer-Show</b><small>Mit der ganzen Klasse ↗</small></a></div>';
    h += '<h2 class="sec">Online mit Code</h2><div class="l-grid"><button class="l-tile" style="--c:#4f46e5" data-neu="schach"><span class="s">♟️</span><b>Schach online</b><small>Raum erstellen</small></button><button class="l-tile" style="--c:#e11d48" data-neu="quiz"><span class="s">🧠</span><b>Wissens-Duell online</b><small>Raum erstellen</small></button></div>';
    h += '<div class="card" style="padding:14px;margin-top:10px"><b>Code von deinem Freund?</b><div class="row" style="margin-top:8px"><input class="inp" id="code" maxlength="6" placeholder="z. B. K7QF2M" style="flex:1;text-transform:uppercase;letter-spacing:.2em;font-weight:700" autocomplete="off" autocapitalize="characters"><button class="btn primary" id="rein">Beitreten</button></div></div>';
    h += '<div class="l-hinweis">🔒 Sicher: Nur wer euren Code kennt, kommt in den Raum. Es gibt keinen Chat, keine öffentliche Liste und keine Werbung. Der Raum wird gelöscht, wenn das Spiel vorbei ist.</div>';
    L.zeige(h);
    $("#name").oninput = function () { me.name = $("#name").value.trim().slice(0, 16); L.speichern(); };
    $$("#emo button").forEach(function (b) { b.onclick = function () { me.em = b.getAttribute("data-e"); L.speichern(); $$("#emo button").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); }; });
    $$("[data-neu]").forEach(function (b) { b.onclick = function () { erstellen(b.getAttribute("data-neu")); }; });
    $("#rein").onclick = function () { var c = $("#code").value.trim().toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.length !== 6) return KW.toast("Der Code hat 6 Zeichen."); beitreten(c); };
    $("#code").onkeydown = function (e) { if (e.key === "Enter") $("#rein").click(); };
  });
  function nameOk() { var me = ich(); if (!me.name) { KW.toast("Gib dir zuerst einen Spitznamen. 🙂"); var n = $("#name"); if (n) n.focus(); return false; } return true; }
  function verbinden() { return NETZ.start().catch(function () { throw new Error("netz"); }); }
  function fehler(e) { L.zeige(L.zurueck("freunde", "Freund-Modus") + '<div class="l-ende">' + L.kompi("traurig") + '<h2>Verbindung klappt gerade nicht</h2><p class="muted">' + (e && /PERMISSION|permission/i.test(String(e)) ? "Der Online-Raum ist noch nicht freigeschaltet. (Für den Chef: Firebase-Regel aus lernen/FIREBASE_EINFUEGEN.txt einfügen.)" : "Bist du mit dem Internet verbunden? Probier es gleich nochmal.") + '</p><a class="btn primary" href="#freunde">Zurück</a></div>'); }

  function erstellen(spiel) {
    if (!nameOk()) return;
    L.zeige('<div class="l-ende">' + L.kompi("") + "<h2>Raum wird erstellt …</h2></div>");
    verbinden().then(function () {
      var c = code(), me = ich(), raum = { spiel: spiel, zeit: Date.now(), a: { uid: NETZ.uid, name: me.name, em: me.em } };
      if (spiel === "schach") raum.schach = { fen: S.START, zuege: [], am: "w" };
      else raum.quiz = { fragen: L.duellFragen(10) };
      return NETZ.set(c, raum).then(function () { NETZ.beimTrennen(c); warten(c, raum); });
    }).catch(fehler);
  }
  function warten(c, raum) {
    var link = location.href.split("#")[0] + "#freunde/" + c;
    L.zeige(L.zurueck("freunde", "Abbrechen") + '<div class="l-ende">' + L.kompi("froh") + '<h2>Dein Raum ist bereit!</h2><p class="muted">Sag deinem Freund diesen Code:</p><div class="fr-code" aria-label="Code ' + c.split("").join(" ") + '">' + c + '</div><div class="row" style="justify-content:center"><button class="btn" id="kopie">📋 Link kopieren</button>' + (navigator.share ? '<button class="btn" id="teil">📤 Teilen</button>' : "") + '</div><p class="muted" id="status" style="margin-top:20px">⏳ Warte auf deinen Freund …</p></div>');
    $("#kopie").onclick = function () { try { navigator.clipboard.writeText(link); KW.toast("Link kopiert ✔"); } catch (e) { KW.toast(link); } };
    if ($("#teil")) $("#teil").onclick = function () { navigator.share({ title: "FIDELIA Lernen", text: "Spiel mit mir! Code: " + c, url: link }).catch(function () {}); };
    var aus = NETZ.on(c, function (r) { if (r && r.b) { aus(); spielen(c, "a"); } });
    L.stopp(function () { aus(); if (!$(".fr-spiel")) NETZ.weg(c); });
  }
  function beitreten(c) {
    if (!ich().name) { L.geh("freunde"); setTimeout(function () { var x = $("#code"); if (x) x.value = c; KW.toast("Gib dir zuerst einen Spitznamen, dann auf Beitreten."); }, 50); return; }
    L.zeige('<div class="l-ende">' + L.kompi("") + "<h2>Verbinde mit " + esc(c) + " …</h2></div>");
    verbinden().then(function () { return NETZ.get(c); }).then(function (r) {
      if (!r) throw { text: "Diesen Raum gibt es nicht (mehr). Prüf den Code nochmal." };
      if (r.b && r.b.uid !== NETZ.uid) throw { text: "In diesem Raum spielen schon zwei. 🙈" };
      if (r.a.uid === NETZ.uid) return spielen(c, "a");
      var me = ich(); return NETZ.update(c, { b: { uid: NETZ.uid, name: me.name, em: me.em } }).then(function () { spielen(c, "b"); });
    }).catch(function (e) { if (e && e.text) { L.zeige(L.zurueck("freunde", "Freund-Modus") + '<div class="l-ende">' + L.kompi("traurig") + "<h2>Hoppla!</h2><p>" + esc(e.text) + '</p><a class="btn primary" href="#freunde">Zurück</a></div>'); } else fehler(e); });
  }

  /* ---------- Online spielen ---------- */
  function spielen(c, rolle) {
    NETZ.get(c).then(function (r) { if (!r) return fehler(); if (r.spiel === "schach") schachOnline(c, rolle, r); else quizOnline(c, rolle, r); });
  }
  function kopf(r, rolle) {
    var a = r.a || {}, b = r.b || {};
    return '<div class="fr-kopf"><span class="fr-sp' + (rolle === "a" ? " ich" : "") + '">' + esc(a.em || "") + " " + esc(a.name || "?") + '</span><b>vs</b><span class="fr-sp' + (rolle === "b" ? " ich" : "") + '">' + esc(b.em || "") + " " + esc(b.name || "?") + "</span></div>";
  }
  function schachOnline(c, rolle, r0) {
    var farbe = rolle === "a" ? "w" : "b", ende = false;
    L.zeige('<div class="l-runde fr-spiel">' + kopf(r0, rolle) + '<p class="muted" style="text-align:center;margin:4px 0" id="info"></p><div id="brett"></div><div class="sb-zuege" id="liste"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn danger" id="aufgeben">🏳 Aufgeben</button></div></div>');
    var brett = L.schachBrett($("#brett"), { stand: S.ausFEN(r0.schach.fen), seite: farbe, darf: function (s) { return !ende && s.zug === farbe; },
      nachZug: function (m, s, vorher, vomSpieler) { if (!vomSpieler) return; var z = (letzterStand.zuege || []).concat([L.zugText(m)]); NETZ.update(c + "/schach", { fen: S.zuFEN(s), zuege: z, letzter: { von: m.von, nach: m.nach, umw: m.umw || "" }, am: s.zug }); } });
    var letzterStand = r0.schach;
    function info(s, r) {
      var st = S.status(s), dran = s.zug === farbe;
      var t = st === "matt" ? (dran ? "😢 Schachmatt – dein Freund gewinnt!" : "🏆 Schachmatt – du gewinnst!") : st === "patt" || st === "remis" ? "🤝 Unentschieden!" : r && r.schach && r.schach.aufgegeben ? (r.schach.aufgegeben === rolle ? "Du hast aufgegeben." : "🏆 Dein Freund hat aufgegeben – du gewinnst!") : (dran ? "⚡ Du bist dran" : "⏳ Dein Freund denkt …") + (st === "schach" ? " · Schach!" : "");
      $("#info").textContent = t;
      if ((st === "matt" || st === "patt" || st === "remis" || (r && r.schach && r.schach.aufgegeben)) && !ende) {
        ende = true; var sieg = (st === "matt" && !dran) || (r && r.schach && r.schach.aufgegeben && r.schach.aufgegeben !== rolle);
        if (sieg) { L.konfetti(); L.klang("ende"); L.xp(20); } else L.xp(5);
        L.zaehle("spiele"); L.abzPruefen();
        $("#aufgeben").outerHTML = '<a class="btn primary" href="#freunde">Fertig</a>';
        if (rolle === "a") setTimeout(function () { NETZ.weg(c); }, 8000);
      }
      var h = "", z = (r && r.schach && r.schach.zuege) || []; for (var i = 0; i < z.length; i += 2) h += "<span><b>" + (i / 2 + 1) + ".</b> " + esc(z[i]) + (z[i + 1] ? " " + esc(z[i + 1]) : "") + "</span>"; $("#liste").innerHTML = h; $("#liste").scrollLeft = 1e6;
    }
    var aus = NETZ.on(c, function (r) {
      if (!r) { if (!ende) { $("#info").textContent = "Der Raum wurde geschlossen."; ende = true; } return; }
      var neu = r.schach; letzterStand = neu;
      if (S.zuFEN(brett.stand()).split(" ").slice(0, 4).join(" ") !== neu.fen.split(" ").slice(0, 4).join(" ")) {
        var cur = brett.stand(), m = neu.letzter && S.zuege(cur).filter(function (x) { return x.von === neu.letzter.von && x.nach === neu.letzter.nach && (x.umw || "") === (neu.letzter.umw || ""); })[0];
        if (m && S.zuFEN(S.ziehe(cur, m)).split(" ")[0] === neu.fen.split(" ")[0]) brett.zug(m); else brett.setze(S.ausFEN(neu.fen), neu.letzter);
      }
      $(".fr-kopf").outerHTML = kopf(r, rolle);
      info(brett.stand(), r);
    });
    $("#aufgeben").onclick = function () { if (confirm("Wirklich aufgeben?")) NETZ.update(c + "/schach", { aufgegeben: rolle }); };
    L.stopp(function () { aus(); });
  }
  function quizOnline(c, rolle, r0) {
    var fr = r0.quiz.fragen, i = 0, meine = [], fertig = false;
    function punkte(liste) { return (liste || []).filter(function (x, n) { return x === fr[n].r; }).length; }
    function zeige() {
      if (i >= fr.length) return warteAufEnde();
      var q = fr[i];
      L.zeige('<div class="l-runde fr-spiel">' + kopf(r0, rolle) + '<div class="l-rkopf"><div class="l-fort"><i style="width:' + (i * 10) + '%"></i></div><span class="chip">' + (i + 1) + '/10</span></div><div class="l-blase" style="margin-bottom:14px"><span class="gross" style="font-size:1.15rem">' + esc(q.f) + '</span></div><div class="l-opts">' + q.o.map(function (t, n) { return '<button class="l-opt" data-n="' + n + '"><kbd>' + (n + 1) + "</kbd><span>" + esc(t) + "</span></button>"; }).join("") + '</div><p class="muted" id="gegner" style="text-align:center;margin-top:14px"></p></div>');
      $$(".l-opt").forEach(function (b) { b.onclick = function () {
        var n = +b.getAttribute("data-n"), gut = n === q.r; $$(".l-opt").forEach(function (x, k) { x.disabled = true; if (k === q.r) x.classList.add("ok"); else if (k === n) x.classList.add("no"); });
        L.klang(gut ? "ok" : "no"); meine.push(n); NETZ.set(c + "/quiz/antw/" + rolle, meine); setTimeout(function () { i++; zeige(); }, 900);
      }; });
      gegnerAnzeigen();
    }
    var stand = r0;
    function gegnerAnzeigen() { var g = rolle === "a" ? "b" : "a", ga = (stand.quiz && stand.quiz.antw && stand.quiz.antw[g]) || [], el = $("#gegner"); if (el) el.textContent = ((stand[g] || {}).em || "") + " " + ((stand[g] || {}).name || "Dein Freund") + ": " + ga.length + " von 10 beantwortet"; }
    function warteAufEnde() {
      var g = rolle === "a" ? "b" : "a", ga = (stand.quiz && stand.quiz.antw && stand.quiz.antw[g]) || [];
      if (ga.length < 10) { L.zeige('<div class="l-ende fr-spiel">' + L.kompi("") + "<h2>Du hast " + punkte(meine) + ' von 10!</h2><p class="muted">⏳ Warte, bis dein Freund fertig ist … (' + ga.length + " / 10)</p></div>"); return; }
      if (fertig) return; fertig = true;
      var ich = punkte(meine), er = punkte(ga), sieg = ich > er;
      L.xp(sieg ? 20 : ich === er ? 12 : 8); L.zaehle("spiele"); L.abzPruefen(); if (sieg) { L.konfetti(); L.klang("ende"); }
      L.zeige('<div class="l-ende fr-spiel">' + L.kompi(sieg ? "jubel" : "froh") + "<h2>" + (sieg ? "Du gewinnst! 🏆" : ich === er ? "Unentschieden! 🤝" : "Dein Freund gewinnt!") + '</h2><div class="zahlen"><div style="--c:#4f46e5"><small>' + esc(ichName()) + "</small><b>" + ich + '</b></div><div style="--c:#e11d48"><small>' + esc((stand[g] || {}).name || "Freund") + "</small><b>" + er + '</b></div></div><a class="l-gross" href="#freunde" style="display:block;text-decoration:none">Fertig</a></div>');
      if (rolle === "a") setTimeout(function () { NETZ.weg(c); }, 8000);
    }
    function ichName() { return ich().name || "Du"; }
    var aus = NETZ.on(c, function (r) { if (!r) return; stand = r; if (i >= fr.length) warteAufEnde(); else gegnerAnzeigen(); });
    L.stopp(function () { aus(); });
    zeige();
  }

  /* ---------- Wissens-Duell am selben Gerät ---------- */
  L.seite("duell", function () {
    var me = ich(), n1 = me.name || "Spieler 1";
    L.zeige(L.zurueck("freunde", "Freund-Modus") + '<div class="l-titel"><span class="s">⚔️</span><h2>Wissens-Duell</h2></div><p class="muted">Ihr beantwortet abwechselnd Fragen aus allen Fächern und Sprachen. Wer nach 10 Runden mehr weiß, gewinnt!</p><div class="row"><label class="field"><span>Spieler 1</span><input class="inp" id="s1" maxlength="16" value="' + esc(n1) + '"></label><label class="field"><span>Spieler 2</span><input class="inp" id="s2" maxlength="16" placeholder="Name"></label></div><button class="l-gross" id="los">Duell starten</button>');
    $("#los").onclick = function () {
      var namen = [$("#s1").value.trim() || "Spieler 1", $("#s2").value.trim() || "Spieler 2"], fr = L.duellFragen(20), p = [0, 0], i = 0;
      function zeige() {
        if (i >= fr.length) {
          var sieg = p[0] === p[1] ? -1 : p[0] > p[1] ? 0 : 1; L.konfetti(); L.klang("ende"); L.xp(10); L.zaehle("spiele"); L.abzPruefen();
          L.zeige('<div class="l-ende">' + L.kompi("jubel") + "<h2>" + (sieg < 0 ? "Unentschieden! 🤝" : esc(namen[sieg]) + " gewinnt! 🏆") + '</h2><div class="zahlen"><div style="--c:#4f46e5"><small>' + esc(namen[0]) + "</small><b>" + p[0] + '</b></div><div style="--c:#e11d48"><small>' + esc(namen[1]) + "</small><b>" + p[1] + '</b></div></div><button class="l-gross" id="nochmal">Revanche!</button></div>');
          $("#nochmal").onclick = function () { L.geh("duell"); }; return;
        }
        var q = fr[i], wer = i % 2;
        L.zeige('<div class="l-runde"><div class="fr-kopf"><span class="fr-sp' + (wer === 0 ? " ich" : "") + '">' + esc(namen[0]) + " · " + p[0] + '</span><b>Runde ' + (Math.floor(i / 2) + 1) + '/10</b><span class="fr-sp' + (wer === 1 ? " ich" : "") + '">' + esc(namen[1]) + " · " + p[1] + '</span></div><p style="text-align:center;font-weight:700;margin:6px 0 12px">👉 ' + esc(namen[wer]) + ' ist dran</p><div class="l-blase" style="margin-bottom:14px"><span class="gross" style="font-size:1.15rem">' + esc(q.f) + '</span></div><div class="l-opts">' + q.o.map(function (t, n) { return '<button class="l-opt" data-n="' + n + '"><kbd>' + (n + 1) + "</kbd><span>" + esc(t) + "</span></button>"; }).join("") + "</div></div>");
        $$(".l-opt").forEach(function (b) { b.onclick = function () { var n = +b.getAttribute("data-n"), gut = n === q.r; if (gut) p[wer]++; $$(".l-opt").forEach(function (x, k) { x.disabled = true; if (k === q.r) x.classList.add("ok"); else if (k === n) x.classList.add("no"); }); L.klang(gut ? "ok" : "no"); setTimeout(function () { i++; zeige(); }, 1100); }; });
      }
      zeige();
    };
  });
})();
