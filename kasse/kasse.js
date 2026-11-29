// FIDELIA Kasse – einfache Offline-Kasse für Vereinsfeste, Schulfeste und Flohmärkte.
// Alles bleibt auf dem Gerät (localStorage „kw-kasse“). Geld wird immer in Cent gerechnet.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-kasse";
  var FARBEN = ["#c2410c", "#b91c1c", "#a16207", "#15803d", "#0e7490", "#1d4ed8", "#7e22ce", "#be185d", "#475569"];
  var SCHEINE = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];

  /* ---------- Vorlagen ---------- */
  function a(name, emoji, preis, pfand, farbe, frei) { return { id: KW.id(), name: name, emoji: emoji, preis: preis, pfand: pfand || 0, farbe: farbe, bestand: null, frei: !!frei }; }
  var VORLAGEN = {
    verein: { name: "Vereinsfest", artikel: function () { return [a("Bratwurst", "🌭", 300, 0, FARBEN[0]), a("Pommes", "🍟", 250, 0, FARBEN[2]), a("Steak im Brot", "🥩", 450, 0, FARBEN[1]), a("Kuchen", "🍰", 150, 0, FARBEN[7]), a("Kaffee", "☕", 150, 0, FARBEN[8]), a("Limo", "🥤", 200, 100, FARBEN[4]), a("Wasser", "💧", 150, 100, FARBEN[5]), a("Apfelschorle", "🍎", 200, 100, FARBEN[3])]; } },
    schule: { name: "Schulfest / Kuchenverkauf", artikel: function () { return [a("Kuchen", "🍰", 100, 0, FARBEN[7]), a("Muffin", "🧁", 100, 0, FARBEN[6]), a("Waffel", "🧇", 150, 0, FARBEN[2]), a("Brezel", "🥨", 100, 0, FARBEN[0]), a("Saft", "🧃", 100, 0, FARBEN[3]), a("Kaffee", "☕", 100, 0, FARBEN[8]), a("Losnummer", "🎟️", 50, 0, FARBEN[5])]; } },
    flohmarkt: { name: "Flohmarkt", artikel: function () { return [a("Freier Betrag", "✏️", 0, 0, FARBEN[5], true), a("Buch", "📚", 100, 0, FARBEN[2]), a("Spiel", "🎲", 300, 0, FARBEN[3]), a("Kleidung", "👕", 200, 0, FARBEN[6]), a("Kleinkram", "🧸", 50, 0, FARBEN[7])]; } },
    leer: { name: "Leer anfangen", artikel: function () { return [a("Freier Betrag", "✏️", 0, 0, FARBEN[5], true)]; } }
  };

  /* ---------- Daten ---------- */
  var K = KW.load(KEY, null);
  if (!K) K = { artikel: VORLAGEN.verein.artikel(), fest: { name: "Sommerfest", start: new Date().toISOString(), wechselgeld: 5000 }, pfandBetrag: 100, verkaeufe: [], bon: [], archiv: [], ton: true, pin: "", kartenzahlung: true };
  var sichern = function () { KW.save(KEY, K); };
  var tab = "kasse", entsperrt = false;

  /* ---------- Helfer ---------- */
  function euro(c) { var neg = c < 0; c = Math.abs(Math.round(c)); var s = Math.floor(c / 100) + "," + ("0" + (c % 100)).slice(-2) + " €"; return (neg ? "−" : "") + s.replace(/\B(?=(\d{3})+(?!\d))/, "."); }
  function centAus(text) { var t = String(text || "").replace(/€|\s/g, "").replace(/\./g, "").replace(",", "."); var n = parseFloat(t); return isFinite(n) ? Math.round(n * 100) : NaN; }
  function zahl(text) { return String(text).replace(".", ","); }
  function inEuroFeld(c) { return c ? zahl((c / 100).toFixed(2)) : ""; }
  function artikelVon(id) { for (var i = 0; i < K.artikel.length; i++) if (K.artikel[i].id === id) return K.artikel[i]; return null; }
  function uhr(iso) { var d = new Date(iso); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function datum(iso) { var d = new Date(iso); return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" }); }
  function stueckelung(c) {
    var out = [];
    SCHEINE.forEach(function (s) { var n = Math.floor(c / s); if (n > 0) { out.push(n + " × " + (s >= 100 ? (s / 100) + " €" : s + " ct")); c -= n * s; } });
    return out;
  }
  var ac = null;
  function ton(f, d) { if (!K.ton) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); var o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.18, ac.currentTime); g.gain.exponentialRampToValueAtTime(.001, ac.currentTime + d); o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + d); } catch (e) {} }
  function kling() { ton(1320, .12); setTimeout(function () { ton(1760, .25); }, 90); }
  function gesperrt() { return K.pin && !entsperrt; }
  function sheet(html, onOpen) {
    var d = document.createElement("dialog"); d.className = "sheet";
    d.innerHTML = '<div class="sheet-in">' + html + "</div>";
    document.body.appendChild(d);
    d.addEventListener("close", function () { d.remove(); });
    d.showModal(); if (onOpen) onOpen(d);
    return d;
  }
  function pinFragen(weiter) {
    if (!gesperrt()) return weiter();
    var d = sheet('<h2>🔒 Gesperrt</h2><p class="muted">Dieser Bereich ist für Helfer gesperrt. Gib die PIN ein.</p><input class="inp" id="pinIn" inputmode="numeric" type="password" autocomplete="off" aria-label="PIN"><div class="sheet-foot"><button class="btn" data-x>Abbrechen</button><button class="btn primary" data-ok>Entsperren</button></div>', function (d) { $("#pinIn", d).focus(); });
    $("[data-x]", d).onclick = function () { d.close(); };
    var ok = function () { if ($("#pinIn", d).value === K.pin) { entsperrt = true; d.close(); weiter(); } else { KW.toast("PIN stimmt nicht."); $("#pinIn", d).value = ""; } };
    $("[data-ok]", d).onclick = ok; $("#pinIn", d).onkeydown = function (e) { if (e.key === "Enter") ok(); };
  }

  /* ---------- Bon ---------- */
  function bonSumme() { var s = 0, n = 0; K.bon.forEach(function (p) { s += (p.preis + p.pfand) * p.menge; n += p.menge > 0 ? p.menge : 0; }); return { summe: s, anzahl: n }; }
  function inBon(art, preis) {
    if (art.bestand !== null && art.bestand !== undefined) {
      var schon = 0; K.bon.forEach(function (p) { if (p.art === art.id) schon += p.menge; });
      if (schon >= art.bestand) { KW.toast(art.name + " ist ausverkauft."); return; }
    }
    var pos = null;
    if (!art.frei) K.bon.forEach(function (p) { if (p.art === art.id) pos = p; });
    if (pos) pos.menge++;
    else K.bon.push({ art: art.id, name: art.name, emoji: art.emoji, preis: art.frei ? preis : art.preis, pfand: art.pfand || 0, menge: 1 });
    ton(880, .06); sichern(); kasse();
  }
  function pfandZurueck() {
    var pos = null; K.bon.forEach(function (p) { if (p.art === "pfand") pos = p; });
    if (pos) pos.menge++; else K.bon.push({ art: "pfand", name: "Pfand zurück", emoji: "♻️", preis: 0, pfand: -K.pfandBetrag, menge: 1 });
    ton(660, .06); sichern(); kasse();
  }
  function freierBetrag(art) {
    var d = sheet('<h2>' + esc(art.emoji + " " + art.name) + '</h2><p class="muted">Wie viel kostet es?</p><div class="k-anzeige" id="fbA">0,00 €</div><div class="k-tasten" id="fbT"></div><div class="sheet-foot"><button class="btn" data-x>Abbrechen</button><button class="btn primary" data-ok>In den Bon</button></div>');
    var c = 0, T = $("#fbT", d);
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "00", "0", "⌫"].forEach(function (k) { var b = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = k; b.setAttribute("aria-label", k === "⌫" ? "Löschen" : k); b.onclick = function () { if (k === "⌫") c = Math.floor(c / 10); else if (k === "00") c = c * 100; else c = c * 10 + Number(k); c = Math.min(c, 9999999); $("#fbA", d).textContent = euro(c); }; T.appendChild(b); });
    $("[data-x]", d).onclick = function () { d.close(); };
    $("[data-ok]", d).onclick = function () { if (c <= 0) return KW.toast("Bitte einen Betrag eingeben."); d.close(); inBon(art, c); };
  }

  /* ---------- Bezahlen ---------- */
  function bezahlen() {
    var s = bonSumme().summe;
    if (!K.bon.length) return KW.toast("Der Bon ist noch leer.");
    if (s <= 0) { // nur Pfand-Rückgabe o. ä. → auszahlen
      var d0 = sheet('<h2>Auszahlen</h2><div class="k-gross k-rueck">' + euro(-s) + '</div><p class="muted">Gib dem Kunden diesen Betrag zurück' + (s < 0 ? ": " + esc(stueckelung(-s).join(", ")) : "") + '.</p><div class="sheet-foot"><button class="btn" data-x>Zurück</button><button class="btn primary" data-ok>✔ Erledigt</button></div>');
      $("[data-x]", d0).onclick = function () { d0.close(); };
      $("[data-ok]", d0).onclick = function () { abschliessen("bar", 0, s); d0.close(); };
      return;
    }
    var gegeben = 0;
    var knoepfe = [5000, 2000, 1000, 500, 200, 100, 50, 20, 10];
    var d = sheet('<h2>Bezahlen</h2><div class="k-zeile"><span>Zu zahlen</span><b class="k-gross" id="bzS">' + euro(s) + '</b></div>' +
      '<div class="k-zeile"><span>Gegeben</span><b id="bzG">' + euro(0) + '</b></div>' +
      '<div class="k-geld" id="bzK"></div>' +
      '<div class="row" style="margin:8px 0"><button type="button" class="btn" id="bzPass">Passend</button><button type="button" class="btn" id="bzNull">Gegeben zurücksetzen</button>' + (K.kartenzahlung ? '<button type="button" class="btn" id="bzKarte">📱 Mit Karte / digital</button>' : "") + '</div>' +
      '<div class="k-rueckbox" id="bzR" aria-live="polite"></div>' +
      '<div class="sheet-foot"><button class="btn" data-x>Zurück zum Bon</button><span class="sp"></span><button class="btn primary k-fertig" data-ok disabled>✔ Fertig</button></div>');
    var K2 = $("#bzK", d);
    knoepfe.forEach(function (c) { var b = document.createElement("button"); b.type = "button"; b.className = "k-schein" + (c >= 500 ? " schein" : " muenze"); b.textContent = c >= 100 ? (c / 100) + " €" : c + " ct"; b.setAttribute("aria-label", (c >= 100 ? (c / 100) + " Euro" : c + " Cent") + " gegeben"); b.onclick = function () { gegeben += c; ton(990, .05); zeigen(); }; K2.appendChild(b); });
    function zeigen() {
      $("#bzG", d).textContent = euro(gegeben);
      var r = gegeben - s, box = $("#bzR", d), ok = $("[data-ok]", d);
      if (gegeben === 0) { box.className = "k-rueckbox"; box.innerHTML = '<span class="muted">Tippe auf das Geld, das du bekommst.</span>'; ok.disabled = true; return; }
      if (r < 0) { box.className = "k-rueckbox fehlt"; box.innerHTML = "Es fehlen noch <b>" + euro(-r) + "</b>"; ok.disabled = true; return; }
      box.className = "k-rueckbox gut"; box.innerHTML = '<span>Rückgeld</span><b class="k-gross">' + euro(r) + "</b>" + (r ? '<small>' + esc(stueckelung(r).join(" · ")) + "</small>" : "<small>Passt genau!</small>");
      ok.disabled = false;
    }
    zeigen();
    $("#bzPass", d).onclick = function () { gegeben = s; zeigen(); };
    $("#bzNull", d).onclick = function () { gegeben = 0; zeigen(); };
    if ($("#bzKarte", d)) $("#bzKarte", d).onclick = function () { abschliessen("karte", s, s); d.close(); };
    $("[data-x]", d).onclick = function () { d.close(); };
    $("[data-ok]", d).onclick = function () { abschliessen("bar", gegeben, s); d.close(); };
  }
  function abschliessen(artZ, gegeben, summe) {
    var v = { id: KW.id(), t: new Date().toISOString(), art: artZ, pos: K.bon.map(function (p) { return { art: p.art, name: p.name, preis: p.preis, pfand: p.pfand, menge: p.menge }; }), summe: summe, gegeben: gegeben, rueck: Math.max(0, gegeben - summe) };
    K.verkaeufe.push(v);
    K.bon.forEach(function (p) { var ar = artikelVon(p.art); if (ar && ar.bestand !== null && ar.bestand !== undefined) ar.bestand = Math.max(0, ar.bestand - p.menge); });
    K.bon = []; sichern(); kling();
    KW.toast("Verkauf gebucht: " + euro(summe), "Rückgängig", function () { storno(v.id, true); });
    render();
  }
  function storno(id, still) {
    var v = null; K.verkaeufe.forEach(function (x) { if (x.id === id) v = x; });
    if (!v || v.storno) return;
    v.storno = true;
    v.pos.forEach(function (p) { var ar = artikelVon(p.art); if (ar && ar.bestand !== null && ar.bestand !== undefined) ar.bestand += p.menge; });
    sichern(); if (!still) KW.toast("Verkauf storniert."); render();
  }

  /* ---------- Ansichten ---------- */
  function kasse() {
    var hatPfand = K.artikel.some(function (x) { return x.pfand > 0; });
    var b = bonSumme();
    var h = '<div class="k-kopf"><b>' + esc(K.fest.name) + '</b><span class="muted">' + K.verkaeufe.filter(function (v) { return !v.storno; }).length + " Verkäufe</span></div>";
    h += '<div class="k-grid">';
    K.artikel.forEach(function (x) {
      var aus = x.bestand !== null && x.bestand !== undefined && x.bestand <= 0;
      h += '<button type="button" class="k-art' + (aus ? " aus" : "") + '" data-a="' + x.id + '" style="--f:' + x.farbe + '" aria-label="' + esc(x.name + (x.frei ? ", Betrag eingeben" : ", " + euro(x.preis) + (x.pfand ? " plus " + euro(x.pfand) + " Pfand" : ""))) + '"' + (aus ? " disabled" : "") + ">" +
        '<span class="k-emo" aria-hidden="true">' + esc(x.emoji || "🏷️") + "</span><span class=\"k-name\">" + esc(x.name) + '</span><span class="k-preis">' + (x.frei ? "Betrag …" : euro(x.preis)) + "</span>" +
        (x.pfand ? '<span class="k-pfand">+ ' + euro(x.pfand) + " Pfand</span>" : "") +
        (x.bestand !== null && x.bestand !== undefined ? '<span class="k-bestand">' + (aus ? "ausverkauft" : "noch " + x.bestand) + "</span>" : "") + "</button>";
    });
    if (hatPfand) h += '<button type="button" class="k-art k-pfandrueck" id="pfandR" style="--f:#334155" aria-label="Pfand zurückgeben, ' + euro(K.pfandBetrag) + '"><span class="k-emo" aria-hidden="true">♻️</span><span class="k-name">Pfand zurück</span><span class="k-preis">− ' + euro(K.pfandBetrag) + "</span></button>";
    h += "</div>";
    h += '<section class="card k-bon" aria-label="Aktueller Bon"><h2>Bon</h2>';
    if (!K.bon.length) h += '<p class="muted" style="margin:0">Noch nichts drin – tippe oben auf die Artikel.</p>';
    else {
      h += '<ul class="k-pos">';
      K.bon.forEach(function (p, i) {
        h += '<li><span class="k-pn">' + esc((p.emoji ? p.emoji + " " : "") + p.name) + (p.pfand > 0 ? ' <small class="muted">inkl. ' + euro(p.pfand) + " Pfand</small>" : "") + '</span><span class="k-mg"><button type="button" class="btn small" data-m="-" data-i="' + i + '" aria-label="Eins weniger ' + esc(p.name) + '">−</button><b>' + p.menge + '</b><button type="button" class="btn small" data-m="+" data-i="' + i + '" aria-label="Eins mehr ' + esc(p.name) + '">+</button></span><span class="k-pe">' + euro((p.preis + p.pfand) * p.menge) + "</span></li>";
      });
      h += "</ul>";
      h += '<button type="button" class="btn small danger" id="bonLeer">Bon leeren</button>';
    }
    h += "</section>";
    h += '<div class="k-leiste"><div><small>' + b.anzahl + " Artikel</small><b>" + euro(b.summe) + '</b></div><button type="button" class="btn primary k-zahlen" id="zahlen"' + (K.bon.length ? "" : " disabled") + ">💶 Bezahlen</button></div>";
    app.innerHTML = h;
    $$(".k-art[data-a]").forEach(function (el) { el.onclick = function () { var ar = artikelVon(el.getAttribute("data-a")); if (!ar) return; if (ar.frei) freierBetrag(ar); else inBon(ar); }; });
    if ($("#pfandR")) $("#pfandR").onclick = pfandZurueck;
    $$("[data-m]").forEach(function (el) { el.onclick = function () { var p = K.bon[+el.getAttribute("data-i")]; if (!p) return; if (el.getAttribute("data-m") === "+") { var ar = artikelVon(p.art); if (ar && ar.frei) return KW.toast("Freien Betrag bitte neu eintippen."); if (ar) return inBon(ar); p.menge++; } else { p.menge--; if (p.menge <= 0) K.bon.splice(K.bon.indexOf(p), 1); } sichern(); kasse(); }; });
    if ($("#bonLeer")) $("#bonLeer").onclick = function () { var alt = K.bon.slice(); K.bon = []; sichern(); kasse(); KW.toast("Bon geleert.", "Rückgängig", function () { K.bon = alt; sichern(); kasse(); }); };
    $("#zahlen").onclick = bezahlen;
  }

  function artikelListe() {
    var h = '<p class="muted">Lege fest, was du verkaufst. Die Knöpfe erscheinen in dieser Reihenfolge in der Kasse.</p><ul class="k-alist">';
    K.artikel.forEach(function (x, i) {
      h += '<li class="card"><span class="k-dot" style="background:' + x.farbe + '" aria-hidden="true">' + esc(x.emoji || "") + '</span><span class="k-an"><b>' + esc(x.name) + "</b><small class=\"muted\">" + (x.frei ? "freier Betrag" : euro(x.preis)) + (x.pfand ? " + " + euro(x.pfand) + " Pfand" : "") + (x.bestand !== null && x.bestand !== undefined ? " · Bestand " + x.bestand : "") + "</small></span>" +
        '<button type="button" class="btn small" data-hoch="' + i + '" aria-label="' + esc(x.name) + ' nach oben"' + (i ? "" : " disabled") + '>↑</button><button type="button" class="btn small" data-edit="' + i + '">Ändern</button></li>';
    });
    h += '</ul><div class="row" style="margin-top:12px"><button type="button" class="btn primary" id="neuArt">+ Artikel</button><button type="button" class="btn" id="vorlage">Vorlage laden</button></div>';
    app.innerHTML = h;
    $$("[data-hoch]").forEach(function (el) { el.onclick = function () { var i = +el.getAttribute("data-hoch"); var t = K.artikel[i]; K.artikel[i] = K.artikel[i - 1]; K.artikel[i - 1] = t; sichern(); artikelListe(); }; });
    $$("[data-edit]").forEach(function (el) { el.onclick = function () { bearbeiten(K.artikel[+el.getAttribute("data-edit")]); }; });
    $("#neuArt").onclick = function () { bearbeiten(null); };
    $("#vorlage").onclick = vorlageWaehlen;
  }
  function bearbeiten(x) {
    var neu = !x; x = x || { id: KW.id(), name: "", emoji: "🏷️", preis: 100, pfand: 0, farbe: FARBEN[(K.artikel.length) % FARBEN.length], bestand: null, frei: false };
    var farben = FARBEN.map(function (f) { return '<button type="button" class="k-farbe" data-f="' + f + '" style="background:' + f + '" aria-label="Farbe ' + f + '" aria-pressed="' + (f === x.farbe) + '"></button>'; }).join("");
    var d = sheet('<h2>' + (neu ? "Neuer Artikel" : "Artikel ändern") + '</h2>' +
      '<div class="row"><label class="field" style="max-width:90px"><span>Symbol</span><input class="inp" id="eE" maxlength="4" value="' + esc(x.emoji || "") + '"></label><label class="field"><span>Name</span><input class="inp" id="eN" maxlength="24" value="' + esc(x.name) + '"></label></div>' +
      '<label class="row" style="gap:8px;margin-bottom:10px"><input type="checkbox" id="eFrei"' + (x.frei ? " checked" : "") + '> Freier Betrag (Preis wird beim Verkaufen eingetippt, z. B. Flohmarkt)</label>' +
      '<div class="row" id="ePreise"><label class="field"><span>Preis in €</span><input class="inp" id="eP" inputmode="decimal" value="' + inEuroFeld(x.preis) + '"></label><label class="field"><span>Pfand in € (0 = keins)</span><input class="inp" id="ePf" inputmode="decimal" value="' + inEuroFeld(x.pfand) + '"></label></div>' +
      '<label class="field"><span>Bestand (leer = unbegrenzt)</span><input class="inp" id="eB" inputmode="numeric" value="' + (x.bestand !== null && x.bestand !== undefined ? x.bestand : "") + '"></label>' +
      '<div class="field"><span>Farbe</span><div class="k-farben">' + farben + "</div></div>" +
      '<div class="sheet-foot">' + (neu ? "" : '<button type="button" class="btn danger" data-del>Löschen</button>') + '<span class="sp"></span><button type="button" class="btn" data-x>Abbrechen</button><button type="button" class="btn primary" data-ok>Speichern</button></div>');
    var farbe = x.farbe;
    $$(".k-farbe", d).forEach(function (b) { b.onclick = function () { farbe = b.getAttribute("data-f"); $$(".k-farbe", d).forEach(function (c) { c.setAttribute("aria-pressed", c === b); }); }; });
    var frei = function () { $("#ePreise", d).style.display = $("#eFrei", d).checked ? "none" : ""; }; $("#eFrei", d).onchange = frei; frei();
    $("[data-x]", d).onclick = function () { d.close(); };
    if ($("[data-del]", d)) $("[data-del]", d).onclick = function () { var i = K.artikel.indexOf(x); K.artikel.splice(i, 1); sichern(); d.close(); artikelListe(); KW.toast("Artikel gelöscht.", "Rückgängig", function () { K.artikel.splice(i, 0, x); sichern(); artikelListe(); }); };
    $("[data-ok]", d).onclick = function () {
      var name = $("#eN", d).value.trim(); if (!name) return KW.toast("Bitte einen Namen eingeben.");
      var isFrei = $("#eFrei", d).checked, p = isFrei ? 0 : centAus($("#eP", d).value), pf = isFrei ? 0 : (centAus($("#ePf", d).value) || 0);
      if (!isFrei && !(p >= 0)) return KW.toast("Der Preis ist keine Zahl.");
      if (!(pf >= 0)) return KW.toast("Das Pfand ist keine Zahl.");
      var bs = $("#eB", d).value.trim(), bn = bs === "" ? null : parseInt(bs, 10);
      if (bs !== "" && !(bn >= 0)) return KW.toast("Der Bestand ist keine Zahl.");
      x.name = name; x.emoji = $("#eE", d).value.trim(); x.frei = isFrei; x.preis = p; x.pfand = pf; x.bestand = bn; x.farbe = farbe;
      if (neu) K.artikel.push(x);
      sichern(); d.close(); artikelListe();
    };
  }
  function vorlageWaehlen() {
    var d = sheet('<h2>Vorlage laden</h2><p class="muted">Ersetzt deine jetzigen Artikel. Preise kannst du danach anpassen.</p><div class="k-vorlagen">' +
      Object.keys(VORLAGEN).map(function (k) { return '<button type="button" class="btn" data-v="' + k + '">' + esc(VORLAGEN[k].name) + "</button>"; }).join("") + '</div><div class="sheet-foot"><button class="btn" data-x>Abbrechen</button></div>');
    $("[data-x]", d).onclick = function () { d.close(); };
    $$("[data-v]", d).forEach(function (b) { b.onclick = function () { var alt = K.artikel; K.artikel = VORLAGEN[b.getAttribute("data-v")].artikel(); K.bon = []; sichern(); d.close(); artikelListe(); KW.toast("Vorlage geladen.", "Rückgängig", function () { K.artikel = alt; sichern(); artikelListe(); }); }; });
  }

  function auswertung(liste) {
    var r = { umsatz: 0, bar: 0, karte: 0, pfandEin: 0, pfandAus: 0, anzahl: 0, art: {} };
    liste.forEach(function (v) {
      if (v.storno) return;
      r.anzahl++;
      if (v.art === "karte") r.karte += v.summe; else r.bar += v.summe;
      v.pos.forEach(function (p) {
        if (p.pfand > 0) r.pfandEin += p.pfand * p.menge; else if (p.pfand < 0) r.pfandAus += -p.pfand * p.menge;
        if (p.art === "pfand") return;
        r.umsatz += p.preis * p.menge;
        var k = p.name; r.art[k] = r.art[k] || { menge: 0, summe: 0 }; r.art[k].menge += p.menge; r.art[k].summe += p.preis * p.menge;
      });
    });
    return r;
  }
  function abrechnung() {
    var r = auswertung(K.verkaeufe), soll = K.fest.wechselgeld + r.bar;
    var namen = Object.keys(r.art).sort(function (x, y) { return r.art[y].summe - r.art[x].summe; });
    var h = '<div class="k-druckkopf"><h2>' + esc(K.fest.name) + '</h2><p class="muted">seit ' + datum(K.fest.start) + ", " + uhr(K.fest.start) + " Uhr</p></div>";
    h += '<div class="k-kacheln"><div class="card"><small>Umsatz (ohne Pfand)</small><b>' + euro(r.umsatz) + '</b></div><div class="card"><small>Verkäufe</small><b>' + r.anzahl + '</b></div><div class="card"><small>Pfand eingenommen / zurück</small><b>' + euro(r.pfandEin) + " / " + euro(r.pfandAus) + '</b></div><div class="card"><small>Bar · Karte</small><b>' + euro(r.bar) + " · " + euro(r.karte) + "</b></div></div>";
    h += '<section class="card k-sec"><h3>Pro Artikel</h3>' + (namen.length ? '<table class="k-tab"><thead><tr><th>Artikel</th><th>Stück</th><th>Summe</th></tr></thead><tbody>' + namen.map(function (n) { return "<tr><td>" + esc(n) + "</td><td>" + r.art[n].menge + "</td><td>" + euro(r.art[n].summe) + "</td></tr>"; }).join("") + "</tbody></table>" : '<p class="muted">Noch nichts verkauft.</p>') + "</section>";
    h += '<section class="card k-sec"><h3>Kassensturz</h3><p class="muted" style="margin-top:0">So viel Bargeld sollte in der Kasse sein: Wechselgeld ' + euro(K.fest.wechselgeld) + " + Bar-Einnahmen " + euro(r.bar) + ' = <b>' + euro(soll) + '</b>.</p><p class="muted">Zähl das Geld und trag ein, wie viele Scheine und Münzen du hast:</p><div class="k-zaehl">' +
      SCHEINE.map(function (s) { return '<label><span>' + (s >= 100 ? (s / 100) + " €" : s + " ct") + '</span><input class="inp" inputmode="numeric" data-s="' + s + '" aria-label="Anzahl ' + (s >= 100 ? (s / 100) + " Euro" : s + " Cent") + '"></label>'; }).join("") + '</div><div class="k-rueckbox" id="kzErg" aria-live="polite"></div></section>';
    h += '<section class="card k-sec"><h3>Letzte Verkäufe</h3>';
    var letzte = K.verkaeufe.slice(-40).reverse();
    h += letzte.length ? '<ul class="k-vlist">' + letzte.map(function (v) { return '<li class="' + (v.storno ? "storno" : "") + '"><span>' + uhr(v.t) + "</span><span>" + esc(v.pos.map(function (p) { return p.menge + "× " + p.name; }).join(", ")) + "</span><b>" + euro(v.summe) + (v.art === "karte" ? " 📱" : "") + "</b>" + (v.storno ? "<small>storniert</small>" : '<button type="button" class="btn small" data-st="' + v.id + '">Stornieren</button>') + "</li>"; }).join("") + "</ul>" : '<p class="muted">Noch keine Verkäufe.</p>';
    h += "</section>";
    h += '<div class="row k-aktionen"><button type="button" class="btn" id="druck">🖨️ Drucken</button><button type="button" class="btn" id="csv">⬇️ Als Tabelle (CSV)</button><button type="button" class="btn danger" id="fertig">Fest abschließen</button></div>';
    if (K.archiv.length) h += '<section class="card k-sec"><h3>Frühere Feste</h3><ul class="k-vlist">' + K.archiv.slice().reverse().map(function (f) { return "<li><span>" + datum(f.start) + "</span><span>" + esc(f.name) + " · " + f.anzahl + " Verkäufe</span><b>" + euro(f.umsatz) + "</b></li>"; }).join("") + "</ul></section>";
    app.innerHTML = h;
    var zaehl = function () {
      var ist = 0, leer = true;
      $$("[data-s]").forEach(function (i) { var n = parseInt(i.value, 10); if (n > 0) { ist += n * +i.getAttribute("data-s"); leer = false; } });
      var box = $("#kzErg"); if (leer) { box.className = "k-rueckbox"; box.innerHTML = ""; return; }
      var diff = ist - soll;
      box.className = "k-rueckbox " + (diff === 0 ? "gut" : "fehlt");
      box.innerHTML = "Gezählt: <b>" + euro(ist) + "</b> · " + (diff === 0 ? "Stimmt genau! 🎉" : diff > 0 ? "Es ist " + euro(diff) + " zu viel drin." : "Es fehlen " + euro(-diff) + ".");
    };
    $$("[data-s]").forEach(function (i) { i.oninput = zaehl; });
    $$("[data-st]").forEach(function (b) { b.onclick = function () { pinFragen(function () { if (confirm("Diesen Verkauf wirklich stornieren?")) storno(b.getAttribute("data-st")); }); }; });
    $("#druck").onclick = function () { window.print(); };
    $("#csv").onclick = function () {
      var z = [["Zeit", "Artikel", "Menge", "Einzelpreis", "Pfand", "Zahlart", "Storniert"]];
      K.verkaeufe.forEach(function (v) { v.pos.forEach(function (p) { z.push([new Date(v.t).toLocaleString("de-DE"), p.name, p.menge, inEuroFeld(p.preis) || "0", inEuroFeld(p.pfand) || "0", v.art === "karte" ? "Karte" : "Bar", v.storno ? "ja" : ""]); }); });
      var csv = "﻿" + z.map(function (r) { return r.map(function (c) { c = String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(";"); }).join("\r\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "kasse-" + K.fest.name.replace(/[^\wäöüÄÖÜß-]+/g, "-") + ".csv"; document.body.appendChild(a); a.click(); a.remove();
    };
    $("#fertig").onclick = function () {
      pinFragen(function () {
        if (!confirm("Fest abschließen? Die Verkäufe werden zusammengefasst und die Kasse startet leer. Tipp: Vorher drucken oder als CSV speichern.")) return;
        var r2 = auswertung(K.verkaeufe);
        K.archiv.push({ name: K.fest.name, start: K.fest.start, ende: new Date().toISOString(), umsatz: r2.umsatz, anzahl: r2.anzahl, bar: r2.bar, karte: r2.karte });
        K.verkaeufe = []; K.bon = []; K.fest.start = new Date().toISOString(); sichern(); abrechnung(); KW.toast("Fest abgeschlossen. Die Kasse ist bereit für das nächste.");
      });
    };
  }

  function einstellungen() {
    var h = '<section class="card k-sec"><h3>Fest</h3><label class="field"><span>Name</span><input class="inp" id="sN" maxlength="40" value="' + esc(K.fest.name) + '"></label>' +
      '<div class="row"><label class="field"><span>Wechselgeld am Anfang (€)</span><input class="inp" id="sW" inputmode="decimal" value="' + inEuroFeld(K.fest.wechselgeld) + '"></label><label class="field"><span>Pfand bei Rückgabe (€)</span><input class="inp" id="sP" inputmode="decimal" value="' + inEuroFeld(K.pfandBetrag) + '"></label></div></section>' +
      '<section class="card k-sec"><h3>Kasse</h3><label class="row" style="gap:8px"><input type="checkbox" id="sT"' + (K.ton ? " checked" : "") + '> Töne beim Tippen und Buchen</label><label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="sK"' + (K.kartenzahlung ? " checked" : "") + '> Knopf „Mit Karte / digital“ beim Bezahlen</label></section>' +
      '<section class="card k-sec"><h3>🔒 Helfer-Sperre</h3><p class="muted" style="margin-top:0">Mit einer PIN können Helfer nur verkaufen. Artikel, Einstellungen, Storno und „Fest abschließen“ brauchen dann die PIN.</p><div class="row"><label class="field"><span>PIN (leer = keine Sperre)</span><input class="inp" id="sPin" inputmode="numeric" maxlength="8" type="password" autocomplete="off" value="' + esc(K.pin) + '"></label></div></section>' +
      '<div class="row"><button type="button" class="btn primary" id="sOk">Speichern</button><button type="button" class="btn danger" id="sLoesch">Alles löschen</button></div>' +
      '<p class="muted k-hinweis">Die Kasse rechnet nur mit – sie ersetzt keine Registrierkasse für Geschäfte. Für Feste und Flohmärkte unter Freunden, im Verein oder in der Schule ist sie genau richtig.</p>';
    app.innerHTML = h;
    $("#sOk").onclick = function () {
      var w = centAus($("#sW").value || "0"), p = centAus($("#sP").value || "0");
      if (!(w >= 0) || !(p >= 0)) return KW.toast("Bitte nur Zahlen eintragen.");
      K.fest.name = $("#sN").value.trim() || "Mein Fest"; K.fest.wechselgeld = w; K.pfandBetrag = p; K.ton = $("#sT").checked; K.kartenzahlung = $("#sK").checked;
      var pin = $("#sPin").value.trim(); if (pin && !/^\d{3,8}$/.test(pin)) return KW.toast("Die PIN muss 3 bis 8 Ziffern haben.");
      K.pin = pin; entsperrt = !!pin; sichern(); KW.toast("Gespeichert.");
    };
    $("#sLoesch").onclick = function () { if (!confirm("Wirklich alles löschen – Artikel, Verkäufe und frühere Feste?")) return; localStorage.removeItem(KEY); location.reload(); };
  }

  /* ---------- Reiter ---------- */
  function render() {
    $$("#tabs button").forEach(function (b) { b.setAttribute("aria-selected", b.getAttribute("data-t") === tab); });
    document.body.setAttribute("data-tab", tab);
    if (tab === "kasse") kasse(); else if (tab === "artikel") artikelListe(); else if (tab === "abrechnung") abrechnung(); else einstellungen();
    window.scrollTo(0, 0);
  }
  $$("#tabs button").forEach(function (b) {
    b.onclick = function () {
      var t = b.getAttribute("data-t");
      if (t === "artikel" || t === "einstellungen") pinFragen(function () { tab = t; render(); });
      else { tab = t; render(); }
    };
  });
  render();
  KW.footer("kasse", function () { return K; }, function (d) { if (d && Array.isArray(d.artikel)) { K = d; K.bon = K.bon || []; K.archiv = K.archiv || []; sichern(); render(); } });
})();
