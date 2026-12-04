/* ================================================================
   Trailer-Motor für das Video-Studio (OMNIVIA)
   Animierte Werbe-Trailer – nur mit Thorstens Stimme, ohne Figur.
   Echte App-Bilder (keine erfundenen Szenen), animierte Schrift,
   Übergänge, Teilchen, Kamerawackeln und eigene Musik im Takt.
   Formate: h15 (Short 15 s), h30 (Short 30 s), q30 (quer 30 s), q60 (Trailer 60 s)
   ================================================================ */
(function () {
  "use strict";
  var FONT = "'Space Grotesk', Arial, sans-serif";

  /* ---------- Stile je Marke ---------- */
  var STILE = {
    flaressa: { bpm: 128, akzent: "#ff3b3b", hell: "#ffcf33", ueber: ["blitz", "hyper", "glitch", "hyper"], hg: "sterne", wild: 1, kursiv: true,
      hooks: ["BEREIT?", "SPIELZEIT!", "LOS GEHT'S!", "ACHTUNG!"], schluss: ["JETZT SPIELEN!", "LOS!"] },
    fidelia: { bpm: 104, akzent: "#2dd4bf", hell: "#ffffff", ueber: ["kreis", "schieben", "kreis"], hg: "blasen", wild: 0.35, kursiv: false,
      hooks: ["ENDLICH EINFACH!", "SCHLUSS MIT CHAOS!", "KENNST DU DAS?"], schluss: ["JETZT AUSPROBIEREN!"] },
    aoris: { bpm: 112, akzent: "#22d3ee", hell: "#a5f3fc", ueber: ["scan", "glitch", "scan"], hg: "netz", wild: 0.6, kursiv: false,
      hooks: ["STELL DIR VOR …", "KI. GANZ BEI DIR."], schluss: ["PROBIER ES AUS!"] },
    kometenwerk: { bpm: 118, akzent: "#ff8a3c", hell: "#ffd7b3", ueber: ["raster", "schieben", "raster"], hg: "bauplan", wild: 0.5, kursiv: false,
      hooks: ["BAU WAS!", "FÜR TÜFTLER!"], schluss: ["LOSLEGEN!"] },
    omnivia: { bpm: 112, akzent: "#ff8a3c", hell: "#ffcf33", ueber: ["kreis", "blitz", "schieben"], hg: "sterne", wild: 0.5, kursiv: false,
      hooks: ["NEU!", "SCHAU MAL!"], schluss: ["JETZT ÖFFNEN!"] }
  };
  function stil(app) { return STILE[(app && app.marke) || "omnivia"] || STILE.omnivia; }

  /* ---------- Helfer ---------- */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function easeOut(x) { x = clamp(x, 0, 1); return 1 - Math.pow(1 - x, 3); }
  function easeInOut(x) { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; }
  function easeBack(x) { x = clamp(x, 0, 1); var c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); }
  function rgba(hex, a) { var h = String(hex || "#ffffff").replace("#", ""); if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join(""); var n = parseInt(h, 16); return "rgba(" + (n >> 16 & 255) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function rund(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function zufall(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
  function mischen(liste, r) { var a = liste.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

  /* ================================================================
     Planen: Szenenfolge aus App, Format und Sätzen bauen
     ================================================================ */
  function planen(z, app, art, satzVon) {
    var st = stil(app), r = zufall(Date.now() & 0xffffff), takt = 60 / st.bpm;
    var tr = app.trailer || {};
    var bald = app.status === "bald";
    var hook = tr.hook || st.hooks[Math.floor(r() * st.hooks.length)];
    var woerter = (tr.woerter && tr.woerter.length ? tr.woerter : (app.punkte || [])).slice(0, 3).map(function (w) { return String(w).toUpperCase(); });
    while (woerter.length < 3) woerter.push(["KOSTENLOS", "OHNE WERBUNG", "IM BROWSER"][woerter.length]);
    var hatBilder = z.bilder && z.bilder.length;
    var ueber = mischen(st.ueber, r);
    var szenen = [];
    var s1 = satzVon("app_" + app.id, 1), s2 = satzVon("app_" + app.id, 2), s3 = satzVon("app_" + app.id, 3);
    var sHook = satzVon("tr_hook_" + (app.marke || "omnivia")) || satzVon("tr_hook_omnivia");
    var sEnde = satzVon(bald ? "tr_ende_bald" : "tr_ende_fertig");
    var sKi = satzVon("tr_ki");
    function add(o) { szenen.push(o); return o; }
    var b = 0;
    function bildSzene(wort, satz, min) { var o = hatBilder ? { art: "bild", bild: b++ % z.bilder.length, wort: wort, satz: satz, min: min } : { art: "karte", wort: wort, satz: satz, min: min, nr: b++ }; return add(o); }
    if (art === "h15") {
      add({ art: "knall", wort: hook, satz: sHook && sHook.dauer < 2.2 ? sHook : null, min: 1.7 });
      bildSzene(woerter[0], s1 && s1.dauer < 3.8 ? s1 : null, 2.1);
      bildSzene(woerter[1], null, 1.9);
      bildSzene(woerter[2], null, 1.9);
      add({ art: "hoehepunkt", wort: tr.hoehepunkt || st.schluss[0], min: 1.4 });
      add({ art: "logo", satz: sEnde && sEnde.dauer < 3.6 ? sEnde : satzVon(bald ? "tr_ende_bald" : "tr_ende_fertig", 0), min: 3.2 });
    } else if (art === "h30" || art === "q30") {
      add({ art: "knall", wort: hook, satz: sHook, min: 2 });
      add({ art: "name", satz: s1, min: 2.6 });
      bildSzene(woerter[0], s2, 3);
      add({ art: "salve", woerter: woerter, min: 3 });
      bildSzene(woerter[1], s3, 3);
      if (hatBilder && z.bilder.length > 1) add({ art: "stapel", min: 3 });
      bildSzene(woerter[2], null, 2.4);
      add({ art: "hoehepunkt", wort: tr.hoehepunkt || st.schluss[0], min: 1.8 });
      add({ art: "logo", satz: sEnde, min: 4 });
    } else {
      // q60: der große Trailer
      add({ art: "knall", wort: hook, satz: sHook, min: 2.4 });
      add({ art: "name", satz: null, min: 2.4 });
      bildSzene(woerter[0], s1, 4);
      bildSzene(null, s2, 4);
      add({ art: "salve", woerter: woerter, min: 3.4 });
      bildSzene(woerter[1], s3, 4);
      if (hatBilder && z.bilder.length > 1) add({ art: "stapel", min: 3.6 });
      bildSzene(woerter[2], null, 3.4);
      bildSzene(null, null, 3);
      add({ art: "salve", woerter: [st.schluss[0]].concat(woerter.slice(0, 2)), min: 3 });
      if (hatBilder) bildSzene(null, null, 3);
      add({ art: "hoehepunkt", wort: tr.hoehepunkt || st.schluss[0], min: 2.2 });
      add({ art: "logo", satz: sEnde, satz2: sKi, min: 6 });
    }
    // Dauer: so lang wie der Satz braucht, auf ganze Takte gerundet (Schnitte liegen auf dem Beat)
    var t = 0, ui = 0;
    szenen.forEach(function (s, i) {
      var d = Math.max(s.min, s.satz ? (s.satz.dauer || 2.4) + 0.5 : 0);
      if (s.satz2) d += (s.satz2.dauer || 2) + 0.4;
      d = Math.ceil(d / takt - 0.15) * takt;
      s.ab = t; s.d = d; t += d;
      s.ueber = s.art === "logo" ? "blitz" : ueber[ui++ % ueber.length];
      s.seed = Math.floor(r() * 1e6);
      s.zoomRichtung = r() < 0.5 ? 1 : -1;
      s.schwenk = (r() - 0.5) * 2;
    });
    return { stil: st, takt: takt, szenen: szenen, dauer: t + 0.4, hook: hook, woerter: woerter, art: art, bald: bald };
  }

  /* ================================================================
     Bilder vorbereiten: Icon → Punkte für die Logo-Animation
     ================================================================ */
  function logoPunkte(img, n) {
    var pts = [];
    if (!img) return pts;
    try {
      var c = document.createElement("canvas"), s = 120; c.width = s; c.height = s;
      var g = c.getContext("2d"); g.drawImage(img, 0, 0, s, s);
      var d = g.getImageData(0, 0, s, s).data;
      for (var tries = 0; tries < n * 12 && pts.length < n; tries++) {
        var x = Math.floor(Math.random() * s), y = Math.floor(Math.random() * s), i = (y * s + x) * 4;
        if (d[i + 3] > 120) pts.push({ x: x / s - 0.5, y: y / s - 0.5, c: "rgb(" + d[i] + "," + d[i + 1] + "," + d[i + 2] + ")" });
      }
    } catch (e) { /* Bild nicht lesbar – dann ohne Punkte */ }
    return pts;
  }

  /* ================================================================
     Musik im Takt (selbst erzeugt) + Geräusche
     ================================================================ */
  function musik(z) {
    var T = z.tr, c = z.ctx, ziel = z.musikGain, st = T.stil, takt = T.takt / 2, start = c.currentTime + 0.08, schritt = 0, naechste = start;
    T.musikStart = start;
    var moll = [[220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66], [164.81, 196, 246.94]];
    var dur = [[261.63, 329.63, 392], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]];
    var akk = st === STILE.fidelia || st === STILE.omnivia ? dur : moll;
    var rausch = c.createBuffer(1, c.sampleRate * 0.4, c.sampleRate), rd = rausch.getChannelData(0); for (var i = 0; i < rd.length; i++) rd[i] = Math.random() * 2 - 1;
    function osz(f, t, d, typ, v, zu) { var o = c.createOscillator(), gg = c.createGain(); o.type = typ; o.frequency.setValueAtTime(f, t); gg.gain.setValueAtTime(0.0001, t); gg.gain.exponentialRampToValueAtTime(v, t + 0.008); gg.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(gg); gg.connect(zu || ziel); o.start(t); o.stop(t + d + 0.05); }
    function kick(t, v) { var o = c.createOscillator(), gg = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3); o.connect(gg); gg.connect(ziel); o.start(t); o.stop(t + 0.32); }
    function rauschen(t, d, freq, v, typ) { var q = c.createBufferSource(); q.buffer = rausch; var f = c.createBiquadFilter(); f.type = typ || "highpass"; f.frequency.value = freq; var gg = c.createGain(); gg.gain.setValueAtTime(v, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + d); q.connect(f); f.connect(gg); gg.connect(ziel); q.start(t); q.stop(t + d + 0.02); }
    var wild = st.wild;
    T.musikTimer = setInterval(function () {
      if (!z.tr || z.endet) return;
      while (naechste < c.currentTime + 0.3) {
        var t = naechste, sek = t - start, a = akk[Math.floor(schritt / 16) % 4];
        var intro = sek < T.szenen[0].d - 0.05, ende = sek > T.dauer - 0.3;
        if (!ende) {
          if (intro) { if (schritt % 4 === 0) osz(a[0] / 2, t, takt * 3.5, "sawtooth", 0.05 + 0.1 * (sek / T.szenen[0].d)); }
          else {
            if (schritt % 4 === 0) kick(t, 0.55 + 0.45 * wild);
            if (schritt % 8 === 4 && wild > 0.3) rauschen(t, 0.18, 1800, 0.35 * wild, "bandpass");
            if (schritt % 2 === 1) rauschen(t, 0.05, 8000, 0.12, "highpass");
            if (schritt % 2 === 0) osz(a[0] / 2, t, takt * 0.9, wild > 0.7 ? "sawtooth" : "sine", wild > 0.7 ? 0.09 : 0.2);
            if (schritt % 16 === 0) a.forEach(function (f) { osz(f, t, takt * 15, st === STILE.aoris ? "sine" : "triangle", 0.05); });
            // Melodie-Tupfer (Arpeggio)
            if (st !== STILE.kometenwerk || schritt % 2 === 0) osz(a[schritt % 3] * (schritt % 8 < 4 ? 2 : 4), t, takt * 0.7, st === STILE.fidelia ? "triangle" : "square", st === STILE.fidelia ? 0.05 : 0.022);
          }
        }
        naechste += takt; schritt++;
      }
    }, 70);
  }
  function geraeusch(z, art) {
    var c = z.ctx, ziel = z.sfxGain, t = c.currentTime + 0.01;
    try {
      if (art === "einschlag" || art === "boom") {
        var o = c.createOscillator(), gg = c.createGain(); o.frequency.setValueAtTime(art === "boom" ? 90 : 120, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6); gg.gain.setValueAtTime(art === "boom" ? 1 : 0.7, t); gg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9); o.connect(gg); gg.connect(ziel); o.start(t); o.stop(t + 1);
        var n = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate), d = n.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
        var q = c.createBufferSource(); q.buffer = n; var lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = art === "boom" ? 2200 : 3500; var g2 = c.createGain(); g2.gain.value = 0.5; q.connect(lp); lp.connect(g2); g2.connect(ziel); q.start(t);
      } else if (art === "whoosh") {
        var n2 = c.createBuffer(1, c.sampleRate * 0.45, c.sampleRate), d2 = n2.getChannelData(0); for (var j = 0; j < d2.length; j++) d2[j] = Math.random() * 2 - 1;
        var q2 = c.createBufferSource(); q2.buffer = n2; var bp = c.createBiquadFilter(); bp.type = "bandpass"; bp.Q.value = 1.2; bp.frequency.setValueAtTime(400, t); bp.frequency.exponentialRampToValueAtTime(5000, t + 0.4);
        var g3 = c.createGain(); g3.gain.setValueAtTime(0.0001, t); g3.gain.exponentialRampToValueAtTime(0.5, t + 0.2); g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.44); q2.connect(bp); bp.connect(g3); g3.connect(ziel); q2.start(t);
      } else if (art === "riser") {
        var o2 = c.createOscillator(), g4 = c.createGain(); o2.type = "sawtooth"; o2.frequency.setValueAtTime(200, t); o2.frequency.exponentialRampToValueAtTime(1600, t + 1.2); g4.gain.setValueAtTime(0.0001, t); g4.gain.exponentialRampToValueAtTime(0.08, t + 1.1); g4.gain.exponentialRampToValueAtTime(0.0001, t + 1.3); o2.connect(g4); g4.connect(ziel); o2.start(t); o2.stop(t + 1.35);
      } else if (art === "ping") {
        [880, 1318.5].forEach(function (f, k) { var o3 = c.createOscillator(), g5 = c.createGain(); o3.type = "sine"; o3.frequency.value = f; g5.gain.setValueAtTime(0.0001, t + k * 0.08); g5.gain.exponentialRampToValueAtTime(0.25, t + k * 0.08 + 0.01); g5.gain.exponentialRampToValueAtTime(0.0001, t + k * 0.08 + 0.5); o3.connect(g5); g5.connect(ziel); o3.start(t + k * 0.08); o3.stop(t + k * 0.08 + 0.55); });
      }
    } catch (e) { /* Ton ist nicht wichtig genug zum Abstürzen */ }
  }

  /* ================================================================
     Teilchen
     ================================================================ */
  function funken(T, x, y, n, farbe, kraft) {
    for (var i = 0; i < n; i++) { var w = Math.random() * Math.PI * 2, v = (0.3 + Math.random()) * (kraft || 900); T.teile.push({ x: x, y: y, vx: Math.cos(w) * v, vy: Math.sin(w) * v, l: 0.5 + Math.random() * 0.7, a: 0, c: farbe, s: 2 + Math.random() * 4 }); }
  }
  function teilchenZeichnen(T, g, dt) {
    g.save(); g.globalCompositeOperation = "lighter";
    for (var i = T.teile.length - 1; i >= 0; i--) {
      var p = T.teile[i]; p.a += dt; if (p.a > p.l) { T.teile.splice(i, 1); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.93; p.vy = p.vy * 0.93 + 300 * dt;
      var k = 1 - p.a / p.l; g.strokeStyle = p.c; g.globalAlpha = k; g.lineWidth = p.s * k;
      g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); g.stroke();
    }
    g.restore(); g.globalAlpha = 1;
  }

  /* ================================================================
     Hintergründe je Marke
     ================================================================ */
  function hintergrund(T, g, W, H, t, farbe) {
    var st = T.stil;
    var bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, "#05060c"); bg.addColorStop(1, st.hg === "blasen" ? "#101a2b" : "#0d0a1c"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    var i;
    if (st.hg === "sterne") {
      // Sterne fliegen auf die Kamera zu – schneller im Takt
      var tempo = 1 + 0.6 * T.puls;
      for (i = 0; i < 140; i++) {
        var s = T.sterne[i]; s.z -= 0.6 * T.dt * tempo; if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        var sx = W / 2 + s.x / s.z * W * 0.5, sy = H / 2 + s.y / s.z * H * 0.5, sx2 = W / 2 + s.x / (s.z + 0.04) * W * 0.5, sy2 = H / 2 + s.y / (s.z + 0.04) * H * 0.5;
        g.strokeStyle = "rgba(255,255,255," + (1 - s.z).toFixed(2) + ")"; g.lineWidth = (1 - s.z) * 3; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx2, sy2); g.stroke();
      }
    } else if (st.hg === "blasen") {
      for (i = 0; i < 5; i++) { var bx = W * (0.5 + 0.42 * Math.sin(t * 0.25 + i * 1.7)), by = H * (0.5 + 0.4 * Math.cos(t * 0.31 + i * 2.3)), rg = g.createRadialGradient(bx, by, 0, bx, by, Math.max(W, H) * 0.35); rg.addColorStop(0, rgba(i % 2 ? st.akzent : farbe, 0.28)); rg.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg; g.fillRect(0, 0, W, H); }
    } else if (st.hg === "netz") {
      g.strokeStyle = rgba(st.akzent, 0.18); g.lineWidth = 1.5;
      for (i = 0; i < T.knoten.length; i++) { var a = T.knoten[i]; a.x += a.vx * T.dt; a.y += a.vy * T.dt; if (a.x < 0 || a.x > 1) a.vx *= -1; if (a.y < 0 || a.y > 1) a.vy *= -1; }
      for (i = 0; i < T.knoten.length; i++) for (var j = i + 1; j < T.knoten.length; j++) { var p = T.knoten[i], q = T.knoten[j], dd = Math.hypot((p.x - q.x) * W, (p.y - q.y) * H); if (dd < 260) { g.globalAlpha = 1 - dd / 260; g.beginPath(); g.moveTo(p.x * W, p.y * H); g.lineTo(q.x * W, q.y * H); g.stroke(); } }
      g.globalAlpha = 1; g.fillStyle = rgba(st.akzent, 0.7); T.knoten.forEach(function (k) { g.beginPath(); g.arc(k.x * W, k.y * H, 3, 0, 7); g.fill(); });
    } else if (st.hg === "bauplan") {
      g.fillStyle = "#0b1b33"; g.fillRect(0, 0, W, H);
      g.strokeStyle = "rgba(120,180,255,.13)"; g.lineWidth = 1; var gs = 48, off = (t * 20) % gs;
      for (i = -1; i < W / gs + 2; i++) { g.beginPath(); g.moveTo(i * gs - off, 0); g.lineTo(i * gs - off, H); g.stroke(); }
      for (i = -1; i < H / gs + 2; i++) { g.beginPath(); g.moveTo(0, i * gs + off); g.lineTo(W, i * gs + off); g.stroke(); }
      g.strokeStyle = rgba(st.akzent, 0.25); g.lineWidth = 3; g.beginPath(); g.arc(W * 0.8, H * 0.2, 120 + 10 * Math.sin(t), t, t + 4.5); g.stroke();
    }
    // Leuchten in App-Farbe
    var rg2 = g.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, Math.max(W, H) * 0.6); rg2.addColorStop(0, rgba(farbe, 0.18 + 0.1 * T.puls)); rg2.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = rg2; g.fillRect(0, 0, W, H);
  }

  /* ================================================================
     Bausteine: Bild, Wort, Karte
     ================================================================ */
  // Bild mit Kamerafahrt; dahinter unscharf vergrößert (Tiefe)
  function bildFlug(T, g, W, H, img, lt, d, s, farbe) {
    var hoch = H > W, k = lt / d;
    // Hintergrund: dasselbe Bild groß, unscharf, dunkel, bewegt sich langsamer (Parallaxe)
    var bs = Math.max(W / img.width, H / img.height) * (1.25 + 0.05 * k), bw = img.width * bs, bh = img.height * bs;
    g.save(); g.filter = "blur(30px) brightness(.4) saturate(1.4)"; g.drawImage(img, (W - bw) / 2 + s.schwenk * 40 * k, (H - bh) / 2, bw, bh); g.restore();
    // Vordergrund: Handy-Rahmen (hochkant-Bilder) oder großes Bild
    var hochBild = img.height > img.width * 1.2;
    var fw, fh;
    if (hochBild) { fh = hoch ? H * 0.7 : H * 0.8; fw = fh * img.width / img.height; } else { fw = hoch ? W * 0.9 : W * 0.72; fh = fw * img.height / img.width; }
    var rein = easeBack(Math.min(1, lt / 0.5)), zoom = 1 + 0.07 * k * s.zoomRichtung + (s.zoomRichtung < 0 ? 0.07 : 0);
    var cx = W / 2 + (1 - rein) * W * 0.6 * (s.seed % 2 ? 1 : -1), cy = (hoch ? H * 0.55 : H * 0.52) + Math.sin(lt * 1.3) * 6;
    var kipp = (1 - rein) * 0.25 * (s.seed % 2 ? 1 : -1) + Math.sin(lt * 0.9) * 0.02;
    g.save(); g.translate(cx, cy); g.rotate(kipp); g.scale(zoom, zoom);
    g.shadowColor = rgba(farbe, 0.8); g.shadowBlur = 60; g.fillStyle = "#000"; rund(g, -fw / 2 - 14, -fh / 2 - 14, fw + 28, fh + 28, hochBild ? 46 : 22); g.fill();
    g.shadowBlur = 0; g.save(); rund(g, -fw / 2, -fh / 2, fw, fh, hochBild ? 36 : 14); g.clip();
    var iz = 1.06 + 0.06 * k; g.drawImage(img, -fw / 2 * iz + s.schwenk * 18 * k, -fh / 2 * iz - 10 * k, fw * iz, fh * iz);
    // Lichtstreifen fährt über das Bild
    var lx = -fw + (k * 2.2 % 1) * fw * 2.4, lg = g.createLinearGradient(lx, 0, lx + 160, 0); lg.addColorStop(0, "rgba(255,255,255,0)"); lg.addColorStop(0.5, "rgba(255,255,255,.16)"); lg.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = lg; g.fillRect(-fw / 2, -fh / 2, fw, fh);
    g.restore();
    g.strokeStyle = rgba(farbe, 0.9); g.lineWidth = 5; rund(g, -fw / 2 - 2, -fh / 2 - 2, fw + 4, fh + 4, hochBild ? 38 : 16); g.stroke();
    g.restore();
    return { y: cy - fh / 2 * zoom, unten: cy + fh / 2 * zoom };
  }
  // Wort knallt rein (mit Nachzieh-Schatten), glüht, zerbricht am Ende in Funken
  function wortKnall(T, g, W, H, wort, lt, d, y, farbe, gross) {
    if (!wort) return;
    var st = T.stil, hoch = H > W;
    var size = gross || (hoch ? 118 : 96);
    g.font = (st.kursiv ? "italic " : "") + "900 " + size + "px " + FONT;
    var breite = g.measureText(wort).width;
    if (breite > W * 0.9) { size = Math.floor(size * W * 0.9 / breite); g.font = (st.kursiv ? "italic " : "") + "900 " + size + "px " + FONT; }
    var rein = Math.min(1, lt / 0.32), raus = clamp((lt - (d - 0.22)) / 0.22, 0, 1);
    if (raus > 0 && !T.zerbrochen[wort + y]) { T.zerbrochen[wort + y] = 1; funken(T, W / 2, y, 50, st.hell, 1100); }
    if (raus >= 1) return;
    var sk = 2.4 - 1.4 * easeBack(rein);
    g.save(); g.textAlign = "center"; g.textBaseline = "middle";
    // Nachzieh-Schatten (Bewegungsunschärfe)
    for (var i = 3; i >= 1; i--) { var sk2 = sk + i * 0.12 * (1 - rein); g.save(); g.translate(W / 2, y); g.rotate(st.kursiv ? -0.05 : 0); g.scale(sk2, sk2); g.globalAlpha = 0.12 * (1 - raus); g.fillStyle = farbe; g.fillText(wort, 0, 0); g.restore(); }
    g.translate(W / 2 + (raus ? (Math.random() - 0.5) * 20 : 0), y); g.rotate(st.kursiv ? -0.05 : 0); g.scale(sk * (1 + raus * 0.3), sk * (1 - raus * 0.2));
    g.globalAlpha = (rein < 1 ? rein : 1) * (1 - raus);
    g.shadowColor = rgba(farbe, 0.95); g.shadowBlur = 30 + 20 * T.puls;
    g.lineJoin = "round"; g.lineWidth = size * 0.14; g.strokeStyle = "rgba(0,0,0,.9)"; g.strokeText(wort, 0, 0);
    g.fillStyle = st.hell; g.fillText(wort, 0, 0);
    g.restore(); g.globalAlpha = 1;
  }
  // Karte für Apps ohne Bilder: Icon mit Kreisbahnen + Merkmal (keine erfundenen Bildschirme)
  function iconKarte(T, g, W, H, lt, d, s, farbe) {
    var hoch = H > W, cx = W / 2, cy = hoch ? H * 0.48 : H * 0.5, r = hoch ? 230 : 170, rein = easeBack(Math.min(1, lt / 0.5));
    g.save(); g.translate(cx, cy);
    for (var i = 0; i < 3; i++) { g.save(); g.rotate(lt * (0.6 + i * 0.3) * (i % 2 ? -1 : 1)); g.strokeStyle = rgba(i === 1 ? T.stil.akzent : farbe, 0.6); g.lineWidth = 4; g.setLineDash([20 + i * 10, 18]); g.beginPath(); g.arc(0, 0, r * (1.25 + i * 0.28) * rein, 0, 7); g.stroke(); g.restore(); }
    g.setLineDash([]);
    g.scale(rein, rein); g.rotate((1 - rein) * 0.6);
    g.shadowColor = rgba(farbe, 0.9); g.shadowBlur = 70; g.fillStyle = farbe; rund(g, -r, -r, r * 2, r * 2, r * 0.45); g.fill(); g.shadowBlur = 0;
    if (T.icon) { var is = r * 1.7; g.save(); rund(g, -r, -r, r * 2, r * 2, r * 0.45); g.clip(); g.drawImage(T.icon, -is / 2, -is / 2, is, is); g.restore(); }
    g.restore();
  }

  /* ================================================================
     Übergänge (am Anfang jeder Szene, ca. 0,4 s)
     ================================================================ */
  function uebergang(T, g, W, H, art, k, farbe) {
    if (k >= 1) return;
    var st = T.stil, a = 1 - k, i;
    if (art === "blitz") { g.fillStyle = "rgba(255,255,255," + (a * a).toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
    else if (art === "hyper") {
      g.save(); g.globalCompositeOperation = "lighter";
      for (i = 0; i < 90; i++) { var w = i * 2.399, len = (0.2 + (i * 37 % 100) / 100) * Math.max(W, H) * (0.4 + a), r0 = 60 + a * 300; g.strokeStyle = rgba(i % 3 ? "#ffffff" : farbe, a * 0.8); g.lineWidth = 2 + (i % 3); g.beginPath(); g.moveTo(W / 2 + Math.cos(w) * r0, H / 2 + Math.sin(w) * r0); g.lineTo(W / 2 + Math.cos(w) * (r0 + len), H / 2 + Math.sin(w) * (r0 + len)); g.stroke(); }
      g.restore(); g.fillStyle = "rgba(255,255,255," + (a * 0.5).toFixed(3) + ")"; g.fillRect(0, 0, W, H);
    } else if (art === "glitch") {
      // Zeilen verschieben + Farbkanäle versetzen
      var n = 10;
      try {
        for (i = 0; i < n; i++) { var y = Math.floor(Math.random() * H), h = 10 + Math.floor(Math.random() * 70), dx = (Math.random() - 0.5) * 160 * a; g.drawImage(g.canvas, 0, y, W, h, dx, y, W, h); }
        g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35 * a; g.drawImage(g.canvas, 14 * a, 0); g.restore();
      } catch (e) { /* egal */ }
      g.fillStyle = rgba(st.akzent, 0.25 * a); g.fillRect(0, Math.random() * H, W, 6);
    } else if (art === "kreis") {
      var rr = Math.hypot(W, H) * (1 - easeInOut(k)); g.fillStyle = farbe; g.beginPath(); g.arc(W / 2, H / 2, rr * 0.6, 0, 7); g.fill();
    } else if (art === "schieben") {
      var x = W * easeInOut(k) * 1.2; g.fillStyle = farbe; g.fillRect(x - W * 0.2, 0, W * 1.2 - x, H); g.fillStyle = st.akzent; g.fillRect(x - W * 0.2 - 30, 0, 30, H);
    } else if (art === "scan") {
      var sy = H * k; g.fillStyle = rgba("#000000", 0.6 * a); g.fillRect(0, sy, W, H - sy); g.fillStyle = st.akzent; g.shadowColor = st.akzent; g.shadowBlur = 30; g.fillRect(0, sy - 3, W, 6); g.shadowBlur = 0;
    } else if (art === "raster") {
      var gs = 120; g.fillStyle = farbe;
      for (var gx = 0; gx < W; gx += gs) for (var gy = 0; gy < H; gy += gs) { var q = clamp(a * 1.6 - ((gx + gy) / (W + H)) * 0.6, 0, 1); g.fillRect(gx + gs / 2 * (1 - q), gy + gs / 2 * (1 - q), gs * q, gs * q); }
    }
  }

  /* ================================================================
     Szenen zeichnen
     ================================================================ */
  function zeichnen(z, g, W, H, t, dt, sprich) {
    var T = z.tr; if (!T) return;
    var app = z.appDaten, farbe = app.farbe || "#ff8a3c", st = T.stil, hoch = H > W;
    T.dt = dt;
    // Takt-Puls
    var beat = T.takt, seitStart = Math.max(0, t), phase = (seitStart % beat) / beat;
    T.puls = Math.pow(1 - phase, 3);
    // aktuelle Szene
    var s = null, idx = -1; for (var i = 0; i < T.szenen.length; i++) if (t >= T.szenen[i].ab) { s = T.szenen[i]; idx = i; }
    if (!s) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); return; }
    var lt = t - s.ab;
    if (idx !== T.letzte) {
      T.letzte = idx;
      if (s.satz) sprich(s.satz);
      if (s.art === "knall" || s.art === "hoehepunkt") geraeusch(z, "boom"); else if (s.art === "logo") geraeusch(z, "einschlag"); else geraeusch(z, s.ueber === "kreis" || s.ueber === "schieben" ? "whoosh" : "einschlag");
      if (s.art === "hoehepunkt") T.wackeln = 1.4;
      else T.wackeln = Math.max(T.wackeln, 0.35 * st.wild);
      var naechste = T.szenen[idx + 1];
      if (naechste && naechste.art === "hoehepunkt") T.riserBei = naechste.ab - 1.25;
    }
    if (T.riserBei && t >= T.riserBei) { T.riserBei = 0; geraeusch(z, "riser"); }
    if (s.satz2 && !s.gesagt2 && s.satz && lt > (s.satz.dauer || 2) + 0.4) { s.gesagt2 = true; sprich(s.satz2); }
    // Kamera: Wackeln + Beat-Zoom
    T.wackeln = Math.max(0, T.wackeln - dt * 2.2);
    var wa = T.wackeln * (hoch ? 30 : 22) * (0.4 + st.wild), bz = 1 + 0.018 * T.puls * (0.4 + st.wild);
    g.save();
    g.translate(W / 2 + Math.sin(t * 63) * wa, H / 2 + Math.cos(t * 51) * wa * 0.8); g.scale(bz, bz); g.translate(-W / 2, -H / 2);
    hintergrund(T, g, W, H, t, farbe);
    var obenY = hoch ? H * 0.17 : H * 0.15;
    if (s.art === "knall") {
      // Sofort Action: Bild schießt rein, großes Wort knallt
      if (z.bilder && z.bilder.length) { g.save(); g.globalAlpha = 0.85; bildFlug(T, g, W, H, z.bilder[(s.seed % z.bilder.length)], lt + 0.6, s.d + 0.6, s, farbe); g.restore(); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, 0, W, H); }
      else iconKarte(T, g, W, H, lt, s.d, s, farbe);
      if (lt < 0.05 && !s.funken) { s.funken = 1; funken(T, W / 2, H / 2, 80, st.hell, 1600); }
      wortKnall(T, g, W, H, s.wort, lt, s.d, H / 2, st.akzent, hoch ? 150 : 130);
    } else if (s.art === "name") {
      iconKarte(T, g, W, H, lt, s.d, s, farbe);
      var nk = easeBack(clamp((lt - 0.35) / 0.4, 0, 1));
      g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.font = "900 " + (hoch ? 96 : 80) + "px " + FONT;
      g.globalAlpha = nk; g.translate(W / 2, hoch ? H * 0.8 : H * 0.86); g.scale(0.6 + 0.4 * nk, 0.6 + 0.4 * nk);
      g.lineWidth = 14; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText(app.name, 0, 0); g.fillStyle = "#fff"; g.fillText(app.name, 0, 0); g.restore();
      if (T.bald) pille(g, W, hoch ? H * 0.87 : H * 0.94, "BALD", st.akzent, clamp((lt - 0.7) / 0.3, 0, 1), hoch ? 44 : 34);
    } else if (s.art === "bild") {
      var pos = bildFlug(T, g, W, H, z.bilder[s.bild], lt, s.d, s, farbe);
      if (s.wort) wortKnall(T, g, W, H, s.wort, lt - 0.15, s.d - 0.15, hoch ? Math.max(170, pos.y - 90) : obenY, farbe, hoch ? 96 : 78);
    } else if (s.art === "karte") {
      iconKarte(T, g, W, H, lt, s.d, s, farbe);
      if (s.wort) wortKnall(T, g, W, H, s.wort, lt - 0.15, s.d - 0.15, hoch ? H * 0.82 : H * 0.86, farbe, hoch ? 92 : 76);
    } else if (s.art === "salve") {
      // Drei Wörter, je eins pro Takt-Paar, im Takt der Musik
      var proWort = s.d / s.woerter.length, wi = Math.min(s.woerter.length - 1, Math.floor(lt / proWort));
      if (z.bilder && z.bilder.length) { var img = z.bilder[(s.seed + wi) % z.bilder.length]; var bs = Math.max(W / img.width, H / img.height) * (1.15 + 0.05 * (lt % proWort)); g.save(); g.filter = "brightness(.2) saturate(1.3) blur(3px)"; g.drawImage(img, (W - img.width * bs) / 2, (H - img.height * bs) / 2, img.width * bs, img.height * bs); g.restore(); }
      if (Math.floor(lt / proWort) !== s.letztesWort) { s.letztesWort = Math.floor(lt / proWort); if (s.letztesWort > 0) { T.wackeln = Math.max(T.wackeln, 0.5 * st.wild + 0.2); geraeusch(z, "einschlag"); } }
      wortKnall(T, g, W, H, s.woerter[wi], lt - wi * proWort, proWort, H / 2, wi % 2 ? st.akzent : farbe, hoch ? 120 : 100);
      // Fortschrittsbalken unten im Takt
      g.fillStyle = rgba(farbe, 0.9); g.fillRect(0, H - 10, W * ((lt % proWort) / proWort), 10);
    } else if (s.art === "stapel") {
      // Bilder fächern sich auf, nacheinander auf dem Beat
      var n = Math.min(3, z.bilder.length);
      for (var j = 0; j < n; j++) {
        var img2 = z.bilder[j], ein2 = easeBack(clamp((lt - j * beat) / 0.45, 0, 1));
        var hb = img2.height > img2.width * 1.2, fh2 = hb ? (hoch ? H * 0.46 : H * 0.7) : (hoch ? H * 0.22 : H * 0.42), fw2 = fh2 * img2.width / img2.height;
        var off = (j - (n - 1) / 2) * (hoch ? W * 0.28 : W * 0.26);
        g.save(); g.translate(W / 2 + off * ein2, H * 0.53 + (1 - ein2) * H * 0.6); g.rotate((j - (n - 1) / 2) * 0.12 * ein2);
        g.shadowColor = "rgba(0,0,0,.7)"; g.shadowBlur = 40; g.fillStyle = "#000"; rund(g, -fw2 / 2 - 10, -fh2 / 2 - 10, fw2 + 20, fh2 + 20, 30); g.fill(); g.shadowBlur = 0;
        g.save(); rund(g, -fw2 / 2, -fh2 / 2, fw2, fh2, 22); g.clip(); g.drawImage(img2, -fw2 / 2, -fh2 / 2, fw2, fh2); g.restore();
        g.strokeStyle = rgba(farbe, 0.9); g.lineWidth = 4; rund(g, -fw2 / 2, -fh2 / 2, fw2, fh2, 22); g.stroke(); g.restore();
      }
      g.save(); g.textAlign = "center"; g.font = "900 " + (hoch ? 76 : 60) + "px " + FONT; g.globalAlpha = clamp((lt - 0.8) / 0.3, 0, 1); g.lineWidth = 12; g.strokeStyle = "rgba(0,0,0,.85)"; g.strokeText(T.bald ? "ECHTE SZENEN" : "ALLES DRIN", W / 2, obenY); g.fillStyle = st.hell; g.fillText(T.bald ? "ECHTE SZENEN" : "ALLES DRIN", W / 2, obenY); g.restore();
    } else if (s.art === "hoehepunkt") {
      // Zoom-Schlag aufs Bild, Blitz, Funkenregen, großes Wort
      if (z.bilder && z.bilder.length) { var img3 = z.bilder[(s.seed) % z.bilder.length], zz = 1.5 - 0.35 * easeOut(lt / 0.5), bs3 = Math.max(W / img3.width, H / img3.height) * zz; g.save(); g.filter = "contrast(1.25) saturate(1.5) brightness(.8)"; g.drawImage(img3, (W - img3.width * bs3) / 2, (H - img3.height * bs3) / 2, img3.width * bs3, img3.height * bs3); g.restore(); }
      else iconKarte(T, g, W, H, lt, s.d, s, farbe);
      if (!s.funken) { s.funken = 1; funken(T, W / 2, H / 2, 140, st.hell, 2000); funken(T, W / 2, H / 2, 60, farbe, 1400); }
      if (lt < 0.15) { g.fillStyle = "rgba(255,255,255," + (1 - lt / 0.15).toFixed(3) + ")"; g.fillRect(0, 0, W, H); }
      wortKnall(T, g, W, H, s.wort, lt, s.d, H / 2, st.akzent, hoch ? 140 : 120);
      // Vorschaubild für YouTube merken
      if (!z.vorschauBild && lt > 0.35) { try { var c2 = document.createElement("canvas"); c2.width = W; c2.height = H; c2.getContext("2d").drawImage(g.canvas, 0, 0); z.vorschauBild = c2; } catch (e) { /* egal */ } }
    } else if (s.art === "logo") {
      logoSzene(T, g, W, H, lt, s, app, farbe);
    }
    g.restore();
    teilchenZeichnen(T, g, dt);
    // Übergang am Szenenanfang
    if (idx > 0) uebergang(T, g, W, H, s.ueber, lt / 0.42, farbe);
    // Kino-Balken (quer) + Vignette
    var vg = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if (!hoch) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H * 0.055); g.fillRect(0, H * 0.945, W, H * 0.055); }
    // Immer sichtbar: Hinweis auf KI-Stimme
    g.save(); g.font = "600 " + (hoch ? 26 : 18) + "px " + FONT; g.textAlign = "right"; g.textBaseline = "bottom"; g.fillStyle = "rgba(255,255,255,.55)";
    g.fillText("KI-Stimme: Thorsten · Werbung in eigener Sache", W - (hoch ? 30 : 24), hoch ? H - 24 : H * 0.94 - 8); g.restore();
  }
  function pille(g, W, y, text, farbe, a, size) {
    if (a <= 0) return;
    g.save(); g.globalAlpha = a; g.font = "800 " + size + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle";
    var bw = g.measureText(text).width + size * 1.4, bh = size * 1.6;
    g.translate(W / 2, y); g.scale(0.7 + 0.3 * easeBack(a), 0.7 + 0.3 * easeBack(a));
    g.fillStyle = farbe; rund(g, -bw / 2, -bh / 2, bw, bh, bh / 2); g.fill(); g.fillStyle = "#120a02"; g.fillText(text, 0, 2); g.restore();
  }
  function logoSzene(T, g, W, H, lt, s, app, farbe) {
    var hoch = H > W, cx = W / 2, cy = hoch ? H * 0.38 : H * 0.3, r = hoch ? 200 : 105, st = T.stil;
    // Punkte fliegen von außen zusammen und bilden das Icon
    var k = easeInOut(clamp(lt / 1.1, 0, 1));
    if (T.punkte.length && k < 1) {
      g.save(); g.globalCompositeOperation = "lighter";
      T.punkte.forEach(function (p, i) {
        if (!p.sx) { var w = i * 2.399; p.sx = cx + Math.cos(w) * Math.max(W, H) * (0.6 + (i % 7) / 10); p.sy = cy + Math.sin(w) * Math.max(W, H) * (0.6 + (i % 5) / 8); }
        var x = p.sx + (cx + p.x * r * 2 - p.sx) * k, y = p.sy + (cy + p.y * r * 2 - p.sy) * k;
        var k2 = easeInOut(clamp(lt / 1.1 - 0.06, 0, 1)), x2 = p.sx + (cx + p.x * r * 2 - p.sx) * k2, y2 = p.sy + (cy + p.y * r * 2 - p.sy) * k2;
        g.strokeStyle = p.c; g.globalAlpha = 0.5; g.lineWidth = 4; g.beginPath(); g.moveTo(x2, y2); g.lineTo(x, y); g.stroke();
        g.fillStyle = p.c; g.globalAlpha = 1; var ps = hoch ? 11 : 8; g.fillRect(x - ps / 2, y - ps / 2, ps, ps);
      });
      g.restore(); g.globalAlpha = 1;
    }
    if (k >= 1 || !T.punkte.length) {
      var ik = clamp((lt - 1.1) / 0.35, 0, 1);
      if (!s.knall) { s.knall = 1; funken(T, cx, cy, 90, st.hell, 1500); T.wackeln = 0.8; }
      g.save(); g.translate(cx, cy); var sc = 1 + 0.25 * (1 - easeOut(ik)) + 0.02 * T.puls; g.scale(sc, sc);
      g.shadowColor = rgba(farbe, 1); g.shadowBlur = 80; g.fillStyle = farbe; rund(g, -r, -r, r * 2, r * 2, r * 0.45); g.fill(); g.shadowBlur = 0;
      if (T.icon) { g.save(); rund(g, -r, -r, r * 2, r * 2, r * 0.45); g.clip(); g.drawImage(T.icon, -r, -r, r * 2, r * 2); g.restore(); }
      else { g.fillStyle = "#fff"; g.font = "900 " + r + "px " + FONT; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(app.name.charAt(0), 0, 8); }
      g.restore();
      // Name + Status + Website
      var nk = clamp((lt - 1.35) / 0.35, 0, 1);
      g.save(); g.textAlign = "center"; g.textBaseline = "middle"; g.globalAlpha = nk;
      g.font = "900 " + (hoch ? 100 : 78) + "px " + FONT; g.lineWidth = 14; g.strokeStyle = "rgba(0,0,0,.85)";
      var ny = cy + r + (hoch ? 130 : 66); g.strokeText(app.name, cx, ny); g.fillStyle = "#fff"; g.fillText(app.name, cx, ny); g.restore();
      pille(g, W, ny + (hoch ? 120 : 74), T.bald ? "BALD SPIELBAR" : "KOSTENLOS · OHNE WERBUNG", st.akzent, clamp((lt - 1.7) / 0.3, 0, 1), hoch ? 46 : 34);
      var wk = clamp((lt - 2.1) / 0.4, 0, 1);
      if (wk > 0) {
        g.save(); g.globalAlpha = wk; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "800 " + (hoch ? 56 : 42) + "px " + FONT;
        var url = "kometenwerk.github.io" + (T.bald ? "" : "/" + (app.pfad || "")), wy = ny + (hoch ? 240 : 146);
        var uw = g.measureText(url).width + 80; g.fillStyle = "rgba(255,255,255,.1)"; rund(g, cx - uw / 2, wy - (hoch ? 50 : 38), uw, hoch ? 100 : 76, 30); g.fill();
        g.strokeStyle = rgba(farbe, 0.8); g.lineWidth = 3; rund(g, cx - uw / 2, wy - (hoch ? 50 : 38), uw, hoch ? 100 : 76, 30); g.stroke();
        g.fillStyle = "#fff"; g.fillText(url, cx, wy + 2); g.restore();
        if (!s.ping) { s.ping = 1; geraeusch({ ctx: T.z.ctx, sfxGain: T.z.sfxGain }, "ping"); }
      }
      // Marken-Zeichen klein oben
      if (T.logo) { var lh = hoch ? 80 : 44, lw = T.logo.width / T.logo.height * lh; g.globalAlpha = nk; g.drawImage(T.logo, hoch ? cx - lw / 2 : W * 0.06, hoch ? H * 0.06 : H * 0.08, lw, lh); g.globalAlpha = 1; }
    }
  }

  /* ================================================================
     Öffentliche Schnittstelle
     ================================================================ */
  window.KTrailer = {
    ARTEN: { h15: { name: "⚡ Short 15 Sekunden (hochkant)", format: "hoch" }, h30: { name: "📱 Short 30 Sekunden (hochkant)", format: "hoch" }, q30: { name: "📺 Werbung 30 Sekunden (quer)", format: "breit" }, q60: { name: "🎬 Trailer 60 Sekunden (quer)", format: "breit" } },
    vorbereiten: function (z, app, art, bilder, icon, logo, satzVon) {
      z.bilder = bilder || [];
      var plan = planen(z, app, art, satzVon);
      var T = plan; T.z = z; T.teile = []; T.zerbrochen = {}; T.wackeln = 0; T.puls = 0; T.dt = 0; T.letzte = -1; T.icon = icon; T.logo = logo;
      T.sterne = []; for (var i = 0; i < 140; i++) T.sterne.push({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() });
      T.knoten = []; for (var j = 0; j < 26; j++) T.knoten.push({ x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.05, vy: (Math.random() - 0.5) * 0.05 });
      T.punkte = logoPunkte(icon, 420);
      z.tr = T;
      return T;
    },
    musik: musik,
    zeichnen: zeichnen,
    stoppen: function (z) { if (z && z.tr && z.tr.musikTimer) clearInterval(z.tr.musikTimer); }
  };
})();
