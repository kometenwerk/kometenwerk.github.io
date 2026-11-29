// FIDELIA Klasse – Hausaufgaben, Tafelbilder, Lernzettel und Tests mit der Klasse tauschen. Ohne Server:
// Einträge werden komprimiert in einen Link/QR-Code gepackt (mit Klassen-Code), Fotos gehen über „Teilen“ des Handys.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-klasse";
  var TYP = { ha: ["📚", "Hausaufgabe"], test: ["📝", "Test / Arbeit"], tafel: ["🧑‍🏫", "Tafelbild"], zettel: ["📄", "Lernzettel"], info: ["📣", "Info"] };
  function code() { var z = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", c = ""; for (var i = 0; i < 6; i++) c += z[Math.floor(Math.random() * z.length)]; return c; }
  var D = KW.load(KEY, null);
  if (!D) { var c0 = code(); D = { akt: c0, klassen: {}, filter: "offen" }; D.klassen[c0] = { code: c0, name: "Meine Klasse", eintraege: [] }; }
  var sichern = function () { if (!KW.save(KEY, D)) KW.toast("Speicher voll – lösche alte Einträge mit Fotos."); };
  var K = function () { return D.klassen[D.akt]; };
  function fmt(s) { if (!s) return ""; var p = s.split("-"); return p[2] + "." + p[1] + "."; }
  function tageBis(s) { return Math.round((new Date(s + "T12:00") - new Date(KW.today() + "T12:00")) / 864e5); }

  function zeigen() {
    var k = K();
    var h = '<div class="k-klasse"><select class="inp" id="kw" aria-label="Klasse wählen">' + Object.keys(D.klassen).map(function (c) { return '<option value="' + c + '"' + (c === D.akt ? " selected" : "") + ">" + esc(D.klassen[c].name) + "</option>"; }).join("") + '</select><button type="button" class="btn small" id="kl">⚙️ Klasse</button></div>' +
      '<p class="muted" style="margin-top:0">Klassen-Code: <span class="k-code">' + k.code + '</span> – gib ihn an deine Klasse weiter, dann landen geteilte Einträge bei allen in derselben Klasse.</p>';
    h += '<div class="tabs k-filter" role="tablist">' + [["offen", "Offen"], ["alle", "Alles"], ["erledigt", "Erledigt"]].map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-selected="' + (D.filter === f[0]) + '">' + f[1] + "</button>"; }).join("") + "</div>";
    var l = k.eintraege.filter(function (e) { return D.filter === "alle" || (D.filter === "erledigt" ? e.ok : !e.ok); });
    l.sort(function (a, b) { return (a.datum || "9") < (b.datum || "9") ? -1 : 1; });
    if (!l.length) h += '<p class="empty muted">Nichts hier. Trag eine Hausaufgabe ein oder empfange Einträge von deiner Klasse.</p>';
    h += '<ul class="k-liste">' + l.map(function (e) {
      var t = e.datum ? tageBis(e.datum) : null;
      return '<li class="card' + (e.ok ? " erledigt" : "") + '"><span class="ic" aria-hidden="true">' + TYP[e.typ][0] + '</span><span class="t"><b>' + esc(e.fach ? e.fach + ": " : "") + esc(e.titel) + "</b>" + (e.datum ? ' <span class="k-faellig' + (t !== null && t <= 1 && !e.ok ? " bald" : "") + '">' + (t === 0 ? "heute" : t === 1 ? "morgen" : "bis " + fmt(e.datum)) + "</span>" : "") + (e.text ? "<p>" + esc(e.text) + "</p>" : "") + (e.foto ? '<img src="' + e.foto + '" alt="Foto zu ' + esc(e.titel) + '">' : "") + (e.von ? '<small class="muted">von ' + esc(e.von) + "</small>" : "") + '</span><span style="display:flex;flex-direction:column;gap:6px;align-items:center"><input type="checkbox" data-ok="' + e.id + '"' + (e.ok ? " checked" : "") + ' aria-label="Erledigt"><button type="button" class="btn small" data-ed="' + e.id + '" aria-label="Bearbeiten">✏️</button></span></li>';
    }).join("") + "</ul>";
    h += '<div class="k-unten"><button type="button" class="btn primary" id="neu">＋ Eintrag</button><button type="button" class="btn" id="teilen">📤 Mit Klasse teilen</button><button type="button" class="btn" id="scan">📷 QR scannen</button></div>';
    app.innerHTML = h;
    $("#kw").onchange = function () { D.akt = this.value; sichern(); zeigen(); };
    $("#kl").onclick = klasse;
    $$("[data-f]").forEach(function (b) { b.onclick = function () { D.filter = b.getAttribute("data-f"); sichern(); zeigen(); }; });
    $$("[data-ok]").forEach(function (c) { c.onchange = function () { finde(c.getAttribute("data-ok")).ok = c.checked; sichern(); zeigen(); }; });
    $$("[data-ed]").forEach(function (b) { b.onclick = function () { bearbeiten(finde(b.getAttribute("data-ed"))); }; });
    $("#neu").onclick = function () { bearbeiten(null); };
    $("#teilen").onclick = teilen;
    $("#scan").onclick = scannen;
  }
  function finde(id) { return K().eintraege.filter(function (e) { return e.id === id; })[0]; }
  function klasse() {
    var k = K();
    var d = KWT.sheet('<h2>Klasse</h2><label class="field"><span>Name</span><input class="inp" id="n" value="' + esc(k.name) + '"></label><p>Code: <span class="k-code">' + k.code + '</span></p><label class="field"><span>Mein Name (steht bei geteilten Einträgen)</span><input class="inp" id="ich" value="' + esc(D.ich || "") + '" placeholder="z. B. Lena"></label>' +
      '<div class="sheet-foot"><button class="btn" id="neuK">＋ Weitere Klasse / AG</button><button class="btn" id="bei">Mit Code beitreten</button>' + (Object.keys(D.klassen).length > 1 ? '<button class="btn danger" id="del">Löschen</button>' : "") + '<span class="sp"></span><button class="btn primary" id="ok">Speichern</button></div>');
    $("#ok", d).onclick = function () { k.name = $("#n", d).value.trim() || k.name; D.ich = $("#ich", d).value.trim(); sichern(); d.close(); zeigen(); };
    $("#neuK", d).onclick = function () { var c = code(); D.klassen[c] = { code: c, name: "Neue Klasse", eintraege: [] }; D.akt = c; sichern(); d.close(); zeigen(); klasse(); };
    $("#bei", d).onclick = function () { var c = (prompt("Klassen-Code (6 Zeichen):") || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); if (c.length !== 6) return; if (!D.klassen[c]) D.klassen[c] = { code: c, name: prompt("Wie heißt die Klasse?", "Klasse") || "Klasse", eintraege: [] }; D.akt = c; sichern(); d.close(); zeigen(); };
    if ($("#del", d)) $("#del", d).onclick = function () { if (!confirm("Klasse mit allen Einträgen auf diesem Gerät löschen?")) return; delete D.klassen[D.akt]; D.akt = Object.keys(D.klassen)[0]; sichern(); d.close(); zeigen(); };
  }
  function verkleinern(datei) {
    return new Promise(function (ok, nein) { var img = new Image(); img.onload = function () { var s = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", .65)); }; img.onerror = nein; img.src = URL.createObjectURL(datei); });
  }
  function bearbeiten(e) {
    var neu = !e; e = e || { id: KW.id(), typ: "ha", fach: "", titel: "", text: "", datum: "", foto: "", ok: false };
    var d = KWT.sheet('<h2>' + (neu ? "Neuer Eintrag" : "Eintrag") + '</h2><div class="row"><label class="field"><span>Art</span><select class="inp" id="ty">' + Object.keys(TYP).map(function (t) { return '<option value="' + t + '"' + (e.typ === t ? " selected" : "") + ">" + TYP[t][0] + " " + TYP[t][1] + "</option>"; }).join("") + '</select></label><label class="field"><span>Fach</span><input class="inp" id="fa" value="' + esc(e.fach) + '" placeholder="Mathe" list="faecher"></label></div>' +
      '<datalist id="faecher"><option>Mathe<option>Deutsch<option>Englisch<option>Französisch<option>Bio<option>Physik<option>Chemie<option>Geschichte<option>Erdkunde<option>NWT<option>Informatik<option>Musik<option>Kunst<option>Sport<option>Religion<option>Ethik</datalist>' +
      '<label class="field"><span>Was?</span><input class="inp" id="ti" value="' + esc(e.titel) + '" placeholder="z. B. Buch S. 42, Nr. 3–5"></label><label class="field"><span>Details (optional)</span><textarea class="inp" id="tx" rows="3">' + esc(e.text) + '</textarea></label><label class="field"><span>Bis wann / Datum</span><input class="inp" type="date" id="da" value="' + (e.datum || "") + '"></label>' +
      '<label class="btn" style="margin-bottom:10px">📷 Foto ' + (e.foto ? "ändern" : "anhängen") + '<input type="file" accept="image/*" capture="environment" id="fo" hidden></label>' +
      '<div class="sheet-foot">' + (neu ? "" : '<button class="btn danger" id="del">Löschen</button>') + '<span class="sp"></span><button class="btn" data-x>Abbrechen</button><button class="btn primary" id="ok">Speichern</button></div>');
    var foto = e.foto;
    $("#fo", d).onchange = function () { var f = this.files[0]; if (f) verkleinern(f).then(function (u) { foto = u; KW.toast("Foto angehängt."); }); };
    $("#ok", d).onclick = function () {
      e.typ = $("#ty", d).value; e.fach = $("#fa", d).value.trim(); e.titel = $("#ti", d).value.trim(); e.text = $("#tx", d).value.trim(); e.datum = $("#da", d).value; e.foto = foto;
      if (!e.titel) return KW.toast("Bitte eintragen, was zu tun ist.");
      if (neu) K().eintraege.push(e);
      if (e.datum && (e.typ === "ha" || e.typ === "test")) KW.planerTermine([{ quelle: "klasse-" + e.id, titel: TYP[e.typ][1] + ": " + (e.fach ? e.fach + " – " : "") + e.titel, datum: e.datum, zeit: "", notiz: "Aus FIDELIA Klasse" }]);
      sichern(); d.close(); zeigen();
    };
    if ($("#del", d)) $("#del", d).onclick = function () { var l = K().eintraege; l.splice(l.indexOf(e), 1); sichern(); d.close(); zeigen(); };
  }
  function teilen() {
    var k = K(), offen = k.eintraege.filter(function (e) { return !e.ok; });
    if (!offen.length) return KW.toast("Es gibt keine offenen Einträge zum Teilen.");
    var d = KWT.sheet('<h2>Mit der Klasse teilen</h2><p class="muted">Wähle aus, was du teilen willst. Text kommt in den Link/QR-Code; Fotos schickst du extra über „Fotos teilen“.</p><ul class="k-liste">' + offen.map(function (e) { return '<li class="card"><input type="checkbox" checked data-w="' + e.id + '" aria-label="' + esc(e.titel) + ' teilen"><span class="t">' + TYP[e.typ][0] + " " + esc(e.fach ? e.fach + ": " : "") + esc(e.titel) + (e.foto ? " 📷" : "") + "</span></li>"; }).join("") + '</ul><div class="k-qr" id="qr"></div><div class="sheet-foot"><button class="btn" data-x>Schließen</button><button class="btn" id="fotos">🖼️ Fotos teilen</button><button class="btn" id="zeig">QR-Code zeigen</button><button class="btn primary" id="link">Link schicken</button></div>');
    function auswahl() { var ids = $$("[data-w]", d).filter(function (c) { return c.checked; }).map(function (c) { return c.getAttribute("data-w"); }); return offen.filter(function (e) { return ids.indexOf(e.id) >= 0; }); }
    function paket() { return { c: k.code, n: k.name, v: D.ich || "", e: auswahl().map(function (e) { return [e.id, e.typ, e.fach, e.titel, e.text, e.datum]; }) }; }
    $("#zeig", d).onclick = function () { KWT.link("k", paket()).then(function (u) { KWT.qr($("#qr", d), u); }); };
    $("#link", d).onclick = function () { KWT.link("k", paket()).then(function (u) { KWT.teilen("FIDELIA Klasse", "📚 " + k.name + ": " + auswahl().length + " Einträge – tippe auf den Link, um sie zu übernehmen:", u); }); };
    $("#fotos", d).onclick = function () {
      var bilder = auswahl().filter(function (e) { return e.foto; });
      if (!bilder.length) return KW.toast("In der Auswahl sind keine Fotos.");
      var dateien = bilder.map(function (e, i) { var b = atob(e.foto.split(",")[1]), a = new Uint8Array(b.length); for (var j = 0; j < b.length; j++) a[j] = b.charCodeAt(j); return new File([a], (e.fach || "Foto") + "-" + (i + 1) + ".jpg", { type: "image/jpeg" }); });
      if (navigator.canShare && navigator.canShare({ files: dateien })) navigator.share({ files: dateien, title: k.name }).catch(function () {});
      else KW.toast("Dein Browser kann keine Fotos teilen – lad sie über einen langen Druck aufs Bild herunter.");
    };
  }
  function empfangen(o) {
    if (!o || !o.e) return KW.toast("Der Link ist kaputt.");
    var k = D.klassen[o.c];
    var d = KWT.sheet('<h2>Einträge empfangen</h2><p><b>' + o.e.length + "</b> Einträge für <b>" + esc(o.n) + "</b>" + (o.v ? " von " + esc(o.v) : "") + '.</p><ul class="k-liste">' + o.e.map(function (x) { return '<li class="card"><span class="t">' + (TYP[x[1]] || TYP.info)[0] + " " + esc(x[2] ? x[2] + ": " : "") + esc(x[3]) + "</span></li>"; }).join("") + '</ul><div class="sheet-foot"><button class="btn" data-x>Nein danke</button><button class="btn primary" id="ub">Übernehmen</button></div>');
    $("#ub", d).onclick = function () {
      if (!k) { k = D.klassen[o.c] = { code: o.c, name: o.n, eintraege: [] }; }
      var neu = 0;
      o.e.forEach(function (x) { if (k.eintraege.some(function (e) { return e.id === x[0]; })) return; k.eintraege.push({ id: x[0], typ: x[1], fach: x[2], titel: x[3], text: x[4], datum: x[5], foto: "", ok: false, von: o.v }); neu++; if (x[5] && (x[1] === "ha" || x[1] === "test")) KW.planerTermine([{ quelle: "klasse-" + x[0], titel: TYP[x[1]][1] + ": " + (x[2] ? x[2] + " – " : "") + x[3], datum: x[5], zeit: "", notiz: "Aus FIDELIA Klasse" }]); });
      D.akt = o.c; sichern(); d.close(); zeigen(); KW.toast(neu + " neue Einträge übernommen.");
    };
  }
  function scannen() {
    if (!navigator.mediaDevices || !window.jsQR) return KW.toast("Die Kamera geht hier nicht – öffne den Link stattdessen.");
    var d = KWT.sheet('<h2>QR-Code scannen</h2><div class="k-scan"><video id="v" playsinline muted></video></div><p class="muted">Halte die Kamera auf den QR-Code von deinem Mitschüler.</p><div class="sheet-foot"><button class="btn" data-x>Abbrechen</button></div>');
    var v = $("#v", d), strom = null, c = document.createElement("canvas"), cx = c.getContext("2d", { willReadFrequently: true }), aus = false;
    d.addEventListener("close", function () { aus = true; if (strom) strom.getTracks().forEach(function (t) { t.stop(); }); });
    navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (s) { strom = s; v.srcObject = s; v.play(); schleife(); }).catch(function () { KW.toast("Keine Kamera-Erlaubnis."); d.close(); });
    function schleife() {
      if (aus) return;
      if (v.readyState >= 2) { c.width = v.videoWidth; c.height = v.videoHeight; cx.drawImage(v, 0, 0); var r = window.jsQR(cx.getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (r && r.data) { var m = r.data.match(/#k=([^&]+)/); if (m) { d.close(); KWT.entpacken(m[1]).then(empfangen).catch(function () { KW.toast("Der QR-Code ist kaputt."); }); return; } } }
      requestAnimationFrame(schleife);
    }
  }
  var p = KWT.ausLink("k");
  if (p) { history.replaceState(null, "", location.pathname); p.then(empfangen).catch(function () { KW.toast("Der Link ist kaputt."); }); }
  zeigen();
  KW.footer("klasse", function () { return D; }, function (d) { if (d && d.klassen) { D = d; sichern(); zeigen(); } });
})();
