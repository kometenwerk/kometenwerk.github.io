/* OMNIVIA-Konto – ein Konto für alle OMNIVIA-Apps
   Das Konto ist dein FIDELIA-Chat-Konto (gleiche Seite, gleicher Speicher).
   - OMNIVIA-ID: name@omnivia – ein eindeutiger Name, KEINE echte E-Mail-Adresse
   - Abgleich: App-Daten Ende-zu-Ende-verschlüsselt mit einem Schlüssel aus deinem
     Wiederherstellungs-Code. Der Server sieht nur Zeichensalat. */
(function () {
  "use strict";
  if (window.OKONTO) return;   // schon geladen (z. B. im Chat und durch kw.js)
  var S = crypto.subtle, TE = new TextEncoder(), TD = new TextDecoder();
  var DEMO = (location.search.match(/[?&]demo=([a-z0-9]{1,12})/) || [])[1] || null;
  var KO = window.OKONTO = {};
  KO.DEMO = DEMO;
  var CACHE = "omnivia-konto" + (DEMO ? "-demo-" + DEMO : "");
  var META = CACHE + "-abgleich";

  KO.HINWEIS = "Das ist deine OMNIVIA-ID – keine echte E-Mail-Adresse. Damit erkennen dich Freunde in allen OMNIVIA-Apps. E-Mails kann man hierhin nicht schicken.";

  /* Apps, deren Daten mitreisen können (alle speichern in localStorage) */
  KO.APPS = [
    { key: "kw-planer", ordner: "planer", name: "FIDELIA Planer", sym: "📅" },
    { key: "kw-einkauf", ordner: "einkauf", name: "FIDELIA Einkauf", sym: "🛒" },
    { key: "kw-lernen", ordner: "lernen", name: "FIDELIA Lernen", sym: "🤖" },
    { key: "kw-sprachen", ordner: "sprachen", name: "FIDELIA Sprachen", sym: "🗣️" },
    { key: "kw-klasse", ordner: "klasse", name: "FIDELIA Klasse", sym: "🏫" },
    { key: "kw-mathe", ordner: "mathe", name: "FIDELIA Mathe-Trainer", sym: "➗" },
    { key: "kw-quiz", ordner: "quiz", name: "FIDELIA Quiz", sym: "❓" },
    { key: "kw-fokus", ordner: "fokus", name: "FIDELIA Fokus", sym: "⏱️" },
    { key: "kw-geld", ordner: "taschengeld", name: "FIDELIA Taschengeld", sym: "💶" },
    { key: "kw-abo", ordner: "abo", name: "FIDELIA Abo-Check", sym: "🔁" },
    { key: "kw-ausleihe", ordner: "ausleihe", name: "FIDELIA Ausleihe", sym: "🤝" },
    { key: "kw-kueche", ordner: "kueche", name: "FIDELIA Küche", sym: "🍳" },
    { key: "kw-pet", ordner: "pet", name: "FIDELIA Pet", sym: "🐾" }
  ];
  function appVon(key) { for (var i = 0; i < KO.APPS.length; i++) if (KO.APPS[i].key === key) return KO.APPS[i]; return null; }
  KO.appVon = appVon;

  /* ---------- kleine Helfer ---------- */
  function b64(buf) { var b = new Uint8Array(buf), s = ""; for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64(s) { s = String(s).replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var r = atob(s), b = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) b[i] = r.charCodeAt(i); return b; }
  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ("0" + x.toString(16)).slice(-2); }).join(""); }
  function sha(t) { return S.digest("SHA-256", TE.encode(t)).then(hex); }
  function zufallHex(n) { return hex(crypto.getRandomValues(new Uint8Array(n))); }
  function lies(k, f) { try { var r = localStorage.getItem(k); return r == null ? f : JSON.parse(r); } catch (e) { return f; } }
  function schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- Wer bin ich? (aus dem FIDELIA Chat auf diesem Gerät) ---------- */
  KO.ich = function () {
    return new Promise(function (ok) {
      var r;
      try { r = indexedDB.open("fidelia-chat" + (DEMO ? "-demo-" + DEMO : "")); } catch (e) { return ok(null); }
      // Gibt es den Chat-Speicher noch nicht, nichts anlegen (sonst stört es den Chat später)
      r.onupgradeneeded = function () { try { r.transaction.abort(); } catch (e) {} };
      r.onerror = function () { ok(null); };
      r.onblocked = function () { ok(null); };
      r.onsuccess = function () {
        var d = r.result;
        if (!d.objectStoreNames.contains("ich")) { d.close(); return ok(null); }
        var g = d.transaction("ich", "readonly").objectStore("ich").get("profil");
        g.onsuccess = function () { d.close(); var p = g.result; ok(p && p.cid && p.code ? p : null); };
        g.onerror = function () { d.close(); ok(null); };
      };
    });
  };

  /* Kurzinfo für den Konto-Knopf in allen Apps (ohne Geheimnisse) */
  KO.cache = function () { return lies(CACHE, null); };
  KO.merke = function (ich, id) {
    if (!ich) { try { localStorage.removeItem(CACHE); } catch (e) {} return; }
    var alt = KO.cache() || {};
    schreib(CACHE, { name: ich.name || "", em: ich.em || "", farbe: ich.farbe || "#312e81", id: id === undefined ? (alt.id || null) : id });
  };

  /* ---------- Server ---------- */
  var CFG = { apiKey: "AIzaSyBaCkktmwGDgr6v_8p85aa2Fl6NsjODFMQ", authDomain: "krawallzoo.firebaseapp.com", databaseURL: "https://krawallzoo-default-rtdb.europe-west1.firebasedatabase.app", projectId: "krawallzoo", storageBucket: "krawallzoo.firebasestorage.app" };
  var FB = "https://cdn.jsdelivr.net/npm/firebase@10.12.2/";
  function skript(src) { return new Promise(function (ok, nein) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { nein(new Error("Laden fehlgeschlagen")); }; document.head.appendChild(s); }); }
  function zeitlimit(p, ms) { return Promise.race([p, new Promise(function (_, n) { setTimeout(function () { n(new Error("offline")); }, ms); })]); }

  function fire() {
    return zeitlimit((async function () {
      if (!window.firebase) await skript(FB + "firebase-app-compat.js");
      if (!firebase.auth) await skript(FB + "firebase-auth-compat.js");
      if (!firebase.database) await skript(FB + "firebase-database-compat.js");
      if (!firebase.apps.length) firebase.initializeApp(CFG);
      var d = firebase.database(), auth = firebase.auth();
      await new Promise(function (r) { var un = auth.onAuthStateChanged(function () { un(); r(); }); });
      if (!auth.currentUser) await auth.signInAnonymously();
      return {
        uid: auth.currentUser.uid, TS: firebase.database.ServerValue.TIMESTAMP,
        hol: function (p) { return d.ref(p).once("value").then(function (s) { return s.val(); }); },
        setz: function (p, v) { return d.ref(p).set(v); },
        weg: function (p) { return d.ref(p).remove(); }
      };
    })(), 15000);
  }
  /* Übungs-Server im Browser: ?demo=anna (passt zu chat/?demo=anna) */
  function demo() {
    var KEY = "okonto-demo-baum";
    function baum() { return lies(KEY, {}); }
    function teile(p) { return String(p).split("/").filter(Boolean); }
    function bei(b, p) { var t = teile(p), x = b; for (var i = 0; i < t.length; i++) { if (x == null || typeof x !== "object") return null; x = x[t[i]]; } return x === undefined ? null : x; }
    function setze(p, v) {
      var b = baum(), t = teile(p), x = b;
      for (var i = 0; i < t.length - 1; i++) { if (typeof x[t[i]] !== "object" || x[t[i]] === null) x[t[i]] = {}; x = x[t[i]]; }
      if (v == null) delete x[t[t.length - 1]]; else x[t[t.length - 1]] = JSON.parse(JSON.stringify(v, function (k, w) { return w && w[".sv"] ? Date.now() : w; }));
      schreib(KEY, b);
    }
    return Promise.resolve({
      uid: "uid-" + DEMO, demo: true, TS: { ".sv": "timestamp" },
      hol: function (p) { return Promise.resolve(bei(baum(), p)); },
      setz: function (p, v) { setze(p, v); return Promise.resolve(); },
      weg: function (p) { setze(p, null); return Promise.resolve(); }
    });
  }
  var serverP = null;
  KO.server = function () {
    if (!serverP) { serverP = DEMO ? demo() : fire(); serverP.catch(function () { serverP = null; }); }
    return serverP;
  };
  /* Dieses Gerät beim Konto anmelden (wie im Chat: Gerät + Schloss aus dem Code) */
  var verbundenP = null;
  KO.verbinden = function (ich) {
    if (!verbundenP) {
      verbundenP = KO.server().then(async function (B) {
        if (!B.demo) await B.setz("fchat/geraete/" + ich.cid + "/" + B.uid, await sha("fidelia-chat/schloss/" + ich.code));
        return B;
      });
      verbundenP.catch(function () { verbundenP = null; });
    }
    return verbundenP;
  };

  /* ---------- OMNIVIA-ID ---------- */
  var RESERVIERT = /^(omnivia|admin|administrator|support|hilfe|team|chef|kometenwerk|fidelia|flaressa|aoris|system|root|info|kontakt|offiziell|official|moderator|mod|sofie|thorsten)$/;
  KO.idSauber = function (s) { return String(s || "").trim().toLowerCase().replace(/^@/, "").replace(/@omnivia$/, ""); };
  KO.idFehler = function (s) {
    s = KO.idSauber(s);
    if (s.length < 3) return "Mindestens 3 Zeichen.";
    if (s.length > 20) return "Höchstens 20 Zeichen.";
    if (!/^[a-z0-9_-]+$/.test(s)) return "Nur kleine Buchstaben a–z, Zahlen, _ und - (keine Umlaute, kein Punkt, kein Leerzeichen).";
    if (!/^[a-z0-9]/.test(s) || !/[a-z0-9]$/.test(s)) return "Am Anfang und Ende muss ein Buchstabe oder eine Zahl stehen.";
    if (/[_-]{2}/.test(s)) return "Keine zwei Zeichen _ oder - hintereinander.";
    if (RESERVIERT.test(s)) return "Diesen Namen haben wir für OMNIVIA reserviert.";
    return null;
  };
  KO.anzeige = function (id) { return id ? id + "@omnivia" : ""; };

  KO.meineId = async function (ich) {
    var B = await KO.server();
    var id = await B.hol("konto/profil/" + ich.cid + "/id");
    KO.merke(ich, id || null);
    return id || null;
  };
  KO.idFrei = async function (name, cid) {
    var B = await KO.server();
    var wer = await B.hol("konto/ids/" + name);
    if (!wer || wer === cid) return true;
    // Alter, verlassener Eintrag? Dann ist der Name wieder frei.
    return (await B.hol("konto/profil/" + wer + "/id")) !== name;
  };
  KO.idSetzen = async function (ich, roh) {
    var name = KO.idSauber(roh), f = KO.idFehler(name);
    if (f) throw new Error(f);
    var B = await KO.verbinden(ich);
    var alt = await B.hol("konto/profil/" + ich.cid + "/id");
    if (alt === name) return name;
    if (!(await KO.idFrei(name, ich.cid))) throw new Error("Diese ID hat schon jemand.");
    await B.setz("konto/profil/" + ich.cid + "/id", name);
    try { await B.setz("konto/ids/" + name, ich.cid); }
    catch (e) {
      try { if (alt) await B.setz("konto/profil/" + ich.cid + "/id", alt); else await B.weg("konto/profil/" + ich.cid + "/id"); } catch (e2) {}
      throw new Error("Diese ID hat gerade jemand anderes genommen.");
    }
    if (alt) await B.weg("konto/ids/" + alt).catch(function () {});
    KO.merke(ich, name);
    return name;
  };
  KO.idFreigeben = async function (ich) {
    var B = await KO.verbinden(ich);
    var alt = await B.hol("konto/profil/" + ich.cid + "/id");
    if (alt) await B.weg("konto/ids/" + alt).catch(function () {});
    await B.weg("konto/profil/" + ich.cid + "/id");
    KO.merke(ich, null);
  };

  /* ---------- Abgleich zwischen deinen Geräten ---------- */
  var schluessel = {};
  function syncSchluessel(ich, app) {
    var k = ich.cid + "|" + app;
    if (!schluessel[k]) {
      schluessel[k] = S.importKey("raw", TE.encode("omnivia-konto/" + ich.code), "HKDF", false, ["deriveKey"]).then(function (basis) {
        return S.deriveKey({ name: "HKDF", hash: "SHA-256", salt: TE.encode("omnivia-konto/abgleich/v1/" + ich.cid), info: TE.encode(app) }, basis, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      });
    }
    return schluessel[k];
  }
  function appId(key) { return String(key).replace(/^kw-/, ""); }
  function pfad(ich, key) { return "konto/sync/" + ich.cid + "/" + appId(key); }

  KO.syncListe = function () { return lies(META + "-an", {}); };
  KO.syncSetzen = function (key, an) { var l = KO.syncListe(); if (an) l[key] = true; else delete l[key]; schreib(META + "-an", l); };
  KO.meta = function () { return lies(META, {}); };
  function metaSetzen(key, m) { var a = KO.meta(); a[key] = m; schreib(META, a); }

  async function hoch(ich, B, key, text, h) {
    var iv = crypto.getRandomValues(new Uint8Array(12)), v = zufallHex(12);
    var ct = await S.encrypt({ name: "AES-GCM", iv: iv, additionalData: TE.encode(ich.cid + "|" + appId(key)) }, await syncSchluessel(ich, appId(key)), TE.encode(text));
    var ctT = b64(ct);
    if (ctT.length > 4000000) throw new Error("zu groß");
    await B.setz(pfad(ich, key), { v: v, iv: b64(iv), ct: ctT, zeit: B.TS });
    metaSetzen(key, { h: h, v: v, zeit: Date.now() });
  }
  async function auf(ich, key, r) {
    var pt = await S.decrypt({ name: "AES-GCM", iv: unb64(r.iv), additionalData: TE.encode(ich.cid + "|" + appId(key)) }, await syncSchluessel(ich, appId(key)), unb64(r.ct));
    return TD.decode(pt);
  }
  function sichern(key, text) { try { if (text != null) localStorage.setItem(key + "-vor-abgleich", text); } catch (e) {} }

  /* Ergebnis: "leer" | "gleich" | "hoch" | "runter" */
  KO.abgleich = async function (ich, key, frage) {
    var B = await KO.verbinden(ich);
    var m = KO.meta()[key] || {};
    var lokal = null; try { lokal = localStorage.getItem(key); } catch (e) {}
    var hl = lokal == null ? null : await sha(lokal);
    var r = await B.hol(pfad(ich, key));
    if (!r) {
      if (lokal == null) return "leer";
      await hoch(ich, B, key, lokal, hl); return "hoch";
    }
    var lokalNeu = lokal != null && hl !== m.h, fernNeu = r.v !== m.v;
    if (!fernNeu) {
      if (!lokalNeu) return "gleich";
      await hoch(ich, B, key, lokal, hl); return "hoch";
    }
    var text = await auf(ich, key, r), hf = await sha(text);
    if (hf === hl) { metaSetzen(key, { h: hl, v: r.v, zeit: Date.now() }); return "gleich"; }
    if (lokalNeu) {
      // Auf beiden Geräten geändert → fragen. Die andere Version bleibt als Sicherung auf diesem Gerät.
      var wahl = frage ? await frage(appVon(key), r.zeit) : "dort";
      if (wahl === "hier") { sichern(key, text); await hoch(ich, B, key, lokal, hl); return "hoch"; }
    }
    sichern(key, lokal);
    try { localStorage.setItem(key, text); } catch (e) { throw new Error("Auf diesem Gerät ist kein Platz mehr."); }
    metaSetzen(key, { h: hf, v: r.v, zeit: Date.now() });
    return "runter";
  };
  KO.allesLoeschen = async function (ich) {
    var B = await KO.verbinden(ich);
    await B.weg("konto/sync/" + ich.cid);
    schreib(META, {}); schreib(META + "-an", {});
  };

  /* ---------- Anmelden mit OMNIVIA-ID + Passwort ----------
     Auf dem Server liegt nur der Wiederherstellungs-Code, verschlüsselt mit deinem Passwort
     (PBKDF2, 600 000 Runden + AES-GCM). Das Passwort selbst verlässt nie dein Gerät. */
  var PW_RUNDEN = 600000;
  var SCHLECHT = /^(1234567890?|0123456789|passwort\d*|password\d*|qwertzuiop|qwertyuiop|asdfghjkl|hallo\d+|omnivia\d*|fidelia\d*)$/i;
  function pwSchluessel(pw, salz, runden) {
    return S.importKey("raw", TE.encode("omnivia-konto/passwort/" + pw), "PBKDF2", false, ["deriveKey"]).then(function (b) {
      return S.deriveKey({ name: "PBKDF2", salt: salz, iterations: runden, hash: "SHA-256" }, b, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  KO.passwortFehler = function (pw, id) {
    pw = String(pw || "");
    if (pw.length < 10) return "Mindestens 10 Zeichen. Tipp: ein kurzer Satz, z. B. „Mein Hund frisst 3 Äpfel“.";
    if (pw.length > 128) return "Höchstens 128 Zeichen.";
    if (/^(.)\1+$/.test(pw) || SCHLECHT.test(pw)) return "Das errät man zu leicht. Nimm etwas Eigenes.";
    if (id && pw.toLowerCase().indexOf(String(id).toLowerCase()) >= 0) return "Deine OMNIVIA-ID darf nicht im Passwort stehen.";
    return null;
  };
  KO.hatPasswort = async function (ich) {
    var B = await KO.server();
    return !!(await B.hol("konto/schluessel/" + ich.cid + "/s"));
  };
  KO.passwortSetzen = async function (ich, pw) {
    var id = (KO.cache() || {}).id, f = KO.passwortFehler(pw, id);
    if (f) throw new Error(f);
    var B = await KO.verbinden(ich);
    var salz = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    var ct = await S.encrypt({ name: "AES-GCM", iv: iv, additionalData: TE.encode("omnivia-konto/passwort/" + ich.cid) }, await pwSchluessel(pw, salz, PW_RUNDEN), TE.encode(ich.code));
    await B.setz("konto/schluessel/" + ich.cid, { s: b64(salz), iv: b64(iv), ct: b64(ct), n: PW_RUNDEN, zeit: B.TS });
  };
  KO.passwortWeg = async function (ich) {
    var B = await KO.verbinden(ich);
    await B.weg("konto/schluessel/" + ich.cid);
  };
  /* Gibt { cid, code } zurück – den Rest (Gerät anmelden, Profil holen) macht der Chat */
  KO.mitPasswort = async function (idRoh, pw) {
    var name = KO.idSauber(idRoh);
    if (!name || KO.idFehler(name)) throw new Error("Bitte gib deine OMNIVIA-ID ein, z. B. lena@omnivia.");
    if (!pw) throw new Error("Bitte gib dein Passwort ein.");
    var B = await KO.server();
    var cid = await B.hol("konto/ids/" + name);
    if (!cid || (await B.hol("konto/profil/" + cid + "/id")) !== name) throw new Error("Die OMNIVIA-ID " + KO.anzeige(name) + " gibt es nicht.");
    var t = await B.hol("konto/schluessel/" + cid);
    if (!t) throw new Error("Für dieses Konto ist noch kein Passwort festgelegt. Melde dich einmal mit dem QR-Code oder dem Wiederherstellungs-Code an und leg dann im OMNIVIA-Konto ein Passwort fest.");
    var code;
    try {
      var pt = await S.decrypt({ name: "AES-GCM", iv: unb64(t.iv), additionalData: TE.encode("omnivia-konto/passwort/" + cid) }, await pwSchluessel(pw, unb64(t.s), Math.max(100000, t.n || PW_RUNDEN)), unb64(t.ct));
      code = TD.decode(pt);
    } catch (e) { throw new Error("Das Passwort stimmt nicht."); }
    return { cid: cid, code: code };
  };

  /* ---------- Neues Gerät per QR-Code ----------
     Das alte Gerät legt den Code für 5 Minuten verschlüsselt ab. Der Schlüssel steht nur im QR-Code,
     der Server kennt ihn nicht. Nach dem Scannen wird der Eintrag sofort gelöscht. */
  var UE_MIN = 5;
  function ueberName(t) { return sha("omnivia-konto/uebergabe/" + t); }
  KO.uebergabeStart = async function (ich) {
    var B = await KO.verbinden(ich);
    var t = b64(crypto.getRandomValues(new Uint8Array(16))), roh = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
    var key = await S.importKey("raw", roh, "AES-GCM", false, ["encrypt"]);
    var ct = await S.encrypt({ name: "AES-GCM", iv: iv, additionalData: TE.encode("omnivia-konto/uebergabe") }, key, TE.encode(ich.code));
    var h = await ueberName(t), bis = Date.now() + UE_MIN * 60000;
    await B.setz("konto/uebergabe/" + h, { iv: b64(iv), ct: b64(ct), bis: bis });
    var link = new URL("../konto/" + (DEMO ? "?demo=" + DEMO : "") + "#neu=" + t + "." + b64(roh), location.href).href;
    return { link: link, h: h, bis: bis };
  };
  KO.uebergabeNochDa = async function (h) { var B = await KO.server(); return !!(await B.hol("konto/uebergabe/" + h)); };
  KO.uebergabeAbbrechen = async function (h) { var B = await KO.server(); await B.weg("konto/uebergabe/" + h).catch(function () {}); };
  KO.uebergabeAusText = function (text) { var m = String(text || "").match(/neu=([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{43})/); return m ? { t: m[1], k: m[2] } : null; };
  /* Neues Gerät: gibt den Wiederherstellungs-Code zurück */
  KO.uebergabeHolen = async function (u) {
    var B = await KO.server(), h = await ueberName(u.t);
    var r = await B.hol("konto/uebergabe/" + h);
    if (!r || r.bis < Date.now()) throw new Error("Dieser QR-Code ist abgelaufen. Lass dir auf deinem anderen Gerät einen neuen zeigen.");
    var code;
    try {
      var key = await S.importKey("raw", unb64(u.k), "AES-GCM", false, ["decrypt"]);
      code = TD.decode(await S.decrypt({ name: "AES-GCM", iv: unb64(r.iv), additionalData: TE.encode("omnivia-konto/uebergabe") }, key, unb64(r.ct)));
    } catch (e) { throw new Error("Dieser QR-Code passt nicht. Lass dir einen neuen zeigen."); }
    await B.weg("konto/uebergabe/" + h).catch(function () {});
    return code;
  };

  /* Fenster: Welche Version behalten? */
  KO.frage = function (app, zeit) {
    return new Promise(function (ok) {
      var w = document.createElement("div");
      w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
      w.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:12px";
      var wann = zeit ? new Date(zeit).toLocaleString("de-DE", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
      w.innerHTML = '<div style="background:var(--card,#fff);color:var(--ink,#101826);border-radius:18px;padding:18px;max-width:460px;width:100%;font-family:inherit">' +
        '<b style="font-size:1.1rem">' + (app ? app.sym + " " + app.name : "App") + ' wurde zweimal geändert</b>' +
        '<p style="margin:8px 0 14px">Auf diesem Gerät und auf einem anderen Gerät' + (wann ? " (" + wann + ")" : "") + ' gibt es neue Änderungen. Welche Version willst du behalten? Die andere bleibt als Sicherung auf diesem Gerät.</p>' +
        '<div style="display:grid;gap:8px"><button type="button" class="btn primary" data-w="hier">📱 Die von diesem Gerät</button><button type="button" class="btn" data-w="dort">☁️ Die vom anderen Gerät</button></div></div>';
      w.onclick = function (e) { var b = e.target.closest("[data-w]"); if (!b) return; w.remove(); ok(b.dataset.w); };
      document.body.appendChild(w);
      w.querySelector("button").focus();
    });
  };

  /* In einer App: beim Öffnen holen, nach Änderungen hochladen */
  KO.auto = async function (key) {
    var ich = await KO.ich();
    if (!ich || !appVon(key)) return;
    KO.merke(ich);
    KO.meineId(ich).catch(function () {});
    var laeuft = false, wieder = false;
    async function lauf() {
      if (laeuft) { wieder = true; return; }
      laeuft = true;
      try {
        var e = await KO.abgleich(ich, key, KO.frage);
        if (e === "runter") {
          var marke = "okonto-neu-" + key;
          if (sessionStorage.getItem(marke) !== String(KO.meta()[key].v)) { sessionStorage.setItem(marke, String(KO.meta()[key].v)); location.reload(); return; }
        }
      } catch (err) { /* offline – nächstes Mal */ }
      laeuft = false;
      if (wieder) { wieder = false; lauf(); }
    }
    var t = null, orig = window.KW && KW.save;
    if (orig) KW.save = function (k) { var r = orig.apply(KW, arguments); if (k === key) { clearTimeout(t); t = setTimeout(lauf, 4000); } return r; };
    document.addEventListener("visibilitychange", function () { clearTimeout(t); lauf(); });
    window.addEventListener("online", lauf);
    lauf();
  };
})();
