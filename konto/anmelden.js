// OMNIVIA-Konto – Konto erstellen und anmelden (direkt auf der Konto-Seite, ohne Umweg über den Chat)
// Technisch ist das Konto dasselbe wie früher: Schlüssel-Paar, Notfall-Code, Tresor. Nur die Bedienung ist neu.
(function () {
  "use strict";
  var K = window.FCK, FC = window.FC, O = window.OKONTO;
  var EMOJIS = ["🦊", "🐼", "🐸", "🐱", "🐶", "🦁", "🐯", "🐵", "🐧", "🦄", "🐙", "🐝", "🐢", "🦖", "🚀", "⭐", "🌈", "⚽", "🎮", "🎧"];
  var FARBEN = ["#4338ca", "#0f766e", "#b8235a", "#c2410c", "#15803d", "#6d3fd6", "#0369a1", "#a36b00"];
  var zufall = function (l) { return l[Math.floor(Math.random() * l.length)]; };
  var A = window.KANMELD = {};

  function istVerboten(e) { return /PERMISSION|permission/i.test(String(e && (e.code || e.message))); }
  async function chatServer() {
    try { return await FC.server(); }
    catch (e) { throw new Error("Keine Verbindung zum Server. Bist du online?"); }
  }
  async function speichern(ich, priv) {
    await FC.lokal.leg("ich", priv, "priv");
    await FC.lokal.leg("ich", ich, "profil");
  }

  /* Neues Konto: Spitzname, OMNIVIA-ID und Passwort. Gibt das Profil zurück (mit Notfall-Code). */
  A.erstellen = async function (name, idRoh, pw) {
    name = String(name || "").trim().replace(/\s+/g, " ").slice(0, 30);
    if (!name) throw new Error("Bitte gib einen Spitznamen ein.");
    var idName = O.idSauber(idRoh), f = O.idFehler(idName);
    if (f) throw new Error("OMNIVIA-ID: " + f);
    f = O.passwortFehler(pw, idName);
    if (f) throw new Error(f);
    var frei;
    try { frei = await O.idFrei(idName, null); } catch (e) { throw new Error("Keine Verbindung zum Server. Bist du online?"); }
    if (!frei) throw new Error("Die OMNIVIA-ID " + O.anzeige(idName) + " hat schon jemand. Probier eine andere.");

    var B = await chatServer();
    var code = K.neuerCode(), paar = await K.neuesPaar(), ek = await K.oeffentlich(paar), fp = await K.fingerabdruck(ek), cid = K.id(12);
    var schloss = await K.schloss(code);
    try {
      await B.setz("schloss/" + cid, schloss);
      await B.setz("geraete/" + cid + "/" + B.uid, schloss);
      await B.setz("nutzer/" + cid, { name: name, em: zufall(EMOJIS), farbe: zufall(FARBEN), ek: ek, fp: fp, zeit: B.TS });
      var jwk = await K.privatExport(paar);
      await B.setz("tresor/" + (await K.tresorName(code)), await K.tresorZu(code, { cid: cid, priv: jwk, v: 1 }));
    } catch (e) {
      throw new Error(istVerboten(e) ? "Der Server ist noch nicht fertig eingerichtet. (Für den Chef: Firebase-Regeln prüfen.)" : "Keine Verbindung zum Server. Versuch es gleich nochmal.");
    }
    var p = await B.hol("nutzer/" + cid);
    var ich = { cid: cid, name: name, em: p.em, farbe: p.farbe, bild: null, bildV: 0, ek: ek, fp: fp, code: code, codeOk: true, lesen: true, angelegt: Date.now() };
    await speichern(ich, await K.privatImport(jwk, false));
    O.merke(ich);
    // OMNIVIA-ID und Passwort dazu
    var fehler = null;
    try { await O.idSetzen(ich, idName); } catch (e) { fehler = "Die OMNIVIA-ID konnte nicht gespeichert werden" + (istVerboten(e) ? " (Für den Chef: Firebase-Regeln fürs Konto fehlen)." : ": " + (e.message || "Fehler") + "."); }
    if (!fehler) {
      try { await O.passwortSetzen(ich, pw); } catch (e) { fehler = "Das Passwort konnte nicht gespeichert werden" + (istVerboten(e) ? " (Für den Chef: Die neuen Firebase-Regeln fürs Konto fehlen noch)." : "."); }
    }
    return { ich: ich, fehler: fehler };
  };

  /* Mit dem Notfall-Code (Wiederherstellungs-Code) auf dieses Gerät holen */
  A.mitCode = async function (codeRoh) {
    var code = K.codeSauber(codeRoh);
    if (!code) throw new Error("Der Notfall-Code hat 20 Zeichen, z. B. K7PM-X4QA-9TRB-…. Prüf ihn nochmal.");
    var B = await chatServer();
    var t = await B.hol("tresor/" + (await K.tresorName(code)));
    if (!t) throw new Error("Zu diesem Code gibt es kein Konto.");
    var inhalt;
    try { inhalt = await K.tresorAuf(code, t); } catch (e) { throw new Error("Der Code passt nicht."); }
    await B.setz("geraete/" + inhalt.cid + "/" + B.uid, await K.schloss(code));
    var p = await B.hol("nutzer/" + inhalt.cid);
    if (!p) throw new Error("Dieses Konto gibt es nicht mehr.");
    var ich = { cid: inhalt.cid, name: p.name, em: p.em, farbe: p.farbe, bild: null, bildV: 0, ek: p.ek, fp: p.fp, code: code, codeOk: true, lesen: true, angelegt: Date.now() };
    await speichern(ich, await K.privatImport(inhalt.priv, false));
    O.merke(ich);
    return ich;
  };

  /* Mit OMNIVIA-ID + Passwort */
  A.mitPasswort = async function (idRoh, pw) {
    var r = await O.mitPasswort(idRoh, pw);
    return A.mitCode(r.code);
  };

  /* Mit dem QR-Code von einem anderen Gerät */
  A.mitQr = async function (u) {
    return A.mitCode(await O.uebergabeHolen(u));
  };
})();
