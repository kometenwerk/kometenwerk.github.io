/* FIDELIA Health · Gedächtnis- & Fokus-Training: Zahlenkette rückwärts, Muster merken, Stroop-Farbtest, Dual N-Back.
   Ergebnisse liegen in D.hirn und werden zusammen mit dem Tagebuch verschlüsselt gespeichert.
   Wichtig: data-Attribute hier alle mit „hg…“, damit der Klick-Verteiler von health.js sie nicht abfängt. */
(function () {
  "use strict";
  var esc = KW.esc;
  var SPIELE = {
    zahlen: { n: "🔢 Zahlenkette rückwärts", t: "Merk dir die Ziffern und tipp sie rückwärts ein.", einheit: "Ziffern" },
    muster: { n: "🟦 Muster merken", t: "Kästchen leuchten kurz auf – tippe dieselben an.", einheit: "Felder" },
    stroop: { n: "🎨 Stroop-Farbtest", t: "Tippe die FARBE der Schrift, nicht das Wort. 30 Sekunden.", einheit: "Punkte" },
    nback: { n: "🧩 Dual N-Back", t: "Stimmt Ort oder Buchstabe mit dem von n Schritten vorher überein?", einheit: "%" }
  };
  var box, D, speichern, uhr = null;
  function stop() { clearTimeout(uhr); clearInterval(uhr); if (window.speechSynthesis) speechSynthesis.cancel(); }
  function q(s) { return box.querySelector(s); }
  function qa(s) { return Array.prototype.slice.call(box.querySelectorAll(s)); }
  function ergebnis(spiel, wert, extra) {
    D.hirn = D.hirn || { verlauf: [], best: {} };
    D.hirn.verlauf.push({ s: spiel, w: wert, d: KW.today(), x: extra || "" });
    if (D.hirn.verlauf.length > 400) D.hirn.verlauf.splice(0, D.hirn.verlauf.length - 400);
    var neu = wert > (D.hirn.best[spiel] || 0); if (neu) D.hirn.best[spiel] = wert;
    speichern();
    box.innerHTML = '<div class="card block" style="text-align:center"><div style="font-size:2.6rem">' + (neu ? "🏆" : "✔") + "</div><h3>" + SPIELE[spiel].n + '</h3><p style="font-size:1.6rem;margin:.3em 0"><b>' + wert + " " + SPIELE[spiel].einheit + "</b></p>" + (neu ? "<p>Neuer Rekord!</p>" : '<p class="muted">Rekord: ' + D.hirn.best[spiel] + " " + SPIELE[spiel].einheit + "</p>") + (extra ? '<p class="muted">' + esc(extra) + "</p>" : "") +
      '<div class="row" style="justify-content:center;gap:8px"><button type="button" class="btn primary" data-hgnochmal="' + spiel + '">Nochmal</button><button type="button" class="btn" data-hgzurueck="1">Übersicht</button></div></div>';
    q("[data-hgnochmal]").onclick = function () { spielen(spiel); };
    q("[data-hgzurueck]").onclick = uebersicht;
  }
  function uebersicht() {
    stop(); D.hirn = D.hirn || { verlauf: [], best: {} };
    var h = '<div class="card block"><h3>🧠 Gedächtnis & Fokus</h3><p class="muted" style="margin-top:0">Kurze Übungen für Arbeitsgedächtnis und Konzentration. Ein paar Minuten am Tag reichen – wichtig ist, dass es Spaß macht.</p></div>';
    Object.keys(SPIELE).forEach(function (k) {
      var l = D.hirn.verlauf.filter(function (v) { return v.s === k; }).slice(-10), max = Math.max.apply(null, l.map(function (v) { return v.w; }).concat([1]));
      h += '<div class="card block"><h3 style="margin-bottom:4px">' + SPIELE[k].n + '</h3><p class="muted" style="margin:0 0 8px">' + SPIELE[k].t + "</p>" +
        (l.length ? '<div class="saeulen" style="height:46px;margin-bottom:6px" aria-label="Letzte Ergebnisse">' + l.map(function (v) { return '<div class="s"><span style="height:' + Math.round(v.w / max * 100) + '%;background:var(--app)"></span></div>'; }).join("") + "</div>" : "") +
        '<div class="row" style="align-items:center;justify-content:space-between"><span class="muted">' + (D.hirn.best[k] ? "Rekord: " + D.hirn.best[k] + " " + SPIELE[k].einheit : "Noch nicht gespielt") + '</span><button type="button" class="btn primary" data-hgspiel="' + k + '">Spielen</button></div></div>';
    });
    box.innerHTML = h;
    qa("[data-hgspiel]").forEach(function (b) { b.onclick = function () { spielen(b.getAttribute("data-hgspiel")); }; });
  }
  function rahmen(titel, inhalt) { box.innerHTML = '<div class="card block"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">' + titel + '</h3><button type="button" class="btn small" data-hgabbr="1">Beenden</button></div>' + inhalt + "</div>"; q("[data-hgabbr]").onclick = uebersicht; }
  function spielen(k) { stop(); ({ zahlen: zahlen, muster: muster, stroop: stroop, nback: nback })[k](); }

  function zahlen() {
    var laenge = 3, fehler = 0, best = 0;
    function runde() {
      var z = []; for (var i = 0; i < laenge; i++) z.push(Math.floor(Math.random() * 10));
      rahmen(SPIELE.zahlen.n, '<p class="muted">' + laenge + ' Ziffern – gut hinschauen!</p><div style="font-size:4rem;font-weight:600;text-align:center;min-height:90px" data-hgz aria-live="assertive"></div>');
      var i = 0, anz = q("[data-hgz]");
      uhr = setInterval(function () {
        if (i < z.length) { anz.textContent = ""; setTimeout(function () { anz.textContent = z[i - 1]; }, 120); i++; return; }
        clearInterval(uhr); eingabe(z);
      }, 900);
    }
    function eingabe(z) {
      rahmen(SPIELE.zahlen.n, '<p>Jetzt <b>rückwärts</b> eintippen:</p><input class="inp" data-hgein inputmode="numeric" autocomplete="off" style="font-size:2rem;text-align:center;letter-spacing:.3em" aria-label="Ziffern rückwärts"><button type="button" class="btn primary" data-hgok style="margin-top:10px;width:100%">Prüfen</button>');
      var inp = q("[data-hgein]"); inp.focus();
      var pruef = function () {
        var soll = z.slice().reverse().join(""), ist = inp.value.replace(/\D/g, "");
        if (ist === soll) { best = laenge; laenge++; fehler = 0; KW.toast("Richtig! ✔"); runde(); }
        else { fehler++; KW.toast("Richtig war: " + soll); if (fehler >= 2) ergebnis("zahlen", best, "Bei " + laenge + " Ziffern zweimal daneben."); else runde(); }
      };
      q("[data-hgok]").onclick = pruef; inp.onkeydown = function (e) { if (e.key === "Enter") pruef(); };
    }
    runde();
  }

  function muster() {
    var anzahl = 3, fehler = 0, best = 0;
    function runde() {
      var felder = []; while (felder.length < anzahl) { var f = Math.floor(Math.random() * 16); if (felder.indexOf(f) < 0) felder.push(f); }
      rahmen(SPIELE.muster.n, '<p class="muted" data-hginfo>Merk dir die ' + anzahl + ' Felder …</p><div data-hggitter style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:320px;margin:0 auto">' + Array.apply(null, { length: 16 }).map(function (_, i) { return '<button type="button" data-hgf="' + i + '" aria-label="Feld ' + (i + 1) + '" style="aspect-ratio:1;border:0;border-radius:12px;background:var(--soft);cursor:pointer" disabled></button>'; }).join("") + "</div>");
      felder.forEach(function (f) { q('[data-hgf="' + f + '"]').style.background = "var(--app)"; });
      uhr = setTimeout(function () {
        qa("[data-hgf]").forEach(function (b) { b.style.background = "var(--soft)"; b.disabled = false; });
        q("[data-hginfo]").textContent = "Tippe die " + anzahl + " Felder an!";
        var gewaehlt = [];
        qa("[data-hgf]").forEach(function (b) { b.onclick = function () {
          var f = +b.getAttribute("data-hgf"); if (gewaehlt.indexOf(f) >= 0) return;
          gewaehlt.push(f); var ok = felder.indexOf(f) >= 0; b.style.background = ok ? "#22c55e" : "#ef4444";
          if (!ok) { fehler++; felder.forEach(function (x) { q('[data-hgf="' + x + '"]').style.outline = "3px solid #22c55e"; }); qa("[data-hgf]").forEach(function (x) { x.disabled = true; }); setTimeout(function () { if (fehler >= 2) ergebnis("muster", best, "Bei " + anzahl + " Feldern zweimal daneben."); else runde(); }, 1200); return; }
          if (gewaehlt.length === anzahl) { best = anzahl; anzahl = Math.min(12, anzahl + 1); fehler = 0; setTimeout(runde, 600); }
        }; });
      }, 900 + anzahl * 250);
    }
    runde();
  }

  function stroop() {
    var F = [["ROT", "#dc2626"], ["BLAU", "#2563eb"], ["GRÜN", "#16a34a"], ["GELB", "#ca8a04"]], richtig = 0, falsch = 0, zeiten = [], t0, ende = Date.now() + 30000, akt;
    rahmen(SPIELE.stroop.n, '<p class="muted"><span data-hgzeit>30</span> s · ✔ <span data-hgr>0</span> · ✗ <span data-hgf2>0</span></p><div data-hgwort style="font-size:3.4rem;font-weight:700;text-align:center;margin:18px 0;letter-spacing:.04em"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">' + F.map(function (f, i) { return '<button type="button" class="btn" data-hgfarbe="' + i + '" style="padding:16px;font-size:1.1rem">' + f[0].charAt(0) + f[0].slice(1).toLowerCase() + "</button>"; }).join("") + "</div>");
    function neu() { var w = Math.floor(Math.random() * 4), c; do { c = Math.floor(Math.random() * 4); } while (c === w && Math.random() < .75); akt = c; var el = q("[data-hgwort]"); el.textContent = F[w][0]; el.style.color = F[c][1]; t0 = performance.now(); }
    qa("[data-hgfarbe]").forEach(function (b) { b.onclick = function () { if (+b.getAttribute("data-hgfarbe") === akt) { richtig++; zeiten.push(performance.now() - t0); } else falsch++; q("[data-hgr]").textContent = richtig; q("[data-hgf2]").textContent = falsch; neu(); }; });
    neu();
    uhr = setInterval(function () { var rest = Math.ceil((ende - Date.now()) / 1000); var z = q("[data-hgzeit]"); if (z) z.textContent = Math.max(0, rest); if (rest <= 0) { clearInterval(uhr); var avg = zeiten.length ? Math.round(zeiten.reduce(function (a, b) { return a + b; }, 0) / zeiten.length) : 0; ergebnis("stroop", Math.max(0, richtig - falsch), richtig + " richtig, " + falsch + " falsch · Ø " + avg + " ms"); } }, 250);
  }

  function nback() {
    D.hirn = D.hirn || { verlauf: [], best: {} };
    var n = D.hirn.nLevel || 1, BUCH = "CHKLQRST".split(""), folge = [], schritte = 20 + n, i = -1, treffer = 0, moegl = 0, fehlalarm = 0, druckO = false, druckB = false;
    for (var k = 0; k < schritte; k++) { var p = Math.floor(Math.random() * 9), b = BUCH[Math.floor(Math.random() * BUCH.length)]; if (k >= n && Math.random() < .3) p = folge[k - n].p; if (k >= n && Math.random() < .3) b = folge[k - n].b; folge.push({ p: p, b: b }); }
    rahmen(SPIELE.nback.n + " · n = " + n, '<p class="muted">Drück „Ort“, wenn das Feld dasselbe ist wie vor <b>' + n + "</b> Schritt" + (n > 1 ? "en" : "") + ', und „Buchstabe“, wenn du denselben Buchstaben hörst. <span data-hgschritt></span></p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:260px;margin:0 auto 14px">' + Array.apply(null, { length: 9 }).map(function (_, i) { return '<div data-hgn="' + i + '" style="aspect-ratio:1;border-radius:12px;background:var(--soft)"></div>'; }).join("") + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button type="button" class="btn" data-hgo style="padding:16px">📍 Ort (A)</button><button type="button" class="btn" data-hgb style="padding:16px">🔤 Buchstabe (L)</button></div>' + (window.speechSynthesis ? "" : '<p class="muted">Ohne Sprachausgabe wird der Buchstabe im Feld angezeigt.</p>'));
    function knopf(w) { if (i < n) return; if (w === "o" && !druckO) { druckO = true; q("[data-hgo]").style.borderColor = "var(--app)"; } if (w === "b" && !druckB) { druckB = true; q("[data-hgb]").style.borderColor = "var(--app)"; } }
    q("[data-hgo]").onclick = function () { knopf("o"); }; q("[data-hgb]").onclick = function () { knopf("b"); };
    var taste = function (e) { if (e.key === "a" || e.key === "A") knopf("o"); if (e.key === "l" || e.key === "L") knopf("b"); };
    document.addEventListener("keydown", taste);
    function auswerten() {
      if (i < n || i >= folge.length) return;
      var sollO = folge[i].p === folge[i - n].p, sollB = folge[i].b === folge[i - n].b;
      [[sollO, druckO], [sollB, druckB]].forEach(function (x) { if (x[0]) { moegl++; if (x[1]) treffer++; } else if (x[1]) fehlalarm++; });
    }
    uhr = setInterval(function () {
      auswerten(); i++; druckO = druckB = false;
      var o = q("[data-hgo]"), bb = q("[data-hgb]"); if (!o) { clearInterval(uhr); document.removeEventListener("keydown", taste); return; }
      o.style.borderColor = bb.style.borderColor = "";
      qa("[data-hgn]").forEach(function (f) { f.style.background = "var(--soft)"; f.textContent = ""; });
      if (i >= folge.length) {
        clearInterval(uhr); document.removeEventListener("keydown", taste);
        var pz = moegl ? Math.max(0, Math.round((treffer - fehlalarm) / moegl * 100)) : 0, info;
        if (pz >= 80) { D.hirn.nLevel = n + 1; info = "Stark! Nächstes Mal n = " + (n + 1) + "."; } else if (pz < 50 && n > 1) { D.hirn.nLevel = n - 1; info = "Nächstes Mal etwas leichter: n = " + (n - 1) + "."; } else info = "Bleib bei n = " + n + ".";
        ergebnis("nback", pz, treffer + " von " + moegl + " Treffern, " + fehlalarm + " Fehlalarme · " + info); return;
      }
      var f = qa("[data-hgn]")[folge[i].p]; f.style.background = "var(--app)";
      q("[data-hgschritt]").textContent = "(" + (i + 1) + "/" + folge.length + ")";
      if (window.speechSynthesis) { var u = new SpeechSynthesisUtterance(folge[i].b); u.lang = "de-DE"; u.rate = 1.1; speechSynthesis.speak(u); } else { f.textContent = folge[i].b; f.style.color = "#fff"; f.style.display = "grid"; f.style.placeItems = "center"; f.style.fontSize = "1.6rem"; }
      setTimeout(function () { if (f) f.style.background = "var(--soft)"; }, 1300);
    }, 2600);
  }

  window.HirnTraining = { start: function (el, daten, speicherFn) { box = el; D = daten; speichern = speicherFn; uebersicht(); }, stop: stop };
})();
