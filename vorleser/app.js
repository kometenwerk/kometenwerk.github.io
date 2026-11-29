// AORIS Vorleser – Foto → Texterkennung auf dem Gerät (shared/ocr) → Vorlesen mit Wort-Markierung (Sprachausgabe des Geräts).
// Kein Foto und kein Text verlässt das Gerät.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-vorleser";
  var E = Object.assign({ tempo: 1, groesse: 1.25, stimme: "", sprache: "deu", text: "" }, KW.load(KEY, {}));
  var sichern = function () { KW.save(KEY, E); };
  var LANG = { deu: ["Deutsch", "de"], eng: ["Englisch", "en"], fra: ["Französisch", "fr"], spa: ["Spanisch", "es"] };
  var ocrGeladen = null;
  function ocr() { if (window.KWOCR) return Promise.resolve(); if (!ocrGeladen) ocrGeladen = new Promise(function (ok, nein) { var s = document.createElement("script"); s.src = "../shared/ocr/kw-ocr.js"; s.onload = ok; s.onerror = function () { ocrGeladen = null; nein(); }; document.head.appendChild(s); }); return ocrGeladen; }
  var synth = window.speechSynthesis;
  function stimmen() { return synth ? synth.getVoices().filter(function (v) { return v.lang.toLowerCase().indexOf(LANG[E.sprache][1]) === 0; }) : []; }

  function start() {
    if (synth) synth.cancel();
    app.innerHTML = '<div class="v-start"><label class="btn primary">📷 Seite oder Brief fotografieren<input type="file" accept="image/*" capture="environment" id="kam" hidden></label><label class="btn">🖼️ Foto aus der Galerie<input type="file" accept="image/*" id="gal" hidden></label><button type="button" class="btn" id="tip">⌨️ Text einfügen oder tippen</button>' + (E.text ? '<button type="button" class="btn" id="weiter">↩️ Letzten Text weiterlesen</button>' : "") + "</div>" +
      '<label class="field"><span>Sprache des Textes</span><select class="inp" id="spr">' + Object.keys(LANG).map(function (k) { return '<option value="' + k + '"' + (E.sprache === k ? " selected" : "") + ">" + LANG[k][0] + "</option>"; }).join("") + "</select></label>" +
      '<p class="muted">Tipp: Foto gerade von oben, gutes Licht, die ganze Seite im Bild. Die Texterkennung läuft komplett auf deinem Gerät – beim ersten Mal lädt sie kurz.</p>' + (synth ? "" : '<p class="muted" style="color:var(--bad)">Dein Browser kann nicht vorlesen. Probier Chrome, Edge oder Safari.</p>');
    $("#spr").onchange = function () { E.sprache = this.value; E.stimme = ""; sichern(); };
    [$("#kam"), $("#gal")].forEach(function (i) { i.onchange = function () { if (this.files[0]) erkennen(this.files[0]); }; });
    $("#tip").onclick = function () { lesen("", true); };
    if ($("#weiter")) $("#weiter").onclick = function () { lesen(E.text); };
  }
  function erkennen(datei) {
    var url = URL.createObjectURL(datei);
    app.innerHTML = '<img class="v-bild" src="' + url + '" alt="Dein Foto"><p id="st" aria-live="polite">Texterkennung wird geladen …</p><div class="v-fort"><i id="pb"></i></div>';
    ocr().then(function () {
      return window.KWOCR.erkenne(datei, E.sprache, function (p) { var pb = $("#pb"), st = $("#st"); if (pb) pb.style.width = Math.round(p) + "%"; if (st) st.textContent = "Text wird erkannt … " + Math.round(p) + " %"; });
    }).then(function (text) {
      URL.revokeObjectURL(url);
      text = String(text || "").replace(/-\n(\p{Ll})/gu, "$1").replace(/([^\n])\n(?!\n)/g, "$1 ").replace(/[ \t]+/g, " ").trim();
      if (!text) { KW.toast("Ich konnte keinen Text erkennen. Probier ein schärferes Foto."); return start(); }
      lesen(text);
    }).catch(function () { KW.toast("Die Texterkennung konnte nicht geladen werden."); start(); });
  }
  function lesen(text, bearbeiten) {
    E.text = text; sichern();
    var woerter = [], pos = 0, laeuft = false, pause = false;
    function aufbauen() {
      woerter = []; var h = "", re = /\S+/g, m, last = 0;
      while ((m = re.exec(E.text))) { h += esc(E.text.slice(last, m.index)) + '<span data-w="' + woerter.length + '">' + esc(m[0]) + "</span>"; woerter.push({ s: m.index, e: m.index + m[0].length }); last = m.index + m[0].length; }
      h += esc(E.text.slice(last));
      $("#txt").innerHTML = h || '<span class="muted">Kein Text.</span>';
      $$("[data-w]").forEach(function (s) { s.onclick = function () { pos = +s.getAttribute("data-w"); los(); }; });
    }
    var st = stimmen();
    app.innerHTML = '<div class="row" style="margin-bottom:10px"><button type="button" class="btn small" id="neu">‹ Neues Foto</button><button type="button" class="btn small" id="ed">✏️ Text bearbeiten</button><button type="button" class="btn small" id="kopie">📋 Kopieren</button></div>' +
      '<div class="card v-text" id="txt" style="--gr:' + E.groesse + 'rem" aria-live="off"></div><textarea class="inp" id="edit" rows="12" hidden></textarea>' +
      '<div class="v-steuer"><button type="button" class="btn primary" id="play">▶ Vorlesen</button><button type="button" class="btn" id="stop" aria-label="Stopp">⏹</button>' +
      '<label>Tempo <input type="range" id="tempo" min="0.5" max="1.6" step="0.1" value="' + E.tempo + '" aria-label="Lesetempo"></label><label>Schrift <input type="range" id="gr" min="1" max="2.2" step="0.1" value="' + E.groesse + '" aria-label="Schriftgröße"></label>' +
      (st.length > 1 ? '<label>Stimme <select class="inp" id="stimme" style="width:auto;padding:6px">' + st.map(function (v) { return '<option' + (v.name === E.stimme ? " selected" : "") + ">" + esc(v.name) + "</option>"; }).join("") + "</select></label>" : "") + "</div>";
    aufbauen();
    function markieren(i) { $$("[data-w]").forEach(function (s) { var n = +s.getAttribute("data-w"); s.classList.toggle("an", n === i); s.classList.toggle("gelesen", n < i); }); var a = $('[data-w="' + i + '"]'); if (a) a.scrollIntoView({ block: "center", behavior: "smooth" }); }
    function los() {
      if (!synth) return KW.toast("Vorlesen geht in diesem Browser nicht.");
      synth.cancel(); if (!woerter.length) return;
      var ab = woerter[pos] ? woerter[pos].s : 0, u = new SpeechSynthesisUtterance(E.text.slice(ab));
      u.lang = { deu: "de-DE", eng: "en-GB", fra: "fr-FR", spa: "es-ES" }[E.sprache]; u.rate = E.tempo;
      var v = stimmen().filter(function (x) { return x.name === E.stimme; })[0]; if (v) u.voice = v;
      u.onboundary = function (e) { if (e.name && e.name !== "word") return; var abs = ab + e.charIndex; for (var i = 0; i < woerter.length; i++) if (woerter[i].e > abs) { pos = i; markieren(i); break; } };
      u.onend = function () { if (!laeuft) return; laeuft = false; $("#play").textContent = "▶ Vorlesen"; if (pos >= woerter.length - 2) { pos = 0; markieren(-1); } };
      laeuft = true; pause = false; $("#play").textContent = "⏸ Pause"; markieren(pos); synth.speak(u);
    }
    $("#play").onclick = function () { if (laeuft && !pause) { synth.pause(); pause = true; this.textContent = "▶ Weiter"; } else if (laeuft && pause) { synth.resume(); pause = false; this.textContent = "⏸ Pause"; } else los(); };
    $("#stop").onclick = function () { laeuft = false; synth && synth.cancel(); pos = 0; markieren(-1); $("#play").textContent = "▶ Vorlesen"; };
    $("#tempo").oninput = function () { E.tempo = +this.value; sichern(); if (laeuft && !pause) los(); };
    $("#gr").oninput = function () { E.groesse = +this.value; $("#txt").style.setProperty("--gr", E.groesse + "rem"); sichern(); };
    if ($("#stimme")) $("#stimme").onchange = function () { E.stimme = this.value; sichern(); if (laeuft) los(); };
    $("#neu").onclick = start;
    $("#kopie").onclick = function () { navigator.clipboard && navigator.clipboard.writeText(E.text).then(function () { KW.toast("Text kopiert."); }); };
    function editUmschalten(an) { $("#edit").hidden = !an; $("#txt").hidden = an; $("#ed").textContent = an ? "✔ Fertig" : "✏️ Text bearbeiten"; if (an) { synth && synth.cancel(); laeuft = false; $("#edit").value = E.text; $("#edit").focus(); } else { E.text = $("#edit").value; sichern(); pos = 0; aufbauen(); } }
    $("#ed").onclick = function () { editUmschalten($("#edit").hidden); };
    if (bearbeiten) editUmschalten(true);
  }
  if (synth && synth.onvoiceschanged !== undefined) synth.onvoiceschanged = function () {};
  start();
  KW.footer("vorleser", function () { return E; }, function (d) { if (d) { E = Object.assign(E, d); sichern(); start(); } });
})();
