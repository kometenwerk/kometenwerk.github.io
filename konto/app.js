// OMNIVIA-Konto – Profil, OMNIVIA-ID und Abgleich zwischen deinen Geräten
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var esc = KW.esc, app = $("#app"), O = window.OKONTO;
  var DQ = O.DEMO ? "?demo=" + O.DEMO : "";
  var ich = null, id = null, online = true, status = {};

  function wann(t) { return t ? new Date(t).toLocaleString("de-DE", { day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : ""; }

  async function start() {
    app.innerHTML = '<p class="muted">Konto wird geladen …</p>';
    ich = await O.ich();
    if (!ich) { O.merke(null); return keinKonto(); }
    O.merke(ich);
    try { id = await O.meineId(ich); online = true; }
    catch (e) { online = false; id = (O.cache() || {}).id || null; }
    zeigen();
  }

  function keinKonto() {
    app.innerHTML =
      '<section class="card k-hallo"><div class="k-gross">@</div><h2>Ein Konto für alle OMNIVIA-Apps</h2>' +
      '<p>Mit deinem OMNIVIA-Konto bekommst du eine <b>OMNIVIA-ID</b> (z. B. <b>lena@omnivia</b>) und kannst deine App-Daten <b>verschlüsselt</b> zwischen Handy, Tablet und Laptop abgleichen.</p>' +
      '<p class="muted">Dein Konto ist dasselbe wie im FIDELIA Chat. Du brauchst keine Telefonnummer und keine E-Mail-Adresse.</p>' +
      '<div class="k-knoepfe"><a class="btn primary" href="../chat/' + DQ + '">Konto anlegen</a><a class="btn" href="../chat/' + DQ + '">Ich habe schon ein Konto</a></div>' +
      '<p class="muted k-klein">Auf einem neuen Gerät holst du dein Konto im Chat mit deinem Wiederherstellungs-Code zurück. Danach erscheint es hier automatisch.</p></section>';
  }

  function zeigen() {
    var an = O.syncListe(), meta = O.meta();
    var h = '<section class="card k-profil"><span class="k-ava" style="background:' + esc(ich.farbe || "#312e81") + '" aria-hidden="true">' + esc(ich.em || "👤") + '</span>' +
      '<div><b class="k-name">' + esc(ich.name || "Ich") + '</b><br>' + (id ? '<span class="k-id">' + esc(O.anzeige(id)) + '</span> ' + infoKnopf() : '<span class="muted">Noch keine OMNIVIA-ID</span>') + '</div></section>';
    if (!online) h += '<p class="k-warn" role="status">Gerade keine Verbindung zum Server. Du siehst den letzten Stand.</p>';

    // OMNIVIA-ID
    h += '<section class="card"><h2>🆔 OMNIVIA-ID</h2>';
    if (id) {
      h += '<p class="k-idgross">' + esc(O.anzeige(id)) + '</p>' + hinweis() +
        '<div class="k-knoepfe"><button class="btn" type="button" data-a="kopieren">📋 Kopieren</button><button class="btn" type="button" data-a="aendern">✏️ Ändern</button><button class="btn danger" type="button" data-a="freigeben">ID freigeben</button></div>';
    } else h += idFormular();
    h += '</section>';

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

    // Neues Gerät
    h += '<section class="card"><h2>📱 Auf einem neuen Gerät</h2><ol class="k-schritte">' +
      '<li>Öffne den <a href="../chat/' + DQ + '">FIDELIA Chat</a> und tippe auf „Ich habe schon ein Konto“.</li>' +
      '<li>Gib deinen <b>Wiederherstellungs-Code</b> ein (20 Zeichen). Ihn findest du im Chat unter Einstellungen → 🔑.</li>' +
      '<li>Öffne diese Seite und schalte den Abgleich für deine Apps ein.</li></ol>' +
      '<p class="muted k-klein">Gib deinen Wiederherstellungs-Code niemals weiter – auch nicht an Freunde. Wer ihn hat, kommt in dein Konto.</p></section>';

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

  function binden() {
    formBinden();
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
