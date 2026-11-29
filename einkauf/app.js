// FIDELIA Einkauf – Einkaufslisten mit Abteilungen, teilen per Text, Link oder QR (ohne Server)
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-einkauf";
  var ABT = [["🥦 Obst & Gemüse", "apfel äpfel banane birne tomate gurke salat kartoffel zwiebel knoblauch paprika möhre karotte zitrone orange obst gemüse beeren trauben pilze lauch zucchini brokkoli avocado"],
    ["🥖 Brot & Backwaren", "brot brötchen toast brezel croissant kuchen semmel baguette"],
    ["🧀 Kühlregal", "milch käse joghurt butter quark sahne eier ei wurst schinken salami frischkäse margarine aufschnitt"],
    ["🥩 Fleisch & Fisch", "fleisch hack hähnchen huhn steak fisch lachs würstchen bratwurst schnitzel"],
    ["🍝 Vorrat", "nudeln reis mehl zucker salz öl essig tomatensoße soße müsli haferflocken konserve dose linsen bohnen gewürz pfeffer honig marmelade nutella kaffee tee"],
    ["🧊 Tiefkühl", "tk tiefkühl pizza eis pommes spinat erbsen"],
    ["🥤 Getränke", "wasser saft limo cola bier wein sprudel schorle getränk"],
    ["🍫 Süßes & Snacks", "schokolade chips kekse gummibärchen süßigkeiten snack nüsse"],
    ["🧴 Drogerie & Haushalt", "zahnpasta shampoo duschgel seife klopapier toilettenpapier küchenrolle spülmittel waschmittel müllbeutel taschentücher creme deo batterien"]];
  function abteilung(name) { var n = name.toLowerCase(); for (var i = 0; i < ABT.length; i++) { var w = ABT[i][1].split(" "); for (var j = 0; j < w.length; j++) if (n.indexOf(w[j]) >= 0) return i; } return ABT.length; }
  var D = KW.load(KEY, null) || { akt: "l1", listen: { l1: { id: "l1", name: "Wocheneinkauf", items: [] } }, oft: {} };
  var sichern = function () { KW.save(KEY, D); };
  var L = function () { return D.listen[D.akt]; };

  function zeigen() {
    var l = L(), namen = Object.keys(D.listen);
    var h = '<div class="e-kopf"><select class="inp" id="wahl" aria-label="Liste wählen">' + namen.map(function (k) { return '<option value="' + k + '"' + (k === D.akt ? " selected" : "") + ">" + esc(D.listen[k].name) + " (" + D.listen[k].items.filter(function (i) { return !i.ok; }).length + ")</option>"; }).join("") + '</select><button type="button" class="btn small" id="neuL" aria-label="Neue Liste">＋ Liste</button><button type="button" class="btn small" id="mehr" aria-label="Liste umbenennen oder löschen">⋯</button></div>';
    h += '<form class="e-add" id="add"><input class="inp" id="neu" placeholder="Was brauchst du? z. B. 2 Milch" autocomplete="off" aria-label="Neuer Eintrag"><button class="btn primary" aria-label="Hinzufügen">＋</button></form>';
    var oft = Object.keys(D.oft).sort(function (a, b) { return D.oft[b] - D.oft[a]; }).filter(function (n) { return !l.items.some(function (i) { return i.n.toLowerCase() === n && !i.ok; }); }).slice(0, 10);
    if (oft.length) h += '<div class="e-vor" aria-label="Oft gekauft">' + oft.map(function (n) { return '<button type="button" data-oft="' + esc(n) + '">+ ' + esc(n) + "</button>"; }).join("") + "</div>";
    if (!l.items.length) h += '<p class="empty muted">Die Liste ist leer. Schreib oben, was fehlt – die App sortiert es nach Abteilungen.</p>';
    var gruppen = {};
    l.items.forEach(function (it, i) { var a = it.ok ? 99 : abteilung(it.n); (gruppen[a] = gruppen[a] || []).push(i); });
    Object.keys(gruppen).map(Number).sort(function (a, b) { return a - b; }).forEach(function (a) {
      h += '<h3 class="e-abt">' + (a === 99 ? "✔ Im Wagen" : a === ABT.length ? "📦 Sonstiges" : ABT[a][0]) + '</h3><ul class="e-liste">';
      gruppen[a].forEach(function (i) { var it = l.items[i]; h += '<li class="' + (it.ok ? "ok" : "") + '"><input type="checkbox" data-i="' + i + '"' + (it.ok ? " checked" : "") + ' aria-label="' + esc(it.n) + ' abhaken"><span class="e-n" data-i="' + i + '">' + esc(it.n) + (it.m ? ' <span class="e-m">' + esc(it.m) + "</span>" : "") + '</span><button type="button" class="btn small" data-del="' + i + '" aria-label="' + esc(it.n) + ' löschen">✕</button></li>'; });
      h += "</ul>";
    });
    h += '<div class="e-unten"><button type="button" class="btn primary" id="teilen">📤 Liste schicken</button><button type="button" class="btn" id="fertig">Erledigtes entfernen</button></div>';
    app.innerHTML = h;
    $("#wahl").onchange = function () { D.akt = this.value; sichern(); zeigen(); };
    $("#neuL").onclick = function () { var n = prompt("Name der neuen Liste:", "Drogerie"); if (!n) return; var id = "l" + KW.id(); D.listen[id] = { id: id, name: n.trim(), items: [] }; D.akt = id; sichern(); zeigen(); };
    $("#mehr").onclick = function () { var d = KWT.sheet('<h2>' + esc(l.name) + '</h2><label class="field"><span>Name</span><input class="inp" id="ln" value="' + esc(l.name) + '"></label><div class="sheet-foot"><button class="btn danger" id="ld">Liste löschen</button><span class="sp"></span><button class="btn" data-x>Abbrechen</button><button class="btn primary" id="lo">Speichern</button></div>');
      $("#lo", d).onclick = function () { l.name = $("#ln", d).value.trim() || l.name; sichern(); d.close(); zeigen(); };
      $("#ld", d).onclick = function () { if (Object.keys(D.listen).length < 2) return KW.toast("Die letzte Liste bleibt."); if (!confirm("Liste löschen?")) return; delete D.listen[D.akt]; D.akt = Object.keys(D.listen)[0]; sichern(); d.close(); zeigen(); }; };
    $("#add").onsubmit = function (e) { e.preventDefault(); hinzu($("#neu").value); $("#neu").focus(); };
    $$("[data-oft]").forEach(function (b) { b.onclick = function () { hinzu(b.getAttribute("data-oft")); }; });
    $$("input[data-i]").forEach(function (c) { c.onchange = function () { var it = l.items[+c.getAttribute("data-i")]; it.ok = c.checked; sichern(); zeigen(); }; });
    $$(".e-n").forEach(function (s) { s.onclick = function () { var it = l.items[+s.getAttribute("data-i")]; var m = prompt("Menge oder Hinweis für „" + it.n + "“:", it.m || ""); if (m === null) return; it.m = m.trim(); sichern(); zeigen(); }; });
    $$("[data-del]").forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-del"), alt = l.items[i]; l.items.splice(i, 1); sichern(); zeigen(); KW.toast("Gelöscht.", "Rückgängig", function () { l.items.splice(i, 0, alt); sichern(); zeigen(); }); }; });
    $("#fertig").onclick = function () { var alt = l.items.slice(); l.items = l.items.filter(function (i) { return !i.ok; }); sichern(); zeigen(); KW.toast("Erledigtes entfernt.", "Rückgängig", function () { l.items = alt; sichern(); zeigen(); }); };
    $("#teilen").onclick = teilen;
  }
  function hinzu(text) {
    text = String(text || "").trim(); if (!text) return;
    var m = text.match(/^(\d+[.,]?\d*\s*(?:x|×|stk\.?|kg|g|l|ml|packung|pck\.?|flaschen?|dosen?)?)\s+(.+)$/i), n = text, menge = "";
    if (m) { menge = m[1]; n = m[2]; }
    n = n.charAt(0).toUpperCase() + n.slice(1);
    var l = L(); var da = l.items.filter(function (i) { return i.n.toLowerCase() === n.toLowerCase() && !i.ok; })[0];
    if (da) { if (menge) da.m = menge; } else l.items.push({ n: n, m: menge, ok: false });
    D.oft[n.toLowerCase()] = (D.oft[n.toLowerCase()] || 0) + 1;
    sichern(); zeigen();
  }
  function teilen() {
    var l = L(), offen = l.items.filter(function (i) { return !i.ok; });
    var text = "🛒 " + l.name + "\n" + offen.map(function (i) { return "☐ " + (i.m ? i.m + " " : "") + i.n; }).join("\n");
    KWT.link("l", { n: l.name, i: offen.map(function (i) { return [i.n, i.m || ""]; }) }).then(function (url) {
      var d = KWT.sheet('<h2>Liste schicken</h2><p class="muted">Als Text in jeden Messenger, oder als Link/QR-Code: Wer ihn öffnet, kann die Liste in seine App übernehmen.</p><div class="e-qr" id="qr"></div><div class="sheet-foot"><button class="btn" data-x>Schließen</button><button class="btn" id="tx">Nur Text</button><button class="btn primary" id="lk">Link schicken</button></div>');
      KWT.qr($("#qr", d), url);
      $("#tx", d).onclick = function () { KWT.teilen(l.name, text); };
      $("#lk", d).onclick = function () { KWT.teilen(l.name, "🛒 Einkaufsliste „" + l.name + "“ – tippe auf den Link, um sie zu übernehmen:", url); };
    });
  }
  // Liste aus Link übernehmen
  var p = KWT.ausLink("l");
  if (p) p.then(function (o) {
    history.replaceState(null, "", location.pathname);
    var d = KWT.sheet('<h2>Liste empfangen</h2><p><b>' + esc(o.n) + "</b> mit " + o.i.length + ' Einträgen.</p><div class="sheet-foot"><button class="btn" data-x>Nein danke</button><button class="btn primary" id="ub">Übernehmen</button></div>');
    $("#ub", d).onclick = function () { var id = "l" + KW.id(); D.listen[id] = { id: id, name: o.n, items: o.i.map(function (x) { return { n: x[0], m: x[1], ok: false }; }) }; D.akt = id; sichern(); d.close(); zeigen(); KW.toast("Liste übernommen."); };
  }).catch(function () { KW.toast("Der Link ist kaputt."); });
  zeigen();
  KW.footer("einkauf", function () { return D; }, function (d) { if (d && d.listen) { D = d; sichern(); zeigen(); } });
})();
