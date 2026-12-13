// OMNIVIA Radio – Player für die Sendungen, die GitHub jeden Morgen macht (radio/machen.py)
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var esc = KW.esc, app = $("#app"), ton = $("#ton");
  var daten = null, folge = null, laeuft = null; // laeuft = { folge, teil (null = ganze Sendung) }
  var WER = { nova: "Nova", thorsten: "Thorsten" };
  var SYM = { nachrichten: "📰", wetter: "🌦️", wissen: "💡", ecke: "🚀" };

  function zeit(s) { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function datum(d) { return new Date(d + "T12:00:00").toLocaleDateString("de-DE", { weekday: "long", day: "numeric", month: "long" }); }
  function url(datei) { return (daten.ton || "") + datei; }

  async function laden() {
    try {
      var r = await fetch("folgen.json", { cache: "no-cache" });
      daten = await r.json();
    } catch (e) { app.innerHTML = '<p class="k-warn">Die Sendungen konnten nicht geladen werden. Bist du online?</p>'; return; }
    folge = (daten.folgen || [])[0] || null;
    zeigen();
  }

  function zeigen() {
    if (!folge) {
      app.innerHTML = '<section class="card r-kopf"><div class="r-logo" aria-hidden="true">📻</div><h2>OMNIVIA Radio</h2>' +
        '<p>Jeden Morgen um ca. 6 Uhr gibt es hier eine neue Sendung: <b>Nachrichten</b>, <b>Wetter</b>, <b>Wissen in 3 Minuten</b> mit Thorsten und die <b>OMNIVIA-Ecke</b>.</p>' +
        '<p class="muted">Die erste Sendung ist noch in Arbeit. Schau morgen früh wieder rein!</p></section>' + infoKarte();
      return;
    }
    var h = '<section class="card r-kopf"><p class="r-heute">' + (folge === daten.folgen[0] ? "Neueste Sendung" : "Sendung") + ' · ' + esc(datum(folge.datum)) + '</p>' +
      '<h2>' + esc(folge.titel) + '</h2>' +
      '<button class="r-play" type="button" data-p="ganz" aria-label="Ganze Sendung abspielen"><span class="r-pp" aria-hidden="true">▶</span><span><b>Ganze Sendung hören</b><small>' + zeit(folge.ganz.dauer) + ' Min.</small></span></button>' +
      '<div class="r-leiste" id="leiste" hidden><input type="range" id="pos" min="0" max="100" value="0" step="0.1" aria-label="Stelle in der Sendung"><span id="posText" class="muted">0:00</span>' +
      '<button class="btn small" type="button" id="schnell" aria-label="Abspielgeschwindigkeit">1×</button></div>' +
      '<p class="r-ki">🤖 ' + (folge.ki ? "Texte von einer KI aus Meldungen großer Medien, gesprochen von Computerstimmen." : "Gesprochen von Computerstimmen.") + '</p></section>';
    h += '<section class="card"><h2>In dieser Sendung</h2><ul class="r-teile">';
    folge.teile.forEach(function (t, i) {
      h += '<li><button class="r-teil" type="button" data-p="' + i + '" aria-label="' + esc(t.titel) + ' abspielen"><span class="r-sym" aria-hidden="true">' + (SYM[t.id] || "🎙️") + '</span>' +
        '<span class="r-tt"><b>' + esc(t.titel) + '</b><small>mit ' + esc(WER[t.wer] || t.wer) + ' · ' + zeit(t.dauer) + ' Min.</small></span><span class="r-pp klein" aria-hidden="true">▶</span></button>' +
        '<details class="r-text"><summary>Zum Mitlesen</summary><p>' + esc(t.text) + '</p>' +
        (t.quellen && t.quellen.length ? '<p class="muted r-quellen">Quellen: ' + t.quellen.map(function (q) { return '<a href="' + esc(q.link) + '" target="_blank" rel="noopener">' + esc(q.name) + ': ' + esc(q.titel) + '</a>'; }).join(" · ") + '</p>' : '') +
        '</details></li>';
    });
    h += '</ul></section>';
    if (daten.folgen.length > 1) {
      h += '<section class="card"><h2>Ältere Sendungen</h2><ul class="r-alt">' + daten.folgen.map(function (f, i) {
        return '<li><button type="button" class="r-altknopf" data-f="' + i + '" aria-current="' + (f === folge) + '">' + esc(datum(f.datum)) + ' <span class="muted">· ' + zeit(f.ganz.dauer) + ' Min.</span></button></li>';
      }).join("") + '</ul></section>';
    }
    app.innerHTML = h + infoKarte();
    knoepfe();
  }

  function infoKarte() {
    return '<section class="card r-info"><h2>So funktioniert OMNIVIA Radio</h2><ul class="r-liste">' +
      (folge && !folge.ki ? '<li><b>📰 Nachrichten:</b> die aktuellen Schlagzeilen großer Nachrichten-Sender, mit Quelle.</li>' : '<li><b>📰 Nachrichten:</b> nur Themen, über die mindestens zwei große Medien berichten – neutral und ohne Meinung.</li>') +
      '<li><b>🌦️ Wetter:</b> für Deutschland und Europa, von Open-Meteo.</li>' +
      '<li><b>💡 Wissen in 3 Minuten:</b> Thorsten erklärt jeden Tag eine Frage.</li>' +
      '<li><b>🚀 OMNIVIA-Ecke:</b> eine App von uns, kurz vorgestellt.</li></ul>' +
      '<p class="muted k-klein">Alle Stimmen sind Computerstimmen. KI kann Fehler machen – die Quellen zum Nachlesen stehen bei jeder Sendung. Mehr Nachrichten im <a href="../ND/">Nachrichten-Heft</a>.</p></section>';
  }

  function knoepfe() {
    app.querySelectorAll("[data-p]").forEach(function (b) { b.onclick = function () { spielen(b.dataset.p === "ganz" ? null : +b.dataset.p); }; });
    app.querySelectorAll("[data-f]").forEach(function (b) { b.onclick = function () { folge = daten.folgen[+b.dataset.f]; zeigen(); scrollTo({ top: 0, behavior: "smooth" }); }; });
    var pos = $("#pos");
    if (pos) pos.oninput = function () { if (ton.duration) ton.currentTime = ton.duration * pos.value / 100; };
    var sch = $("#schnell");
    if (sch) sch.onclick = function () { var l = [1, 1.25, 1.5, 0.85], i = (l.indexOf(ton.playbackRate) + 1) % l.length; ton.playbackRate = l[i]; sch.textContent = String(l[i]).replace(".", ",") + "×"; };
    anzeigen();
  }

  function spielen(teil) {
    var gleich = laeuft && laeuft.folge === folge && laeuft.teil === teil;
    if (gleich) { if (ton.paused) ton.play(); else ton.pause(); return; }
    var t = teil === null ? folge.ganz : folge.teile[teil];
    laeuft = { folge: folge, teil: teil };
    ton.src = url(t.datei);
    ton.play().catch(function () { KW.toast("Abspielen geht gerade nicht. Bist du online?"); });
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: teil === null ? folge.titel : folge.teile[teil].titel, artist: "OMNIVIA Radio", album: datum(folge.datum),
        artwork: [{ src: "icons/icon-512.png", sizes: "512x512", type: "image/png" }] });
      try {
        navigator.mediaSession.setActionHandler("seekbackward", function () { ton.currentTime = Math.max(0, ton.currentTime - 15); });
        navigator.mediaSession.setActionHandler("seekforward", function () { ton.currentTime = Math.min(ton.duration || 0, ton.currentTime + 15); });
      } catch (e) {}
    }
    anzeigen();
  }

  function anzeigen() {
    var an = laeuft && laeuft.folge === folge;
    app.querySelectorAll("[data-p]").forEach(function (b) {
      var meins = an && String(laeuft.teil === null ? "ganz" : laeuft.teil) === b.dataset.p, spielt = meins && !ton.paused;
      b.classList.toggle("an", !!meins);
      b.querySelector(".r-pp").textContent = spielt ? "❚❚" : "▶";
      b.setAttribute("aria-pressed", String(!!spielt));
    });
    var l = $("#leiste"); if (l) l.hidden = !an;
  }

  ton.addEventListener("play", anzeigen);
  ton.addEventListener("pause", anzeigen);
  ton.addEventListener("timeupdate", function () {
    var p = $("#pos"), t = $("#posText");
    if (p && ton.duration) p.value = 100 * ton.currentTime / ton.duration;
    if (t) t.textContent = zeit(ton.currentTime) + " / " + zeit(ton.duration);
  });
  ton.addEventListener("ended", function () {
    // Nach einem Teil gleich den nächsten spielen
    if (laeuft && laeuft.teil !== null && laeuft.teil < laeuft.folge.teile.length - 1 && laeuft.folge === folge) spielen(laeuft.teil + 1);
    else anzeigen();
  });
  ton.addEventListener("error", function () { if (ton.src) KW.toast("Diese Sendung lässt sich gerade nicht laden."); });

  KW.footer && (function () {
    var f = document.createElement("footer"); f.className = "kw-foot";
    f.innerHTML = '<span>Ein Angebot der <a href="../">OMNIVIA Group</a> · Computerstimmen mit Piper · Wetter: Open-Meteo · <a href="../datenschutz/">Datenschutz</a></span>';
    document.body.appendChild(f);
  })();
  laden();
})();
