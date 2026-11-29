// FIDELIA Abo-Check – Abos und Verträge mit Kosten, nächster Zahlung und Kündigungs-Erinnerung.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-abo";
  var D = KW.load(KEY, null) || { abos: [] };
  var sichern = function () { KW.save(KEY, D); };
  var INT = { m: ["monatlich", 1], q: ["alle 3 Monate", 3], h: ["halbjährlich", 6], j: ["jährlich", 12], w: ["wöchentlich", 12 / 52] };
  function euro(c) { return (Math.round(c) / 100).toFixed(2).replace(".", ",") + " €"; }
  function cent(t) { var n = parseFloat(String(t).replace(/\s|€/g, "").replace(",", ".")); return isFinite(n) ? Math.round(n * 100) : NaN; }
  function d2s(d) { return KW.ymd(d); }
  function s2d(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(s) { if (!s) return "–"; var p = s.split("-"); return p[2] + "." + p[1] + "." + p[0]; }
  function plusMonate(d, m) { var x = new Date(d); if (m < 1) { x.setDate(x.getDate() + 7); return x; } var t = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + m); x.setDate(Math.min(t, new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; }
  function naechsteZahlung(a) { if (!a.start) return null; var d = s2d(a.start), h = s2d(KW.today()), n = 0; while (d < h && n++ < 2000) d = plusMonate(d, INT[a.int][1]); return d; }
  function proMonat(a) { var m = INT[a.int][1]; return a.int === "w" ? a.preis * 52 / 12 : a.preis / m; }
  // Spätester Kündigungstag: Vertragsende minus Frist. Ohne festes Ende (monatlich kündbar) → nächste Zahlung minus Frist.
  function kuendigenBis(a) {
    var ende = a.ende ? s2d(a.ende) : naechsteZahlung(a); if (!ende) return null;
    var h = s2d(KW.today());
    if (a.ende) while (ende < h) ende = plusMonate(ende, a.verl || 12);
    var k = new Date(ende);
    if (a.fristE === "w") k.setDate(k.getDate() - 7 * (a.frist || 0));
    else { var t = k.getDate(); k.setDate(1); k.setMonth(k.getMonth() - (a.frist || 0)); k.setDate(Math.min(t, new Date(k.getFullYear(), k.getMonth() + 1, 0).getDate())); }
    return { bis: d2s(k), ende: d2s(ende) };
  }
  function tage(s) { return Math.round((s2d(s) - s2d(KW.today())) / 864e5); }
  function zeigen() {
    var m = 0; D.abos.forEach(function (a) { if (!a.gekuendigt) m += proMonat(a); });
    var h = '<div class="ab-summe"><div class="card"><small class="muted">pro Monat</small><b>' + euro(m) + '</b></div><div class="card"><small class="muted">pro Jahr</small><b>' + euro(m * 12) + "</b></div></div>";
    if (!D.abos.length) h += '<p class="empty muted">Noch keine Abos. Trag Streaming, Handyvertrag, Fitnessstudio, Zeitschriften … ein.</p>';
    var l = D.abos.slice().sort(function (a, b) { var g = (a.gekuendigt ? 1 : 0) - (b.gekuendigt ? 1 : 0); if (g) return g; var ka = kuendigenBis(a), kb = kuendigenBis(b), x = (ka && ka.bis) || "9", y = (kb && kb.bis) || "9"; return x < y ? -1 : x > y ? 1 : 0; });
    h += '<ul class="ab-liste">' + l.map(function (a) {
      var k = kuendigenBis(a), nz = naechsteZahlung(a), t = k ? tage(k.bis) : null;
      var kt = a.gekuendigt ? '<span class="muted">✔ gekündigt' + (k ? " – endet " + fmt(k.ende) : "") + "</span>" : k ? (t < 0 ? '<span class="muted">Kündigen geht jetzt erst wieder für die nächste Periode.</span>' : '<span class="' + (t <= 14 ? "ab-warn" : "muted") + '">Kündigen bis ' + fmt(k.bis) + " (noch " + t + " Tage)</span>") : "";
      return '<li class="card" data-id="' + a.id + '"' + (a.gekuendigt ? ' style="opacity:.6"' : "") + "><b>" + esc(a.name) + '</b><span class="p">' + euro(a.preis) + '</span><span class="muted">' + INT[a.int][0] + (nz ? " · nächste Zahlung " + fmt(d2s(nz)) : "") + '</span><span class="muted p">' + euro(proMonat(a)) + "/Monat</span><span class=\"k\">" + kt + "</span></li>";
    }).join("") + "</ul>";
    h += '<button type="button" class="btn primary ab-plus" id="neu">＋ Abo / Vertrag</button>';
    h += '<p class="muted ab-hinweis">Die App rechnet nur nach deinen Angaben. Was genau im Vertrag steht (Frist, Verlängerung), steht im Vertrag – im Zweifel nachlesen oder beim Anbieter fragen.</p>';
    app.innerHTML = h;
    $$("[data-id]").forEach(function (li) { li.onclick = function () { bearbeiten(D.abos.filter(function (a) { return a.id === li.getAttribute("data-id"); })[0]); }; });
    $("#neu").onclick = function () { bearbeiten(null); };
  }
  function ics(a, k) {
    var d = k.bis.replace(/-/g, ""), txt = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//OMNIVIA//Abo-Check//DE\r\nBEGIN:VEVENT\r\nUID:" + a.id + "@omnivia\r\nDTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z\r\nDTSTART;VALUE=DATE:" + d + "\r\nSUMMARY:Letzter Tag: " + a.name + " kündigen\r\nBEGIN:VALARM\r\nTRIGGER:-P7D\r\nACTION:DISPLAY\r\nDESCRIPTION:" + a.name + " kündigen\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR";
    var l = document.createElement("a"); l.href = URL.createObjectURL(new Blob([txt], { type: "text/calendar" })); l.download = "kuendigen-" + a.name.replace(/\W+/g, "-") + ".ics"; document.body.appendChild(l); l.click(); l.remove();
  }
  function bearbeiten(a) {
    var neu = !a; a = a || { id: KW.id(), name: "", preis: 999, int: "m", start: KW.today(), ende: "", verl: 1, frist: 1, fristE: "m", gekuendigt: false, notiz: "" };
    var d = KWT.sheet('<h2>' + (neu ? "Neues Abo" : esc(a.name)) + '</h2>' +
      '<label class="field"><span>Name</span><input class="inp" id="n" value="' + esc(a.name) + '" placeholder="z. B. Streaming, Handyvertrag"></label>' +
      '<div class="row"><label class="field"><span>Preis (€)</span><input class="inp" id="p" inputmode="decimal" value="' + (a.preis / 100).toFixed(2).replace(".", ",") + '"></label><label class="field"><span>Zahlung</span><select class="inp" id="i">' + Object.keys(INT).map(function (k) { return '<option value="' + k + '"' + (a.int === k ? " selected" : "") + ">" + INT[k][0] + "</option>"; }).join("") + "</select></label></div>" +
      '<div class="row"><label class="field"><span>Erste Zahlung / Start</span><input class="inp" type="date" id="s" value="' + a.start + '"></label><label class="field"><span>Mindestlaufzeit bis (leer = jederzeit)</span><input class="inp" type="date" id="e" value="' + (a.ende || "") + '"></label></div>' +
      '<div class="row"><label class="field"><span>Kündigungsfrist</span><input class="inp" id="f" inputmode="numeric" value="' + a.frist + '"></label><label class="field"><span>&nbsp;</span><select class="inp" id="fe"><option value="m"' + (a.fristE !== "w" ? " selected" : "") + '>Monate vorher</option><option value="w"' + (a.fristE === "w" ? " selected" : "") + '>Wochen vorher</option></select></label><label class="field"><span>Verlängert sich um (Monate)</span><input class="inp" id="v" inputmode="numeric" value="' + (a.verl || 1) + '"></label></div>' +
      '<label class="row" style="gap:8px;margin-bottom:12px"><input type="checkbox" id="g"' + (a.gekuendigt ? " checked" : "") + '> Schon gekündigt</label>' +
      '<div class="sheet-foot">' + (neu ? "" : '<button class="btn danger" id="del">Löschen</button><button class="btn" id="cal">📅 Erinnerung</button>') + '<span class="sp"></span><button class="btn" data-x>Abbrechen</button><button class="btn primary" id="ok">Speichern</button></div>');
    function lesen() { a.name = $("#n", d).value.trim(); a.preis = cent($("#p", d).value); a.int = $("#i", d).value; a.start = $("#s", d).value; a.ende = $("#e", d).value; a.frist = Math.max(0, parseInt($("#f", d).value, 10) || 0); a.fristE = $("#fe", d).value; a.verl = Math.max(1, parseInt($("#v", d).value, 10) || 1); a.gekuendigt = $("#g", d).checked; }
    $("#ok", d).onclick = function () {
      lesen(); if (!a.name) return KW.toast("Bitte einen Namen eingeben."); if (!(a.preis >= 0)) return KW.toast("Der Preis ist keine Zahl.");
      if (neu) D.abos.push(a);
      var k = kuendigenBis(a); if (k && !a.gekuendigt && tage(k.bis) >= 0) KW.planerTermine([{ quelle: "abo-" + a.id + "-" + k.bis, titel: "Letzter Tag: " + a.name + " kündigen", datum: k.bis, zeit: "", notiz: "Aus FIDELIA Abo-Check" }]);
      sichern(); d.close(); zeigen();
    };
    if ($("#del", d)) $("#del", d).onclick = function () { if (!confirm("Löschen?")) return; D.abos.splice(D.abos.indexOf(a), 1); sichern(); d.close(); zeigen(); };
    if ($("#cal", d)) $("#cal", d).onclick = function () { lesen(); var k = kuendigenBis(a); if (!k) return KW.toast("Bitte erst Start oder Laufzeit eintragen."); ics(a, k); };
  }
  zeigen();
  KW.footer("abo", function () { return D; }, function (d) { if (d && d.abos) { D = d; sichern(); zeigen(); } });
})();
