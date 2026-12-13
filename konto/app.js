// OMNIVIA-Konto – Profil, OMNIVIA-ID und Abgleich zwischen deinen Geräten
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = KW.esc, app = $("#app"), O = window.OKONTO;
  var DQ = O.DEMO ? "?demo=" + O.DEMO : "";
  var ich = null, id = null, online = true, status = {}, pwDa = null, qr = null;

  function wann(t) { return t ? new Date(t).toLocaleString("de-DE", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : ""; }

  async function start() {
    app.innerHTML = '<p class="muted">Konto wird geladen …</p>';
    ich = await O.ich();
    if (!ich) { O.merke(null); return keinKonto(); }
    O.merke(ich);
    try { id = await O.meineId(ich); online = true; pwDa = await O.hatPasswort(ich); }
    catch (e) { online = false; id = (O.cache() || {}).id || null; }
    zeigen();
  }

  function keinKonto() {
    app.innerHTML =
      '<section class="card k-hallo"><div class="k-gross">@</div><h2>Ein Konto für alle OMNIVIA-Apps</h2>' +
      '<p>Mit deinem OMNIVIA-Konto bekommst du eine <b>OMNIVIA-ID</b> (z. B. <b>lena@omnivia</b>) und kannst deine App-Daten <b>verschlüsselt</b> zwischen Handy, Tablet und Laptop abgleichen.</p>' +
      '<p class="muted">Dein Konto ist dasselbe wie im FIDELIA Chat. Du brauchst keine Telefonnummer und keine E-Mail-Adresse.</p>' +
      '<div class="k-knoepfe"><a class="btn primary" href="../chat/' + (DQ ? DQ + "&" : "?") + 'dann=konto#anmelden">Anmelden</a><a class="btn" href="../chat/' + DQ + '">Neues Konto anlegen</a></div>' +
      '<p class="muted k-klein">So meldest du dich an: mit <b>OMNIVIA-ID + Passwort</b>, mit dem <b>QR-Code</b> von deinem anderen Gerät oder mit deinem Wiederherstellungs-Code. Danach bist du in allen OMNIVIA-Apps auf diesem Gerät angemeldet.</p></section>';
  }

  function zeigen() {
    var an = O.syncListe(), meta = O.meta();
    var h = '<section class="card k-profil"><span class="k-ava" style="background:' + esc(ich.farbe || "#312e81") + '" aria-hidden="true">' + esc(ich.em || "👤") + '</span>' +
      '<div><b class="k-name">' + esc(ich.name || "Ich") + '</b><br>' + (id ? '<span class="k-id">' + esc(O.anzeige(id)) + '</span> ' + infoKnopf() : '<span class="muted">Noch keine OMNIVIA-ID</span>') +
      '<br><small class="k-an">✓ Auf diesem Gerät in allen OMNIVIA-Apps angemeldet</small></div></section>';
    if (!online) h += '<p class="k-warn" role="status">Gerade keine Verbindung zum Server. Du siehst den letzten Stand.</p>';

    // OMNIVIA-ID
    h += '<section class="card"><h2>🆔 OMNIVIA-ID</h2>';
    if (id) {
      h += '<p class="k-idgross">' + esc(O.anzeige(id)) + '</p>' + hinweis() +
        '<div class="k-knoepfe"><button class="btn" type="button" data-a="kopieren">📋 Kopieren</button><button class="btn" type="button" data-a="aendern">✏️ Ändern</button><button class="btn danger" type="button" data-a="freigeben">ID freigeben</button></div>';
    } else h += idFormular();
    h += '</section>';

    // Anmelden & Sicherheit
    h += '<section class="card" id="sicher"><h2>🔐 Anmelden mit Passwort</h2>';
    if (!id) h += '<p>Mit deiner <b>OMNIVIA-ID</b> und einem Passwort meldest du dich auf neuen Geräten ganz einfach an. Nimm dafür zuerst oben eine OMNIVIA-ID.</p>';
    else if (pwDa === null && !online) h += '<p class="muted">Gerade keine Verbindung – versuch es gleich nochmal.</p>';
    else {
      h += pwDa ? '<p class="k-gut">✓ Passwort ist festgelegt. Auf einem neuen Gerät: <b>' + esc(O.anzeige(id)) + '</b> + Passwort.</p>' :
        '<p>Leg ein Passwort fest. Dann meldest du dich auf neuen Geräten mit <b>' + esc(O.anzeige(id)) + '</b> und deinem Passwort an – ohne den langen Code.</p>';
      h += '<form id="pwForm" class="k-pwform" novalidate' + (pwDa ? ' hidden' : '') + '>' +
        '<input type="text" autocomplete="username" value="' + esc(O.anzeige(id)) + '" hidden readonly>' +
        '<label class="field"><span>' + (pwDa ? "Neues Passwort" : "Passwort") + '</span><input class="inp" id="pw1" type="password" autocomplete="new-password" minlength="10" maxlength="128"></label>' +
        '<label class="field"><span>Nochmal zur Sicherheit</span><input class="inp" id="pw2" type="password" autocomplete="new-password" maxlength="128"></label>' +
        '<label class="k-check"><input type="checkbox" id="pwZeig"> Passwort zeigen</label>' +
        '<p id="pwStatus" class="k-status" role="status" aria-live="polite"></p>' +
        '<p class="muted k-klein">Mindestens 10 Zeichen. Am besten ein kurzer Satz, den nur du kennst. Das Passwort verlässt nie dein Gerät – auf dem Server liegt nur ein verschlüsselter Schlüssel. Wir können es deshalb auch <b>nicht zurücksetzen</b>: Vergisst du es, hilft dein Wiederherstellungs-Code.</p>' +
        '<div class="k-knoepfe"><button class="btn primary" id="pwOk">' + (pwDa ? "Passwort ändern" : "Passwort festlegen") + '</button>' + (pwDa ? '<button class="btn" type="button" data-a="pwzu">Abbrechen</button>' : '') + '</div></form>';
      if (pwDa) h += '<div class="k-knoepfe" id="pwKnoepfe"><button class="btn" type="button" data-a="pwaendern">✏️ Passwort ändern</button><button class="btn danger" type="button" data-a="pwweg">Passwort entfernen</button></div>';
    }
    h += '</section>';

    // Neues Gerät
    h += '<section class="card"><h2>📱 Neues Gerät verbinden</h2>' +
      '<p>Am schnellsten: Zeig hier einen QR-Code und scanne ihn mit dem neuen Handy, Tablet oder Laptop. Fertig – kein Tippen.</p>' +
      '<div id="qrBox"></div>' +
      '<div class="k-knoepfe" id="qrKnoepfe"><button class="btn primary" type="button" data-a="qr">📱 QR-Code zeigen</button></div>' +
      '<details class="k-mehr"><summary>Andere Wege</summary><ul class="k-schritte">' +
      (pwDa ? '<li>Auf dem neuen Gerät im <a href="../chat/' + (DQ ? DQ + "&" : "?") + 'dann=konto#anmelden">Anmelden-Fenster</a> deine OMNIVIA-ID und dein Passwort eingeben.</li>' : '') +
      '<li>Mit deinem <b>Wiederherstellungs-Code</b> (20 Zeichen, im FIDELIA Chat unter Einstellungen → 🔑). Das ist dein Notfall-Schlüssel – gib ihn niemandem.</li></ul></details></section>';

    // Abgleich
    h += '<section class="card"><h2>🔄 Abgleich zwischen deinen Geräten</h2>' +
      '<p class="muted">Schalte die Apps ein, deren Daten auf all deinen Geräten gleich sein sollen. Alles wird <b>auf deinem Gerät verschlüsselt</b> – mit einem Schlüssel aus deinem Wiederherstellungs-Code. Wir können es nicht lesen.</p><ul class="k-apps">';
    O.APPS.forEach(function (a) {
      var m = meta[a.key], s = status[a.key];
      var info = s ? s : (an[a.key] && m && m.zeit ? "abgeglichen " + wann(m.zeit) : an[a.key] ? "noch nicht abgeglichen" : "aus");
      h += '<li><label><input type="checkbox" data-sync="' + a.key + '"' + (an[a.key] ? " checked" : "") + '><span class="k-sym" aria-hidden="true">' + a.sym + '</span><span><b>' + esc(a.name) + '</b><br><small class="muted">' + esc(info) + '</small></span></label><a class="k-oeffnen" href="../' + a.ordner + '/' + DQ + '" aria-label="' + esc(a.name) + ' öffnen">↗</a></li>';
    });
    h += '</ul><div class="k-knoepfe"><button class="btn primary" type="button" data-a="jetzt">🔄 Jetzt abgleichen</button></div>' +
      '<p class="muted k-klein">📓 <b>FIDELIA Notizen</b> hat einen eigenen Geräte-Abgleich – du findest ihn in den Notizen. Die Apps gleichen sich auch selbst ab, sobald du sie öffnest oder etwas änderst.</p></section>';

    // Daten
    h += '<section class="card"><h2>🗂️ Deine Daten</h2><div class="k-knoepfe k-spalte">' +
      '<button class="btn" type="button" data-a="export">⬇️ Meine Konto-Daten herunterladen</button>' +
      '<button class="btn danger" type="button" data-a="loeschen">🗑️ Abgleich-Daten vom Server löschen</button>' +
      '<a class="btn" href="../chat/' + DQ + '">💬 Name, Bild und Farbe ändern (im Chat)</a></div>' +
      '<p class="muted k-klein">Mehr dazu in der <a href="../datenschutz/#konto">Datenschutzerklärung</a>.</p></section>';

    app.innerHTML = h;
    binden();
  }

  function infoKnopf() { return '<button type="button" class="k-info" data-a="info" aria-label="Was ist die OMNIVIA-ID?">ⓘ</button>'; }
  function hinweis() { return '<p class="k-hinweis">ⓘ ' + esc(O.HINWEIS) + '</p>'; }

  function idFormular(wert) {
    return '<p>Such dir einen Namen aus. Jeden Namen gibt es nur einmal – wer zuerst kommt, bekommt ihn.</p>' +
      '<form id="idForm" class="k-idform" novalidate><label class="field"><span>Deine OMNIVIA-ID</span><div class="k-feld"><input class="inp" id="idEin" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="28" placeholder="lena" value="' + esc(wert || "") + '" aria-describedby="idStatus idHinweis"><span class="k-suffix">@omnivia</span></div></label>' +
      '<p id="idStatus" class="k-status" role="status" aria-live="polite"></p>' +
      '<p id="idHinweis" class="k-hinweis">ⓘ ' + esc(O.HINWEIS) + '</p>' +
      '<p class="muted k-klein">Tipp: Nimm nicht deinen vollen Namen mit Nachnamen. Ein Spitzname reicht.</p>' +
      '<label class="k-check"><input type="checkbox" id="idOk"> Ich bin 16 oder älter – oder meine Eltern sind einverstanden.</label>' +
      '<div class="k-knoepfe"><button class="btn primary" id="idNehmen" disabled>Diese ID nehmen</button>' + (id ? '<button class="btn" type="button" data-a="abbrechen">Abbrechen</button>' : '') + '</div></form>';
  }

  var pruefT = null, pruefNr = 0;
  function formBinden() {
    var f = $("#idForm"); if (!f) return;
    var ein = $("#idEin"), st = $("#idStatus"), ok = $("#idOk"), knopf = $("#idNehmen"), frei = false;
    function knopfAn() { knopf.disabled = !(frei && ok.checked); }
    ein.oninput = function () {
      frei = false; knopfAn();
      var n = O.idSauber(ein.value);
      clearTimeout(pruefT);
      if (!n) { st.textContent = ""; st.className = "k-status"; return; }
      var fehler = O.idFehler(n);
      if (fehler) { st.textContent = fehler; st.className = "k-status nein"; return; }
      st.textContent = "Prüfe " + O.anzeige(n) + " …"; st.className = "k-status";
      var nr = ++pruefNr;
      pruefT = setTimeout(async function () {
        try {
          var ja = await O.idFrei(n, ich.cid);
          if (nr !== pruefNr) return;
          frei = ja; st.textContent = ja ? "✓ " + O.anzeige(n) + " ist frei" : "✗ " + O.anzeige(n) + " hat schon jemand"; st.className = "k-status " + (ja ? "ja" : "nein"); knopfAn();
        } catch (e) { if (nr === pruefNr) { st.textContent = "Gerade keine Verbindung. Bist du online?"; st.className = "k-status nein"; } }
      }, 400);
    };
    ok.onchange = knopfAn;
    f.onsubmit = async function (e) {
      e.preventDefault(); if (knopf.disabled) return;
      knopf.disabled = true; knopf.textContent = "Einen Moment …";
      try { id = await O.idSetzen(ich, ein.value); KW.toast("Deine OMNIVIA-ID ist jetzt " + O.anzeige(id) + " 🎉"); zeigen(); }
      catch (err) { st.textContent = (err && err.message === "offline") ? "Gerade keine Verbindung." : (err && err.message) || "Das hat nicht geklappt."; st.className = "k-status nein"; knopf.textContent = "Diese ID nehmen"; frei = false; knopfAn(); }
    };
    if (ein.value) ein.oninput();
  }

  function pwBinden() {
    var f = $("#pwForm"); if (!f) return;
    $("#pwZeig").onchange = function () { $("#pw1").type = $("#pw2").type = this.checked ? "text" : "password"; };
    var st = $("#pwStatus");
    $("#pw1").oninput = $("#pw2").oninput = function () {
      var p1 = $("#pw1").value, p2 = $("#pw2").value, fe = p1 ? O.passwortFehler(p1, id) : null;
      st.textContent = fe || (p2 && p1 !== p2 ? "Die beiden Passwörter sind nicht gleich." : p1 && p1 === p2 ? "✓ Passt" : "");
      st.className = "k-status " + (fe || (p2 && p1 !== p2) ? "nein" : p1 && p1 === p2 ? "ja" : "");
    };
    f.onsubmit = async function (e) {
      e.preventDefault();
      var p1 = $("#pw1").value, p2 = $("#pw2").value, fe = O.passwortFehler(p1, id);
      if (fe) { st.textContent = fe; st.className = "k-status nein"; return; }
      if (p1 !== p2) { st.textContent = "Die beiden Passwörter sind nicht gleich."; st.className = "k-status nein"; return; }
      var k = $("#pwOk"); k.disabled = true; k.textContent = "Wird verschlüsselt …";
      try { await O.passwortSetzen(ich, p1); var neu = !pwDa; pwDa = true; KW.toast(neu ? "Passwort festgelegt 🔐 Jetzt kannst du dich überall mit " + O.anzeige(id) + " anmelden." : "Passwort geändert."); zeigen(); }
      catch (err) { k.disabled = false; k.textContent = "Nochmal versuchen"; st.textContent = err && err.message === "offline" ? "Gerade keine Verbindung." : /PERMISSION|permission/.test(String(err && (err.code || err.message))) ? "Der Server kennt Passwörter noch nicht. (Für den Chef: Die neuen Firebase-Regeln für das Konto fehlen noch.)" : (err && err.message) || "Das hat nicht geklappt."; st.className = "k-status nein"; }
    };
  }

  /* QR-Code für ein neues Gerät: gilt 5 Minuten, nur einmal */
  async function qrZeigen() {
    qrSchliessen(true);
    var box = $("#qrBox"), kn = $("#qrKnoepfe");
    box.innerHTML = '<p class="muted">QR-Code wird gemacht …</p>';
    try { qr = await O.uebergabeStart(ich); }
    catch (err) { box.innerHTML = '<p class="k-warn">' + esc(/PERMISSION|permission/.test(String(err && (err.code || err.message))) ? "Der Server kennt QR-Anmeldungen noch nicht. (Für den Chef: Die neuen Firebase-Regeln für das Konto fehlen noch.)" : "Gerade keine Verbindung. Bist du online?") + '</p>'; return; }
    if (!window.qrcode) await new Promise(function (ok) { var sk = document.createElement("script"); sk.src = "../shared/vendor/qr/qrcode.js"; sk.onload = ok; sk.onerror = ok; document.head.appendChild(sk); });
    var q = window.qrcode(0, "M"); q.addData(qr.link); q.make();
    box.innerHTML = '<div class="k-qr">' + q.createSvgTag({ cellSize: 6, margin: 2, scalable: true }) + '</div>' +
      '<p class="k-qrzeit" id="qrZeit" role="status"></p>' +
      '<p class="k-hinweis">⚠️ Nur mit deinem eigenen Gerät scannen. Wer diesen Code scannt, ist in deinem Konto angemeldet. Zeig ihn niemandem und schick ihn nicht weiter.</p>';
    kn.innerHTML = '<button class="btn" type="button" data-a="qrzu">Abbrechen</button><button class="btn" type="button" data-a="qr">🔄 Neuer Code</button>';
    var nr = qr;
    var tick = async function () {
      if (qr !== nr) return;
      var rest = Math.max(0, Math.round((nr.bis - Date.now()) / 1000));
      var z = $("#qrZeit"); if (z) z.textContent = rest ? "Gültig noch " + Math.floor(rest / 60) + ":" + ("0" + rest % 60).slice(-2) + " Minuten · nur einmal benutzbar" : "Abgelaufen.";
      if (!rest) { qrSchliessen(true, "Der QR-Code ist abgelaufen. Mach einfach einen neuen."); return; }
      try { if (!(await O.uebergabeNochDa(nr.h)) && qr === nr) { qr = null; box.innerHTML = '<p class="k-gut">✅ Neues Gerät ist verbunden! Dort bist du jetzt angemeldet.</p>'; kn.innerHTML = '<button class="btn" type="button" data-a="qr">📱 Noch ein Gerät verbinden</button>'; return; } } catch (e) {}
      setTimeout(tick, 2000);
    };
    tick();
  }
  function qrSchliessen(loeschen, text) {
    if (qr && loeschen) O.uebergabeAbbrechen(qr.h);
    qr = null;
    var box = $("#qrBox"), kn = $("#qrKnoepfe");
    if (box) box.innerHTML = text ? '<p class="muted">' + esc(text) + '</p>' : "";
    if (kn) kn.innerHTML = '<button class="btn primary" type="button" data-a="qr">📱 QR-Code zeigen</button>';
  }
  window.addEventListener("pagehide", function () { if (qr) O.uebergabeAbbrechen(qr.h); });

  function binden() {
    formBinden();
    pwBinden();
    app.onclick = async function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return;
      var a = b.dataset.a;
      if (a === "info") KW.toast(O.HINWEIS);
      else if (a === "kopieren") {
        var t = O.anzeige(id) + " (meine OMNIVIA-ID, keine E-Mail-Adresse)";
        try { await navigator.clipboard.writeText(t); KW.toast("Kopiert."); } catch (err) { KW.toast(t); }
      }
      else if (a === "aendern") { var sek = b.closest("section"); sek.innerHTML = '<h2>🆔 OMNIVIA-ID ändern</h2>' + idFormular(id); formBinden(); $("#idEin").focus(); }
      else if (a === "abbrechen") zeigen();
      else if (a === "freigeben") {
        if (!confirm("Deine OMNIVIA-ID " + O.anzeige(id) + " freigeben? Danach kann jemand anderes sie nehmen.")) return;
        try { await O.idFreigeben(ich); id = null; KW.toast("ID freigegeben."); zeigen(); } catch (err) { KW.toast("Gerade keine Verbindung."); }
      }
      else if (a === "jetzt") abgleichen(Object.keys(O.syncListe()));
      else if (a === "pwaendern") { $("#pwForm").hidden = false; $("#pwKnoepfe").hidden = true; $("#pw1").focus(); }
      else if (a === "pwzu") zeigen();
      else if (a === "pwweg") {
        if (!confirm("Passwort entfernen? Danach kannst du dich auf neuen Geräten nur noch mit QR-Code oder Wiederherstellungs-Code anmelden.")) return;
        try { await O.passwortWeg(ich); pwDa = false; KW.toast("Passwort entfernt."); zeigen(); } catch (err) { KW.toast("Gerade keine Verbindung."); }
      }
      else if (a === "qr") qrZeigen();
      else if (a === "qrzu") qrSchliessen(true);
      else if (a === "export") exportieren();
      else if (a === "loeschen") {
        if (!confirm("Alle Abgleich-Daten auf dem Server löschen? Auf deinen Geräten bleibt alles, aber sie gleichen sich nicht mehr ab, bis du es wieder einschaltest.")) return;
        try { await O.allesLoeschen(ich); status = {}; KW.toast("Gelöscht."); zeigen(); } catch (err) { KW.toast("Gerade keine Verbindung."); }
      }
    };
    app.onchange = function (e) {
      var c = e.target.closest("[data-sync]"); if (!c) return;
      O.syncSetzen(c.dataset.sync, c.checked);
      if (c.checked) abgleichen([c.dataset.sync]);
      else { delete status[c.dataset.sync]; zeigen(); }
    };
  }

  async function abgleichen(keys) {
    if (!keys.length) { KW.toast("Schalte zuerst mindestens eine App ein."); return; }
    var TEXT = { leer: "noch leer", gleich: "✓ auf dem neuesten Stand", hoch: "✓ hochgeladen", runter: "✓ vom anderen Gerät geholt" };
    keys.forEach(function (k) { status[k] = "gleiche ab …"; });
    zeigen();
    for (var i = 0; i < keys.length; i++) {
      try { status[keys[i]] = TEXT[await O.abgleich(ich, keys[i], O.frage)] || "✓"; }
      catch (err) { status[keys[i]] = err && err.message === "zu groß" ? "zu groß für den Abgleich" : err && err.message === "offline" ? "keine Verbindung" : "hat nicht geklappt"; }
      zeigen();
    }
  }

  function exportieren() {
    var d = { art: "OMNIVIA-Konto", erstellt: new Date().toISOString(), konto: ich.cid, name: ich.name, omnivia_id: id ? O.anzeige(id) : null, hinweis: "Die OMNIVIA-ID ist keine E-Mail-Adresse.", abgleich: Object.keys(O.syncListe()).map(function (k) { var a = O.appVon(k); return a ? a.name : k; }) };
    var blob = new Blob([JSON.stringify(d, null, 2)], { type: "application/json" }), u = URL.createObjectURL(blob), l = document.createElement("a");
    l.href = u; l.download = "omnivia-konto.json"; document.body.appendChild(l); l.click(); l.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 2000);
  }

  KW.footer && (function () {
    var f = document.createElement("footer"); f.className = "kw-foot";
    f.innerHTML = '<span>Ein Angebot der <a href="../">OMNIVIA Group</a> · Die OMNIVIA-ID ist keine E-Mail-Adresse · <a href="../datenschutz/#konto">Datenschutz</a></span>';
    document.body.appendChild(f);
  })();
  start().catch(function (e) { app.innerHTML = '<p class="k-warn">Fehler beim Laden: ' + esc(e && e.message || e) + '</p>'; });
})();
