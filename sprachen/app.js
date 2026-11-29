// FIDELIA Sprachen – eigene Vokabeln wie in einer Sprach-App lernen. Wiederholung nach Lernkartei (Leitner), ohne Herzen.
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = KW.esc, app = $("#app"), KEY = "kw-sprachen";
  var TAGE = [0, 1, 2, 4, 8, 16, 32];
  var SPR = { en: ["Englisch", "en-GB", "🇬🇧"], fr: ["Französisch", "fr-FR", "🇫🇷"], es: ["Spanisch", "es-ES", "🇪🇸"], it: ["Italienisch", "it-IT", "🇮🇹"], la: ["Latein", "", "🏛️"], de: ["Deutsch", "de-DE", "🇩🇪"] };
  function karte(de, fr, satz) { return { id: KW.id(), de: de, fr: fr, satz: satz || "", box: 0, faellig: "" }; }
  var D = KW.load(KEY, null) || { sets: [{ id: "s1", name: "Englisch – Unit 1 (Beispiel)", spr: "en", karten: [karte("der Hund", "dog", "The dog is in the garden."), karte("das Haus", "house", "My house is big."), karte("lesen", "to read", "I like to read books."), karte("Freund", "friend", "She is my best friend."), karte("die Schule", "school", "We go to school by bus."), karte("glücklich", "happy", "The children are happy."), karte("schnell", "fast", "The car is very fast."), karte("das Essen", "food", "The food is delicious.")] }], xp: 0, tage: {}, serie: 0, letzter: "" };
  var sichern = function () { KW.save(KEY, D); };
  function heute() { return KW.today(); }
  function mischen(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gleich(a, b) { var n = function (s) { return String(s).toLowerCase().replace(/^(to |the |a |an |le |la |les |l'|el |los |las |un |une |der |die |das )/, "").replace(/[.,!?¿¡;:'"]/g, "").replace(/\s+/g, " ").trim(); }; return n(a) === n(b); }
  function sprich(t, lang) { if (!lang || !window.speechSynthesis) return false; try { speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); u.lang = lang; u.rate = .9; speechSynthesis.speak(u); return true; } catch (e) { return false; } }
  function faellig(s) { var h = heute(); return s.karten.filter(function (k) { return !k.faellig || k.faellig <= h; }); }
  function serieAktualisieren() { var h = heute(); if (D.letzter === h) return; var g = new Date(); g.setDate(g.getDate() - 1); D.serie = D.letzter === KW.ymd(g) ? D.serie + 1 : 1; D.letzter = h; }

  function start() {
    var h = '<div class="s-kopf"><span class="chip">🔥 ' + (D.letzter === heute() || D.letzter === KW.ymd(new Date(Date.now() - 864e5)) ? D.serie : 0) + " Tage</span><span class=\"chip\">⭐ " + D.xp + ' XP</span><span class="chip">♾️ keine Herzen – Fehler sind zum Lernen da</span></div>';
    h += '<ul class="s-sets">' + D.sets.map(function (s, i) {
      var f = faellig(s).length, gek = s.karten.filter(function (k) { return k.box >= 4; }).length;
      return '<li class="card"><span style="font-size:1.8rem" aria-hidden="true">' + (SPR[s.spr] || SPR.en)[2] + '</span><span class="t"><b>' + esc(s.name) + '</b><br><small class="muted">' + s.karten.length + " Wörter · " + f + " zum Üben · " + gek + ' sitzen</small><div class="s-fort"><i style="width:' + (s.karten.length ? Math.round(gek / s.karten.length * 100) : 0) + '%"></i></div></span><button type="button" class="btn primary" data-lern="' + i + '"' + (s.karten.length < 2 ? " disabled" : "") + '>' + (f ? "Üben" : "Wiederholen") + '</button><button type="button" class="btn small" data-ed="' + i + '" aria-label="' + esc(s.name) + ' bearbeiten">✏️</button></li>';
    }).join("") + '</ul><button type="button" class="btn" id="neu" style="margin-top:12px">＋ Neue Vokabelliste</button>';
    app.innerHTML = h;
    $$("[data-lern]").forEach(function (b) { b.onclick = function () { lernen(D.sets[+b.getAttribute("data-lern")]); }; });
    $$("[data-ed]").forEach(function (b) { b.onclick = function () { bearbeiten(D.sets[+b.getAttribute("data-ed")]); }; });
    $("#neu").onclick = function () { bearbeiten(null); };
  }

  function bearbeiten(s) {
    var neu = !s; s = s || { id: KW.id(), name: "", spr: "en", karten: [] };
    var text = s.karten.map(function (k) { return k.de + " = " + k.fr + (k.satz ? " = " + k.satz : ""); }).join("\n");
    var d = KWT.sheet('<h2>' + (neu ? "Neue Vokabelliste" : "Liste bearbeiten") + '</h2><div class="row"><label class="field"><span>Name</span><input class="inp" id="n" value="' + esc(s.name) + '" placeholder="z. B. Englisch Unit 3"></label><label class="field" style="max-width:170px"><span>Sprache</span><select class="inp" id="l">' + Object.keys(SPR).filter(function (k) { return k !== "de"; }).map(function (k) { return '<option value="' + k + '"' + (s.spr === k ? " selected" : "") + ">" + SPR[k][2] + " " + SPR[k][0] + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="field"><span>Ein Wort pro Zeile: <code>deutsch = fremd</code> – optional ein Beispielsatz dahinter: <code>= Satz</code></span><textarea class="inp" id="t" rows="10" placeholder="der Hund = dog = The dog is in the garden.">' + esc(text) + '</textarea></label><p class="muted" style="font-size:.85rem">Mit Beispielsätzen gibt es auch „Satz bauen“ und Lückentexte.</p>' +
      '<div class="sheet-foot">' + (neu ? "" : '<button class="btn danger" id="del">Löschen</button>') + '<span class="sp"></span><button class="btn" data-x>Abbrechen</button><button class="btn primary" id="ok">Speichern</button></div>');
    $("#ok", d).onclick = function () {
      var alt = {}; s.karten.forEach(function (k) { alt[k.de + "=" + k.fr] = k; });
      var neuK = $("#t", d).value.split("\n").map(function (z) { return z.split("=").map(function (x) { return x.trim(); }); }).filter(function (t) { return t[0] && t[1]; }).map(function (t) { var a = alt[t[0] + "=" + t[1]]; if (a) { a.satz = t[2] || ""; return a; } return karte(t[0], t[1], t[2]); });
      if (neuK.length < 2) return KW.toast("Bitte mindestens 2 Wörter eintragen.");
      s.name = $("#n", d).value.trim() || "Meine Vokabeln"; s.spr = $("#l", d).value; s.karten = neuK;
      if (neu) D.sets.push(s); sichern(); d.close(); start();
    };
    if ($("#del", d)) $("#del", d).onclick = function () { if (!confirm("Liste löschen?")) return; D.sets.splice(D.sets.indexOf(s), 1); sichern(); d.close(); start(); };
  }

  function lernen(s) {
    var lang = (SPR[s.spr] || SPR.en)[1], pool = faellig(s);
    if (pool.length < 5) pool = pool.concat(mischen(s.karten.filter(function (k) { return pool.indexOf(k) < 0; })).slice(0, 5 - pool.length));
    var runde = mischen(pool).slice(0, 10), gesamt = runde.length, fertig = 0, xp = 0, fehler = {};
    function naechste() {
      if (!runde.length) return ende();
      var k = runde.shift(), arten = ["wahl", "tippen", "rueck"];
      if (lang) arten.push("hoeren");
      if (k.satz && k.satz.split(/\s+/).length >= 3) arten.push("bauen", "luecke");
      if (k.box === 0 && !fehler[k.id]) arten = ["wahl", "rueck"].concat(lang ? ["hoeren"] : []);
      aufgabe(k, arten[Math.floor(Math.random() * arten.length)]);
    }
    function rahmen(art, inhalt) { return '<div class="s-ueb"><div class="row" style="align-items:center"><button type="button" class="btn small" id="x" aria-label="Üben beenden">✕</button><div class="s-balken" style="flex:1;margin:0"><i style="width:' + Math.round(fertig / gesamt * 100) + '%"></i></div></div><p class="s-art" style="margin-top:16px">' + art + "</p>" + inhalt + '<div id="fb"></div></div>'; }
    function andere(k, feld) { return mischen(s.karten.filter(function (x) { return x !== k && x[feld] !== k[feld]; })).slice(0, 3).map(function (x) { return x[feld]; }); }
    function aufgabe(k, art) {
      var richtig;
      if (art === "wahl" || art === "rueck" || art === "hoeren") {
        var feld = art === "wahl" ? "fr" : "de", opts = mischen(andere(k, feld).concat([k[feld]]));
        richtig = k[feld];
        app.innerHTML = rahmen(art === "wahl" ? "Wähle die Übersetzung" : art === "rueck" ? "Was bedeutet das?" : "Hör zu – was bedeutet das?", (art === "hoeren" ? '<button type="button" class="s-hoer" id="h" aria-label="Nochmal anhören">🔊</button>' : '<div class="s-frage">' + esc(art === "wahl" ? k.de : k.fr) + (art === "rueck" && lang ? ' <button type="button" class="btn small" id="h" aria-label="Anhören">🔊</button>' : "") + "</div>") + '<div class="s-wahl">' + opts.map(function (o) { return '<button type="button" data-o="' + esc(o) + '">' + esc(o) + "</button>"; }).join("") + "</div>");
        if ($("#h")) $("#h").onclick = function () { sprich(k.fr, lang); };
        if (art === "hoeren") setTimeout(function () { if (!sprich(k.fr, lang)) { art = "rueck"; aufgabe(k, "rueck"); } }, 300);
        $$("[data-o]").forEach(function (b) { b.onclick = function () { var ok = b.getAttribute("data-o") === richtig; b.classList.add(ok ? "richtig" : "falsch"); $$("[data-o]").forEach(function (x) { x.disabled = true; if (x.getAttribute("data-o") === richtig) x.classList.add("richtig"); }); pruefen(k, ok, richtig); }; });
      } else if (art === "tippen" || art === "luecke") {
        var satz = k.satz, frage = art === "tippen" ? k.de : satz.replace(new RegExp(k.fr.replace(/^to /, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i"), "_____");
        if (art === "luecke" && frage === satz) return aufgabe(k, "tippen");
        richtig = art === "tippen" ? k.fr : k.fr.replace(/^to /, "");
        app.innerHTML = rahmen(art === "tippen" ? "Schreib es auf " + (SPR[s.spr] || SPR.en)[0] : "Fülle die Lücke (" + esc(k.de) + ")", '<div class="s-frage">' + esc(frage) + '</div><form id="f"><input class="inp" id="a" autocomplete="off" autocapitalize="off" spellcheck="false" style="font-size:1.2rem" aria-label="Deine Antwort"><button class="btn primary s-ok">Prüfen</button></form>');
        $("#a").focus();
        $("#f").onsubmit = function (e) { e.preventDefault(); if (!$("#a").value.trim()) return; $("#a").disabled = true; pruefen(k, gleich($("#a").value, richtig), richtig); };
      } else { // Satz bauen
        var woerter = k.satz.split(/\s+/), gewaehlt = [];
        richtig = k.satz;
        app.innerHTML = rahmen("Bau den Satz", '<p class="muted">' + esc(k.de) + ' – benutze „' + esc(k.fr) + '“</p><div class="s-teile s-ziel" id="ziel"></div><div class="s-teile" id="vorrat"></div><button type="button" class="btn primary s-ok" id="p">Prüfen</button>');
        var vorrat = mischen(woerter.map(function (w, i) { return { w: w, i: i }; }));
        function malen() {
          $("#ziel").innerHTML = gewaehlt.map(function (t, i) { return '<button type="button" data-z="' + i + '">' + esc(t.w) + "</button>"; }).join("");
          $("#vorrat").innerHTML = vorrat.map(function (t, i) { return '<button type="button" data-v="' + i + '">' + esc(t.w) + "</button>"; }).join("");
          $$("[data-v]").forEach(function (b) { b.onclick = function () { gewaehlt.push(vorrat.splice(+b.getAttribute("data-v"), 1)[0]); malen(); }; });
          $$("[data-z]").forEach(function (b) { b.onclick = function () { vorrat.push(gewaehlt.splice(+b.getAttribute("data-z"), 1)[0]); malen(); }; });
        }
        malen();
        $("#p").onclick = function () { if (vorrat.length) return KW.toast("Benutze alle Wörter."); this.disabled = true; pruefen(k, gleich(gewaehlt.map(function (t) { return t.w; }).join(" "), richtig), richtig); };
      }
      $("#x").onclick = function () { if (confirm("Üben beenden? Dein Fortschritt bis hier bleibt gespeichert.")) { sichern(); start(); } };
    }
    function pruefen(k, ok, richtig) {
      var t = new Date();
      if (ok) { k.box = Math.min(TAGE.length - 1, k.box + (fehler[k.id] ? 0 : 1)); t.setDate(t.getDate() + TAGE[k.box]); k.faellig = KW.ymd(t); xp += fehler[k.id] ? 5 : 10; fertig++; }
      else { fehler[k.id] = true; k.box = Math.max(0, Math.min(k.box, 1) - 1); runde.splice(Math.min(2, runde.length), 0, k); }
      sichern();
      $("#fb").innerHTML = '<div class="s-fb ' + (ok ? "gut" : "schlecht") + '" role="status"><b>' + (ok ? ["Super! 🎉", "Richtig! ✔", "Klasse! ⭐", "Genau! 👍"][Math.floor(Math.random() * 4)] : "Nicht ganz – richtig ist:") + "</b>" + (ok ? "" : '<div style="font-size:1.2rem;margin-top:4px">' + esc(richtig) + "</div>") + (k.satz && !ok ? '<div class="muted" style="margin-top:6px">' + esc(k.satz) + "</div>" : "") + '<button type="button" class="btn primary s-ok" id="w">Weiter</button></div>';
      if (lang) sprich(k.fr, lang);
      $("#w").focus(); $("#w").onclick = naechste;
    }
    function ende() {
      D.xp += xp; serieAktualisieren(); sichern();
      app.innerHTML = '<div class="s-ende"><div class="gross">🏆</div><h2>Lektion geschafft!</h2><p style="font-size:1.2rem">+' + xp + " XP · 🔥 " + D.serie + ' Tage in Folge</p><p class="muted">Wörter, die du falsch hattest, kommen morgen wieder dran.</p><div class="row" style="justify-content:center"><button type="button" class="btn primary" id="nochmal">Noch eine Runde</button><button type="button" class="btn" id="z">Übersicht</button></div></div>';
      $("#nochmal").onclick = function () { lernen(s); }; $("#z").onclick = start;
    }
    naechste();
  }
  start();
  KW.footer("sprachen", function () { return D; }, function (d) { if (d && d.sets) { D = d; sichern(); start(); } });
})();
