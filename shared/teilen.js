/* OMNIVIA – Teilen ohne Server: Daten komprimiert in einen Link packen, QR-Code zeigen, über das Handy teilen.
   KWT.packen(obj) -> Promise<string>, KWT.entpacken(str) -> Promise<obj>, KWT.qr(element, text), KWT.teilen(titel, text, url) */
(function () {
  "use strict";
  var KWT = window.KWT = {};
  function b64u(bytes) { var s = ""; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64u(t) { t = t.replace(/-/g, "+").replace(/_/g, "/"); while (t.length % 4) t += "="; var s = atob(t), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  KWT.packen = function (obj) {
    var roh = new TextEncoder().encode(JSON.stringify(obj));
    if (!window.CompressionStream) return Promise.resolve("u" + b64u(roh));
    return new Response(new Blob([roh]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer().then(function (ab) { return "z" + b64u(new Uint8Array(ab)); });
  };
  KWT.entpacken = function (t) {
    var art = t[0], b = unb64u(t.slice(1));
    if (art === "u") return Promise.resolve(JSON.parse(new TextDecoder().decode(b)));
    return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text().then(JSON.parse);
  };
  KWT.link = function (schluessel, obj) { return KWT.packen(obj).then(function (p) { return location.origin + location.pathname + "#" + schluessel + "=" + p; }); };
  KWT.ausLink = function (schluessel) {
    var m = location.hash.match(new RegExp("[#&]" + schluessel + "=([^&]+)"));
    return m ? KWT.entpacken(m[1]) : null;
  };
  KWT.qr = function (el, text) {
    try { var q = window.qrcode(0, "L"); q.addData(text); q.make(); el.innerHTML = q.createSvgTag({ cellSize: 3, margin: 0, scalable: true }); return true; }
    catch (e) { el.textContent = "Zu viele Daten für einen QR-Code – bitte den Link schicken."; return false; }
  };
  KWT.teilen = function (titel, text, url) {
    if (navigator.share) return navigator.share({ title: titel, text: text, url: url }).catch(function () {});
    var voll = text + (url ? "\n" + url : "");
    return (navigator.clipboard ? navigator.clipboard.writeText(voll) : Promise.reject()).then(function () { KW.toast("In die Zwischenablage kopiert – jetzt einfügen und schicken."); }).catch(function () { prompt("Zum Kopieren:", voll); });
  };
  /* Fenster von unten */
  KWT.sheet = function (html, onOpen) {
    var d = document.createElement("dialog"); d.className = "sheet";
    d.innerHTML = '<div class="sheet-in">' + html + "</div>";
    document.body.appendChild(d);
    d.addEventListener("close", function () { d.remove(); });
    d.showModal(); if (onOpen) onOpen(d);
    d.querySelectorAll("[data-x]").forEach(function (b) { b.onclick = function () { d.close(); }; });
    return d;
  };
})();
