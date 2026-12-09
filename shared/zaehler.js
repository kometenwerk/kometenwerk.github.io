/* OMNIVIA – anonymer Besucher-Zähler für alle Seiten, Apps und Spiele.

   Was gezählt wird (pro Tag, Zeitzone Berlin):
   - welche Seite/App geöffnet wurde (z. B. "quiz", "start", "spiele-arcade")
   - woher man kam: google, bing, duckduckgo, ecosia, yahoo, suche (andere Suchmaschine),
     direkt (Adresse/Lesezeichen), app (installierte App), intern (von unserer eigenen Seite), link (andere Website)

   Datenschutz:
   - keine Cookies, keine IP-Adresse, kein Name, kein Konto
   - jedes Gerät bekommt eine Zufalls-Nummer, die JEDEN TAG neu gewürfelt wird
     → man kann nicht sehen, ob jemand gestern schon da war
   - pro Gerät, Tag und App wird höchstens einmal gezählt
   - abschalten: localStorage "omni-zaehler-aus" = "1" (Knopf auf der Datenschutz-Seite)

   Einbinden: kommt automatisch über shared/site.js und shared/zurueck.js (und damit über kw.js).
   Andere Seiten: <script src="../shared/zaehler.js" defer></script>
   Daten: Firebase (Projekt krawallzoo) unter zaehler/tage/<JJJJ-MM-TT>/<app>/<geraet> = "<herkunft>"
   Regeln: statistik/FIREBASE_REGEL_ZAEHLER.json · Auswertung: /statistik/ (nur für den Chef)
*/
(function () {
  "use strict";
  if (window.__omniZaehler) return;
  window.__omniZaehler = true;

  var DB = "https://krawallzoo-default-rtdb.europe-west1.firebasedatabase.app";
  var KEY = "omni-zaehler";
  var HERKUNFT = /^(google|bing|duckduckgo|ecosia|yahoo|suche|direkt|app|intern|link)$/;

  try {
    // Nicht zählen: beim Entwickeln, in Vorschau-Rahmen, im Demo-Modus, bei Abschaltung
    var h = location.hostname;
    if (location.protocol !== "https:" || h === "localhost" || h === "127.0.0.1") return;
    try { if (window.self !== window.top) return; } catch (e) { return; }
    if (/[?&]demo\b/.test(location.search)) return;
    if (localStorage.getItem("omni-zaehler-aus") === "1") return;
    if (navigator.webdriver) return;
  } catch (e) { return; }

  // Welche App? Aus dem Pfad: "/quiz/" → "quiz", "/" → "start", "/spiele/arcade/" → "spiele-arcade"
  function appName() {
    var p = location.pathname.replace(/index\.html$/, "").replace(/\.html$/, "").replace(/^\/+|\/+$/g, "");
    var teile = p ? p.toLowerCase().split("/").slice(0, 2) : ["start"];
    var n = teile.join("-").replace(/[^a-z0-9-]/g, "").slice(0, 40);
    return n || "start";
  }

  function herkunft() {
    try {
      if ((window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || navigator.standalone) return "app";
      var r = document.referrer;
      if (!r) return "direkt";
      var host = new URL(r).hostname.toLowerCase();
      if (host === location.hostname) return "intern";
      if (/google/.test(host)) return "google";
      if (/(^|\.)bing\./.test(host)) return "bing";
      if (/duckduckgo/.test(host)) return "duckduckgo";
      if (/ecosia/.test(host)) return "ecosia";
      if (/yahoo/.test(host)) return "yahoo";
      if (/qwant|startpage|brave|yandex|baidu|ask\.|metager|search|suche/.test(host)) return "suche";
      return "link";
    } catch (e) { return "direkt"; }
  }

  function heute() {
    try { return new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Berlin" }).format(new Date()); }
    catch (e) { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  }

  function zufall() {
    var z = "abcdefghijklmnopqrstuvwxyz0123456789", s = "", a = new Uint8Array(12);
    (window.crypto || window.msCrypto).getRandomValues(a);
    for (var i = 0; i < 12; i++) s += z[a[i] % 36];
    return s;
  }

  function zaehlen() {
    var app = appName();
    if (app === "statistik" || app.indexOf("team") === 0 || app === "kunden-baukasten") return;
    var tag = heute(), st;
    try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { st = null; }
    if (!st || st.tag !== tag || !/^[a-z0-9]{12}$/.test(st.id || "")) st = { tag: tag, id: zufall(), apps: {} };
    if (st.apps[app]) return; // heute schon gezählt
    var her = herkunft();
    if (!HERKUNFT.test(her)) her = "direkt";
    st.apps[app] = 1;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { return; } // ohne Speicher würde jeder Aufruf zählen
    var url = DB + "/zaehler/tage/" + tag + "/" + app + "/" + st.id + ".json";
    try {
      fetch(url, { method: "PUT", body: JSON.stringify(her), keepalive: true, mode: "cors", credentials: "omit", headers: { "Content-Type": "text/plain" } })
        .then(function (r) { if (!r.ok && r.status !== 401) { delete st.apps[app]; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} } })
        .catch(function () { delete st.apps[app]; try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} });
    } catch (e) {}
  }

  // Erst zählen, wenn die Seite steht – bremst nichts aus
  if (document.readyState === "complete") setTimeout(zaehlen, 800);
  else window.addEventListener("load", function () { setTimeout(zaehlen, 800); });
})();
