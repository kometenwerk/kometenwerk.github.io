// FIDELIA Ausleihe – wer hat was von mir (oder ich von wem)? Mit Foto, Datum, Rückgabe-Frist und Erinnerung.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-ausleihe";
  var D = KW.load(KEY, null) || { dinge: [], filter: "offen" };
  var sichern = function () { if (!KW.save(KEY, D)) KW.toast("Speicher voll – lösche alte Einträge oder Fotos."); };
  function heute() { return KW.today ? KW.today() : new Date().toISOString().slice(0, 10); }
  function datum(t) { if (!t) return ""; var p = t.split("-"); return p[2] + "." + p[1] + "." + p[0]; }
  function ueber(d) { return !d.zurueck && d.bis && d.bis < heute(); }
  function zeigen() {
    var offen = D.dinge.filter(function (d) { return !d.zurueck; }), zu = offen.filter(ueber);
    var h = '<div class="a-stat"><span class="chip">📦 ' + offen.length + " verliehen</span>" + (zu.length ? '<span class="chip" style="color:var(--bad)">⏰ ' + zu.length + " überfällig</span>" : "") + "</div>";
    h += '<div class="tabs a-filter" role="tablist">' + [["offen", "Verliehen"], ["geliehen", "Ich habe geliehen"], ["zurueck", "Zurück"]].map(function (f) { return '<button type="button" data-f="' + f[0] + '" aria-selected="' + (D.filter === f[0]) + '">' + f[1] + "</button>"; }).join("") + "</div>";
    var l = D.dinge.filter(function (d) { return D.filter === "zurueck" ? d.zurueck : !d.zurueck && (D.filter === "geliehen" ? d.richtung === "von" : d.richtung !== "von"); });
    l.sort(function (a, b) { return (a.bis || "9") < (b.bis || "9") ? -1 : 1; });
    if (!l.length) h += '<p class="empty muted">' + (D.filter === "zurueck" ? "Noch nichts zurückbekommen." : "Hier ist nichts. Tippe auf „+ Verleihen“.") + "</p>";
    h += '<ul class="a-liste">' + l.map(function (d) {
      return '<li class="card' + (d.zurueck ? " a-zurueck" : "") + '" data-id="' + d.id + '">' + (d.foto ? '<img class="a-bild" src="' + d.foto + '" alt="">' : '<span class="a-bild" aria-hidden="true">📦</span>') +
        '<span class="a-t"><b>' + esc(d.was) + '</b><span class="muted">' + (d.richtung === "von" ? "von " : "an ") + esc(d.wer) + " · seit " + datum(d.seit) + "</span>" +
        (d.zurueck ? '<span class="muted">zurück am ' + datum(d.zurueck) + "</span>" : d.bis ? '<span class="' + (ueber(d) ? "a-ueber" : "muted") + '">' + (ueber(d) ? "⏰ überfällig seit " : "zurück bis ") + datum(d.bis) + "</span>" : "") + "</span></li>";
    }).join("") + "</ul>";
    h += '<button type="button" class="btn primary a-plus" id="neu">＋ Verleihen</button>';
    app.innerHTML = h;
    $$("[data-f]").forEach(function (b) { b.onclick = function () { D.filter = b.getAttribute("data-f"); sichern(); zeigen(); }; });
    $$("[data-id]").forEach(function (li) { li.onclick = function () { bearbeiten(D.dinge.filter(function (d) { return d.id === li.getAttribute("data-id"); })[0]); }; });
    $("#neu").onclick = function () { bearbeiten(null); };
  }
  function verkleinern(datei) {
    return new Promise(function (ok, nein) {
      var img = new Image(); img.onload = function () { var s = Math.min(1, 360 / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(img.src); ok(c.toDataURL("image/jpeg", .7)); };
      img.onerror = nein; img.src = URL.createObjectURL(datei);
    });
  }
  function bearbeiten(x) {
    var neu = !x; x = x || { id: KW.id(), was: "", wer: "", richtung: D.filter === "geliehen" ? "von" : "an", seit: heute(), bis: "", notiz: "", foto: "", zurueck: "" };
    var d = KWT.sheet('<h2>' + (neu ? "Etwas verleihen" : esc(x.was)) + '</h2>' +
      '<img class="a-foto" id="fv" alt="" ' + (x.foto ? 'src="' + x.foto + '"' : "hidden") + '><label class="btn" style="margin-bottom:12px">📷 Foto ' + (x.foto ? "ändern" : "machen") + '<input type="file" accept="image/*" capture="environment" id="ff" hidden></label>' +
      '<label class="field"><span>Was?</span><input class="inp" id="fw" value="' + esc(x.was) + '" placeholder="z. B. Harry Potter Band 3"></label>' +
      '<div class="row"><label class="field"><span>Richtung</span><select class="inp" id="fr"><option value="an"' + (x.richtung !== "von" ? " selected" : "") + '>Ich habe verliehen an</option><option value="von"' + (x.richtung === "von" ? " selected" : "") + '>Ich habe mir geliehen von</option></select></label><label class="field"><span>Person</span><input class="inp" id="fp" value="' + esc(x.wer) + '"></label></div>' +
      '<div class="row"><label class="field"><span>Seit</span><input class="inp" type="date" id="fs" value="' + x.seit + '"></label><label class="field"><span>Zurück bis (optional)</span><input class="inp" type="date" id="fb" value="' + (x.bis || "") + '"></label></div>' +
      '<label class="field"><span>Notiz</span><input class="inp" id="fn" value="' + esc(x.notiz || "") + '"></label>' +
      '<div class="sheet-foot">' + (neu ? "" : '<button class="btn danger" id="del">Löschen</button>' + (x.zurueck ? "" : '<button class="btn" id="erin">💬 Erinnern</button>')) + '<span class="sp"></span><button class="btn" data-x>Abbrechen</button>' + (!neu && !x.zurueck ? '<button class="btn" id="zur">✔ Zurück</button>' : "") + '<button class="btn primary" id="ok">Speichern</button></div>');
    var foto = x.foto;
    $("#ff", d).onchange = function () { var f = this.files[0]; if (!f) return; verkleinern(f).then(function (u) { foto = u; $("#fv", d).src = u; $("#fv", d).hidden = false; }); };
    function lesen() { x.was = $("#fw", d).value.trim(); x.wer = $("#fp", d).value.trim(); x.richtung = $("#fr", d).value; x.seit = $("#fs", d).value || heute(); x.bis = $("#fb", d).value; x.notiz = $("#fn", d).value.trim(); x.foto = foto; }
    $("#ok", d).onclick = function () {
      lesen(); if (!x.was || !x.wer) return KW.toast("Bitte „Was?“ und die Person ausfüllen.");
      if (neu) D.dinge.unshift(x);
      if (x.bis && !x.zurueck) KW.planerTermine([{ quelle: "ausleihe-" + x.id, titel: (x.richtung === "von" ? "Zurückgeben: " : "Zurückholen: ") + x.was + " (" + x.wer + ")", datum: x.bis, zeit: "", notiz: "Aus FIDELIA Ausleihe" }]);
      sichern(); d.close(); zeigen();
    };
    if ($("#zur", d)) $("#zur", d).onclick = function () { lesen(); x.zurueck = heute(); sichern(); d.close(); zeigen(); KW.toast("Super, wieder da! ✔"); };
    if ($("#del", d)) $("#del", d).onclick = function () { if (!confirm("Eintrag löschen?")) return; D.dinge.splice(D.dinge.indexOf(x), 1); sichern(); d.close(); zeigen(); };
    if ($("#erin", d)) $("#erin", d).onclick = function () { lesen(); var t = x.richtung === "von" ? "Hi " + x.wer + "! Ich hab noch dein(e) " + x.was + " – wann passt es dir, dass ich es zurückbringe?" : "Hi " + x.wer + "! Hast du noch mein(e) " + x.was + "? Kannst du es mir " + (x.bis ? "bis " + datum(x.bis) : "bald") + " zurückgeben? Danke! 😊"; KWT.teilen("Erinnerung", t); };
  }
  zeigen();
  KW.footer("ausleihe", function () { return D; }, function (d) { if (d && d.dinge) { D = d; sichern(); zeigen(); } });
})();
