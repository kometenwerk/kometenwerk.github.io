/* Thorsten in 3D – realistische Figur (MakeHuman-Grundmodell, CC0) für das Video-Studio.
   Lädt shared/thorsten/3d/thorsten.glb, stellt ihn in ein kleines OMNIVIA-Studio und malt ihn
   auf Wunsch in eine 2D-Leinwand (Studio-Video). Klappt WebGL nicht, bleibt der alte 2D-Thorsten.

   window.Thorsten3D = { laden(), bereit, zeichne(g, x, y, s, mund, t, gesicht, seit, opt), bild(…) }
   gesicht: normal | staunen | schock | wut | trauer | jubel | frech | grummel | froh  (true = staunen)
   opt: { ganz: true }  → ganze Figur statt Brustbild, { zeigen: -1|1 } → zeigt nach links/rechts (vom Zuschauer aus: 1 = rechts),
        { frei: true } → ohne Hintergrund (freigestellt, z. B. über dem Spiel), { winken: true } → winkt */
import * as THREE from "../vendor/three-0.160.0/three.module.min.js";
import { GLTFLoader } from "../vendor/three-0.160.0/GLTFLoader.js";
import { RoomEnvironment } from "../vendor/three-0.160.0/RoomEnvironment.js";

const PFAD = new URL("3d/thorsten.glb", import.meta.url).href;
const GROESSE = 640;
let R, szene, kamera, figur, boden, hgBild, teile = [], K = {}, ladeVersprechen = null, ok = false;
const v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
const RUHE = {}; // Ausgangsdrehung jedes Knochens

function hintergrund() {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const g = c.getContext("2d");
  const v = g.createRadialGradient(330, 200, 20, 256, 256, 420);
  v.addColorStop(0, "#26315c"); v.addColorStop(0.45, "#121834"); v.addColorStop(1, "#05070f"); g.fillStyle = v; g.fillRect(0, 0, 512, 512);
  // Sterne + oranger Kometen-Schweif
  let s = 7; const z = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 120; i++) { g.fillStyle = `rgba(255,255,255,${0.15 + z() * 0.5})`; g.fillRect(z() * 512, z() * 512, 1 + z() * 1.4, 1 + z() * 1.4); }
  const k = g.createLinearGradient(40, 470, 470, 90); k.addColorStop(0, "rgba(255,138,60,0)"); k.addColorStop(1, "rgba(255,138,60,.35)");
  g.strokeStyle = k; g.lineWidth = 26; g.lineCap = "round"; g.beginPath(); g.moveTo(40, 470); g.quadraticCurveTo(260, 330, 470, 90); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function materialien() {
  figur.traverse((o) => {
    if (!o.isMesh) return;
    const alt = o.material, n = alt.name || "";
    let m;
    if (n === "hornhaut") m = new THREE.MeshPhysicalMaterial({ color: "#ffffff", transparent: true, opacity: 0.08, roughness: 0, clearcoat: 1, depthWrite: false });
    else if (n === "augen") m = new THREE.MeshPhysicalMaterial({ map: alt.map, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 });
    else if (n === "haut") m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color("#ffc9b0"), clearcoat: 0.06, clearcoatRoughness: 0.6 });
    else if (n === "kleidung") m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.93, sheen: 0.6, sheenRoughness: 0.8, sheenColor: new THREE.Color("#5a6aa8") });
    else if (n === "haare") m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.62, sheen: 0.5, sheenColor: new THREE.Color("#6b4a32"), side: THREE.DoubleSide });
    else m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: n === "zaehne" ? 0.3 : 0.6, side: n === "wimpern" ? THREE.DoubleSide : THREE.FrontSide });
    m.name = n; o.material = m; o.frustumCulled = false; o.castShadow = true; o.receiveShadow = true;
    if (o.morphTargetDictionary) teile.push(o);
  });
}

function aufbauen() {
  const c = document.createElement("canvas"); c.width = c.height = GROESSE;
  R = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
  R.setPixelRatio(1); R.setSize(GROESSE, GROESSE, false);
  R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  szene = new THREE.Scene(); hgBild = hintergrund(); szene.background = hgBild;
  const pm = new THREE.PMREMGenerator(R); szene.environment = pm.fromScene(new RoomEnvironment(R), 0.04).texture; szene.environmentIntensity = 0.55;
  kamera = new THREE.PerspectiveCamera(24, 1, 0.05, 20);
  const haupt = new THREE.DirectionalLight("#fff1e2", 2.4); haupt.position.set(-1.2, 2.6, 2.2); haupt.castShadow = true;
  haupt.shadow.mapSize.set(1024, 1024); haupt.shadow.bias = -0.0004; haupt.shadow.normalBias = 0.01;
  Object.assign(haupt.shadow.camera, { left: -0.8, right: 0.8, top: 2.2, bottom: -0.2, near: 0.5, far: 6 });
  const rand = new THREE.DirectionalLight("#ff9a4d", 2.2); rand.position.set(1.6, 2.0, -1.4);   // orange Kante (OMNIVIA)
  const blau = new THREE.DirectionalLight("#7f9cff", 0.9); blau.position.set(-2, 1.2, -1.5);
  const fuell = new THREE.HemisphereLight("#c9d6ff", "#2a1d18", 0.5);
  szene.add(haupt, rand, blau, fuell);
  boden = new THREE.Mesh(new THREE.CircleGeometry(1.4, 48), new THREE.MeshStandardMaterial({ color: "#0d1124", roughness: 0.85, metalness: 0.1 }));
  boden.rotation.x = -Math.PI / 2; boden.receiveShadow = true; szene.add(boden);
}

/* ---------- Streamer-Studio (alles selbst gebaut, keine fremden Modelle) ---------- */
let studio, wandBild = null, wandTex = null, wandCanvas = null, ledLichter = [];
const SITZ = 0.52;            // Sitzhöhe in m
function textur(w, h, malen) { const c = document.createElement("canvas"); c.width = w; c.height = h; malen(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function std(farbe, rough = 0.6, metal = 0, emis) { const m = new THREE.MeshStandardMaterial({ color: farbe, roughness: rough, metalness: metal }); if (emis) { m.emissive = new THREE.Color(emis); m.emissiveIntensity = 2.2; } return m; }
function kiste(w, h, d, mat, x, y, z, eltern) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (eltern || studio).add(m); return m; }
function rohr(r, l, mat, x, y, z, rx = 0, rz = 0) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 16), mat); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); m.castShadow = true; studio.add(m); return m; }
function studioBauen() {
  studio = new THREE.Group(); studio.visible = false; szene.add(studio);
  // Boden (dunkles Holz) und Rückwand mit Akustik-Paneelen
  const holz = textur(512, 512, (g, w, h) => { g.fillStyle = "#2a1e17"; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#30231b" : "#261b14"; g.fillRect(0, i * 64, w, 62); } for (let i = 0; i < 300; i++) { g.strokeStyle = "rgba(0,0,0,.12)"; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); g.lineTo(w, y + Math.random() * 6 - 3); g.stroke(); } });
  holz.wrapS = holz.wrapT = THREE.RepeatWrapping; holz.repeat.set(3, 3);
  const boden2 = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshStandardMaterial({ map: holz, roughness: 0.7 })); boden2.rotation.x = -Math.PI / 2; boden2.receiveShadow = true; studio.add(boden2);
  const wandT = textur(1024, 512, (g, w, h) => { g.fillStyle = "#11131f"; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) for (let y = 0; y < h; y += 64) { const v = 14 + ((x * 7 + y * 3) % 9); g.fillStyle = `rgb(${v},${v + 2},${v + 12})`; g.fillRect(x + 3, y + 3, 58, 58); } });
  const wand = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ map: wandT, roughness: 0.95 })); wand.position.set(0, 1.5, -1.25); wand.receiveShadow = true; studio.add(wand);
  // Großer Bildschirm an der Wand: zeigt das Spiel (oder das OMNIVIA-Logo)
  wandCanvas = document.createElement("canvas"); wandCanvas.width = 640; wandCanvas.height = 360; logoMalen();
  wandTex = new THREE.CanvasTexture(wandCanvas); wandTex.colorSpace = THREE.SRGBColorSpace;
  const tvRahmen = kiste(1.62, 0.95, 0.05, std("#05060a", 0.4, 0.3), 0.55, 1.62, -1.21);
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.855), new THREE.MeshBasicMaterial({ map: wandTex, toneMapped: false })); tv.position.set(0.55, 1.62, -1.18); studio.add(tv);
  // Leuchtendes OMNIVIA-Schild
  const schild = textur(1024, 160, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = "800 112px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "#ff8a3c"; g.shadowBlur = 28; g.fillStyle = "#ffd2b0"; g.fillText("OMNIVIA", w / 2, h / 2 + 6); });
  const sch = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.17), new THREE.MeshBasicMaterial({ map: schild, transparent: true, toneMapped: false })); sch.position.set(-0.85, 2.3, -1.2); studio.add(sch);
  // LED-Streifen (orange oben, blau unten) + farbiges Licht
  kiste(5.8, 0.02, 0.02, std("#000", 0.5, 0, "#ff7a2a"), 0, 2.72, -1.22); kiste(5.8, 0.02, 0.02, std("#000", 0.5, 0, "#3d6bff"), 0, 0.42, -1.22);
  for (const [f, x, y, st] of [["#ff7a2a", -1.2, 2.5, 3.5], ["#3d6bff", 1.4, 0.7, 3], ["#b04dff", -1.6, 0.8, 1.6]]) { const l = new THREE.PointLight(f, st, 3.5, 1.6); l.position.set(x, y, -0.9); studio.add(l); ledLichter.push(l); }
  // Fenster mit Sternen (Weltraum-Gruß)
  const sterne = textur(256, 256, (g, w, h) => { const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, "#050816"); v.addColorStop(1, "#1a2350"); g.fillStyle = v; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * 0.8 + 0.2})`; g.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4); } g.fillStyle = "#4d7cff"; g.beginPath(); g.arc(200, 210, 70, 0, 7); g.fill(); g.fillStyle = "#3fbf74"; g.beginPath(); g.arc(185, 200, 30, 0, 7); g.fill(); });
  kiste(0.82, 0.82, 0.05, std("#1b1d26", 0.5, 0.4), -1.75, 1.55, -1.21);
  const fe = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.72), new THREE.MeshBasicMaterial({ map: sterne, toneMapped: false })); fe.position.set(-1.75, 1.55, -1.18); studio.add(fe);
  // Regal mit Rakete und Pflanze
  kiste(0.7, 0.03, 0.22, std("#3a2a1f", 0.6), -0.85, 1.75, -1.12);
  const weiss = std("#e8eaf0", 0.4), orange = std("#ff7a2a", 0.4);
  rohr(0.035, 0.26, weiss, -1.02, 1.9, -1.1); const spitze = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.09, 16), orange); spitze.position.set(-1.02, 2.075, -1.1); studio.add(spitze);
  for (let i = 0; i < 3; i++) { const fl = kiste(0.012, 0.07, 0.06, orange, -1.02 + Math.cos(i * 2.1) * 0.04, 1.8, -1.1 + Math.sin(i * 2.1) * 0.04); fl.rotation.y = -i * 2.1; }
  rohr(0.07, 0.12, std("#c9c2b8", 0.8), -0.68, 1.83, -1.1);
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), std(i % 2 ? "#2f7d3c" : "#3d9a4b", 0.8)); b.position.set(-0.68 + Math.cos(i) * 0.06, 1.95 + (i % 3) * 0.04, -1.1 + Math.sin(i) * 0.05); b.scale.y = 1.5; studio.add(b); }
  // Gaming-Stuhl (schwarz/orange)
  const schwarz = std("#14151b", 0.55), polster = std("#1d1f28", 0.8), akzent = std("#a8441a", 0.7);
  kiste(0.56, 0.1, 0.52, polster, 0, SITZ - 0.05, -0.02);
  kiste(0.56, 0.86, 0.1, polster, 0, SITZ + 0.45, -0.32).rotation.x = -0.12;
  kiste(0.06, 0.7, 0.105, akzent, -0.2, SITZ + 0.43, -0.315).rotation.x = -0.12; kiste(0.06, 0.7, 0.105, akzent, 0.2, SITZ + 0.43, -0.315).rotation.x = -0.12;
  kiste(0.08, 0.04, 0.34, schwarz, -0.31, SITZ + 0.2, -0.02); kiste(0.08, 0.04, 0.34, schwarz, 0.31, SITZ + 0.2, -0.02);
  rohr(0.03, SITZ - 0.12, std("#888", 0.3, 0.8), 0, (SITZ - 0.1) / 2, -0.02);
  // Schreibtisch mit Tastatur (RGB), Maus, zwei Monitoren (Rückseite zur Kamera), Mikrofon am Arm
  const tisch = std("#1a1b22", 0.45, 0.1);
  kiste(1.7, 0.04, 0.7, tisch, 0, 0.74, 0.62); kiste(0.04, 0.72, 0.6, tisch, -0.8, 0.36, 0.62); kiste(0.04, 0.72, 0.6, tisch, 0.8, 0.36, 0.62);
  kiste(0.44, 0.02, 0.14, std("#101116", 0.5), 0, 0.77, 0.42); kiste(0.44, 0.004, 0.012, std("#000", 0.5, 0, "#ff4fd8"), 0, 0.782, 0.35);
  kiste(0.06, 0.03, 0.1, std("#101116", 0.4), 0.34, 0.775, 0.42);
  for (const x of [-0.6, 0.6]) { const mo = kiste(0.56, 0.32, 0.03, std("#0c0d12", 0.35, 0.4), x, 0.98, 0.8); mo.rotation.y = x < 0 ? 0.25 : -0.25; kiste(0.04, 0.2, 0.04, std("#222", 0.4, 0.6), x, 0.85, 0.84); const glanz = new THREE.PointLight("#8fb3ff", 0.6, 1.2, 2); glanz.position.set(x * 0.6, 1.05, 0.6); studio.add(glanz); }
  const metall = std("#2a2c33", 0.35, 0.8);
  rohr(0.012, 0.36, metall, -0.7, 0.93, 0.85); rohr(0.012, 0.5, metall, -0.5, 1.02, 0.66, 1.1, -0.9);
  const mic = rohr(0.032, 0.14, std("#0d0e12", 0.3, 0.5), -0.26, 1.04, 0.42, 1.25, -0.55); mic.castShadow = false;
  const kopfMic = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 10), std("#22242b", 0.9)); kopfMic.position.set(-0.22, 1.08, 0.36); studio.add(kopfMic);
}
function logoMalen(titel) {
  const g = wandCanvas.getContext("2d"), w = 640, h = 360, v = g.createLinearGradient(0, 0, w, h);
  v.addColorStop(0, "#1b1440"); v.addColorStop(1, "#05060b"); g.fillStyle = v; g.fillRect(0, 0, w, h);
  g.textAlign = "center"; g.font = "800 64px Arial"; g.fillStyle = "#fff"; g.fillText("OMNIVIA", w / 2, h / 2 + 10);
  g.font = "600 24px Arial"; g.fillStyle = "#ff8a3c"; g.fillText(titel || "THORSTEN · KI-YOUTUBER", w / 2, h / 2 + 52);
}
// Was auf dem Wand-Bildschirm läuft (Spiel-Leinwand oder null = Logo)
function monitor(quelle, titel) { wandBild = quelle || null; if (!wandBild && wandCanvas) { logoMalen(titel); if (wandTex) wandTex.needsUpdate = true; } }

function knochen() {
  figur.traverse((o) => { if (o.isBone) { K[o.name] = o; RUHE[o.name] = o.quaternion.clone(); } });
  // GLTFLoader entfernt Punkte aus Namen („eye.L" → „eyeL") – beide Schreibweisen erlauben
  for (const n of Object.keys(K)) if (/[LR]$/.test(n) && !K[n.slice(0, -1) + "." + n.slice(-1)]) { K[n.slice(0, -1) + "." + n.slice(-1)] = K[n]; }
}

// Knochen so drehen, dass das Kind-Gelenk in Welt-Richtung „dir" liegt
function richte(name, kind, dir) {
  const b = K[name], c = K[kind]; if (!b || !c) return;
  b.updateWorldMatrix(true, true);
  b.getWorldPosition(v1); c.getWorldPosition(v2); v2.sub(v1).normalize();
  q1.setFromUnitVectors(v2, v1.copy(dir).normalize());
  b.getWorldQuaternion(q2); q2.premultiply(q1);
  b.parent.getWorldQuaternion(q1); q1.invert(); b.quaternion.copy(q1.multiply(q2));
}
function dreh(name, x, y, z) { const b = K[name]; if (!b) return; b.quaternion.copy(RUHE[b.name]).multiply(q1.setFromEuler(new THREE.Euler(x, y, z, "YXZ"))); }
function form(name, w) { teile.forEach((m) => { const i = m.morphTargetDictionary[name]; if (i != null) m.morphTargetInfluences[i] = Math.max(0, Math.min(1, w)); }); }

const D = (x, y, z) => new THREE.Vector3(x, y, z);
let zwinkerZeit = 2, blickX = 0, blickY = 0, blickZiel = [0, 0], blickWechsel = 0, ruhe = {};
function weich(name, ziel, k) { ruhe[name] = (ruhe[name] ?? ziel) + (ziel - (ruhe[name] ?? ziel)) * k; return ruhe[name]; }

function posieren(mund, t, f, L, opt) {
  for (const n in RUHE) K[n].quaternion.copy(RUHE[n]);
  const k = 0.18;
  // Ausdrücke (Zielwerte, weich überblendet)
  const z = { lachen: 0.15, oben: 0, unten: 0, innen: 0, auf: 0, fest: 0, traurig: 0, nase: 0, zuL: 0, zuR: 0 };
  if (f === "froh") Object.assign(z, { lachen: 0.75, oben: 0.2 });
  if (f === "jubel") Object.assign(z, { lachen: 1, oben: 0.5, auf: 0.35 });
  if (f === "staunen") Object.assign(z, { lachen: 0, oben: 0.9, auf: 0.35 });
  if (f === "schock") Object.assign(z, { lachen: 0, oben: 1, innen: 0.6, auf: 0.75 });
  if (f === "wut") Object.assign(z, { lachen: 0, unten: 1, fest: 0.6, nase: 0.5 });
  if (f === "trauer") Object.assign(z, { lachen: 0, innen: 1, traurig: 0.8 });
  if (f === "grummel") Object.assign(z, { lachen: 0, unten: 0.55, traurig: 0.35, zuL: 0.35, zuR: 0.35 });
  if (f === "frech") Object.assign(z, { lachen: 0.55, zuR: 0.85, oben: 0.15 });
  // Blinzeln (neues Video fängt wieder bei t = 0 an)
  if (zwinkerZeit - t > 8) zwinkerZeit = t + 1; if (blickWechsel - t > 8) blickWechsel = t;
  if (t > zwinkerZeit + 0.16) zwinkerZeit = t + 2.2 + ((t * 7.31) % 3);
  const zu = t > zwinkerZeit && t < zwinkerZeit + 0.16 ? Math.sin((t - zwinkerZeit) / 0.16 * Math.PI) : 0;
  form("eye-left-closure", Math.max(weich("zuL", z.zuL, k), zu));
  form("eye-right-closure", Math.max(weich("zuR", z.zuR, k), zu));
  const oben = weich("oben", z.oben, k), unten = weich("unten", z.unten, k), innen = weich("innen", z.innen, k);
  form("eyebrows-left-up", oben); form("eyebrows-right-up", oben); form("eyebrows-left-down", unten); form("eyebrows-right-down", unten);
  form("eyebrows-left-inner-up", innen); form("eyebrows-right-inner-up", innen);
  // Mund: Sprechen (mund 0..1) + Gefühl
  const sp = Math.min(1, mund * 1.25), wackel = 0.5 + 0.5 * Math.sin(t * 17);
  form("mouth-open", Math.max(weich("auf", z.auf, k), sp * 0.85));
  form("mouth-pursing", sp * 0.35 * wackel);
  form("mouth-corner-puller", weich("lachen", z.lachen, k) * (1 - sp * 0.4));
  form("mouth-upward-retraction", weich("lachen2", z.lachen > 0.7 ? 0.4 : 0, k));
  form("mouth-depression", weich("traurig", z.traurig, k));
  form("mouth-compression", weich("fest", z.fest, k) * (1 - sp));
  form("nose-left-elevation", weich("nase", z.nase, k)); form("nose-right-elevation", ruhe.nase);
  dreh("jaw", sp * 0.16 + weich("aufK", z.auf, k) * 0.12, 0, 0);
  // Blick: kleine Sprünge wie bei echten Menschen
  if (t > blickWechsel) { blickWechsel = t + 0.6 + ((t * 3.7) % 2.2); blickZiel = [((t * 13.1) % 1 - 0.5) * 0.18, ((t * 7.7) % 1 - 0.5) * 0.08]; }
  blickX += (blickZiel[0] - blickX) * 0.5; blickY += (blickZiel[1] - blickY) * 0.5;
  dreh("eye.L", blickY, blickX, 0); dreh("eye.R", blickY, blickX, 0);
  // Körper: Atmen, Kopfbewegung beim Reden, Gefühle
  const atem = Math.sin(t * 1.6);
  let kx = Math.sin(t * 0.7) * 0.03 + sp * Math.sin(t * 5.3) * 0.05, ky = Math.sin(t * 0.43) * 0.08, kz = Math.sin(t * 0.55) * 0.025;
  if (f === "wut") ky += Math.sin(t * 22) * 0.07 * Math.max(0, 1 - L / 1.4);
  if (f === "trauer") kx += 0.22;
  if (f === "schock") kx -= 0.18 * Math.max(0, Math.sin(Math.min(1, L / 0.3) * Math.PI / 2));
  if (f === "frech") kz += 0.12;
  if (f === "jubel") kx -= 0.08;
  dreh("spine03", atem * 0.012, 0, 0); dreh("spine01", 0, ky * 0.3, 0);
  dreh("neck01", kx * 0.4, ky * 0.4, kz * 0.4); dreh("head", kx * 0.6, ky * 0.6, kz * 0.6);
  const sitzt = !!(opt && opt.sitzt), zockt = sitzt && opt.zocken && !sp && !["jubel", "schock", "trauer"].includes(f);
  if (sitzt) {
    // Beine: Oberschenkel nach vorn, Unterschenkel nach unten
    for (const s2 of [1, -1]) { const S = s2 > 0 ? "L" : "R"; richte("upperleg01." + S, "lowerleg01." + S, D(0.12 * s2, -0.05, 1)); richte("lowerleg01." + S, "foot." + S, D(0.03 * s2, -1, 0.18)); }
    let lehne = -0.06;                                  // leicht zurückgelehnt
    if (zockt) lehne = 0.1;                             // beim Zocken nach vorn zum Monitor
    if (f === "jubel") lehne = -0.22; if (f === "schock") lehne = 0.25 * Math.max(0, Math.sin(Math.min(1, L / 0.3) * Math.PI / 2)); if (f === "trauer") lehne = 0.18;
    dreh("spine05", weich("lehne", lehne, 0.15), ky * 0.3, 0);
    if (zockt) { dreh("neck01", 0.12 + kx * 0.2, 0.08 + ky * 0.2, 0); dreh("head", 0.12 + kx * 0.3, 0.1 + ky * 0.3, 0); }
  }
  // Arme: locker hängend, beim Reden kleine Gesten, beim Jubeln hoch
  const geste = sp * (0.5 + 0.5 * Math.sin(t * 2.3));
  for (const s of [1, -1]) {
    const S = s > 0 ? "L" : "R";
    let ober = D(0.18 * s, -1, 0.12), unter = D(0.05 * s, -0.35 - geste * 0.2, 0.9);
    if (f === "jubel") { const h = Math.abs(Math.sin(t * 6)); ober = D(0.55 * s, 0.85, 0.1); unter = D(0.25 * s, 1, 0.05 + h * 0.2); }
    else if (f === "schock") { ober = D(0.35 * s, -0.4, 0.6); unter = D(-0.1 * s, 0.9, 0.35); }
    else if (opt && opt.winken && s === -1) { const w = Math.sin(t * 7); ober = D(-0.75, 0.55, 0.3); unter = D(-0.15 + w * 0.35, 1, 0.15); }
    else if (opt && opt.zeigen === s) { ober = D(0.95 * s, 0.05, 0.35); unter = D(1 * s, 0.12, 0.25); }
    else if (sitzt && f === "trauer") { ober = D(0.25 * s, -0.35, 0.9); unter = D(-0.5 * s, 0.85, 0.05); }        // Hände vors Gesicht
    else if (zockt) { const tip = s > 0 ? Math.sin(t * 13) * 0.04 : Math.sin(t * 2.1) * 0.05; ober = D(0.22 * s, -0.8, 0.55); unter = D(-0.12 * s + tip, -0.12, 1); } // Tastatur / Maus
    else if (sitzt && !sp) { ober = D(0.2 * s, -0.85, 0.45); unter = D(-0.15 * s, -0.25, 1); }                   // Hände auf dem Tisch
    else if (sitzt) { ober = D(0.22 * s, -0.75, 0.55); unter = D(-0.05 * s + geste * 0.2 * s, 0.1 + geste * 0.5, 1); } // Gesten beim Reden
    else if (f === "trauer" || f === "grummel") { ober = D(0.12 * s, -1, 0.05); unter = D(0.02 * s, -0.8, 0.35); }
    richte("upperarm01." + S, "lowerarm01." + S, ober);
    richte("lowerarm01." + S, "wrist." + S, unter);
    // Finger leicht gekrümmt
    for (let i = 2; i <= 5; i++) for (let j = 1; j <= 3; j++) dreh(`finger${i}-${j}.${S}`, 0.35 + (f === "wut" ? 0.5 : 0), 0, 0);
  }
  if (sitzt) {
    // Figur auf den Stuhl setzen: Hüfte auf Sitzhöhe
    figur.position.set(0, 0, 0); figur.updateMatrixWorld(true);
    const huefte = K["upperleg01.L"].getWorldPosition(v1).y;
    figur.position.set(0, SITZ + 0.06 - huefte + (f === "jubel" ? Math.abs(Math.sin(t * 6)) * 0.03 : 0), 0.05);
  } else if (f === "jubel") figur.position.set(0, Math.abs(Math.sin(t * 6)) * 0.05, 0); else figur.position.set(0, 0, 0);
}

async function laden() {
  if (ladeVersprechen) return ladeVersprechen;
  ladeVersprechen = (async () => {
    aufbauen();
    const gl = await new GLTFLoader().loadAsync(PFAD);
    figur = gl.scene; szene.add(figur); materialien(); knochen(); studioBauen();
    ok = true; window.Thorsten3D.ok = true; return true;
  })().catch((e) => { console.warn("Thorsten 3D lädt nicht:", e); ok = false; return false; });
  return ladeVersprechen;
}

// Rendert Thorsten und gibt die Leinwand zurück
function bild(mund, t, gesicht, seit, opt) {
  if (!ok) return null;
  const f = gesicht === true ? "staunen" : gesicht || "normal";
  const frei0 = !!(opt && opt.frei), imStudio = !frei0 && !(opt && opt.ohneStudio);
  opt = Object.assign({}, opt, { sitzt: imStudio });
  posieren(mund || 0, t || 0, f, seit == null ? 9 : seit, opt);
  figur.updateMatrixWorld(true);
  if (studio) studio.visible = imStudio;
  if (imStudio && wandBild && wandTex) { const g2 = wandCanvas.getContext("2d"); try { g2.drawImage(wandBild, 0, 0, 640, 360); } catch (e) { /* noch nicht bereit */ } wandTex.needsUpdate = true; }
  const kopf = K.head.getWorldPosition(v1);
  if (imStudio) {
    const total = opt.total || 0;   // 0 = Facecam, 1 = ganzes Studio (Intro/Ende)
    // Facecam sitzt wie eine Webcam oben auf den Monitoren; „total" fährt nach hinten durchs Studio
    kamera.fov = 46;
    if (opt.breit && !total) { kamera.position.set(-0.3, kopf.y + 0.2, 1.75); kamera.lookAt(0.28, kopf.y - 0.1, 0); } // Facecam 16:9: Thorsten + Wand-Bildschirm
    else { kamera.position.set(0.03 + total * 1.0, kopf.y + 0.04 + total * 0.3, 1.1 + total * 2.0); kamera.lookAt(0.0 + total * 0.15, kopf.y - 0.14 - total * 0.35, 0); }
  }
  else if (opt && opt.ganz) { kamera.fov = 30; kamera.position.set(0.25, 1.15, 4.3); kamera.lookAt(0, 0.98, 0); }
  else if (opt && opt.halb) { kamera.fov = 30; kamera.position.set(0.18, kopf.y - 0.02, 1.5); kamera.lookAt(0, kopf.y - 0.2, 0); }
  else { kamera.fov = 22; kamera.position.set(0.16, kopf.y + 0.04, 1.25); kamera.lookAt(0, kopf.y - 0.06, 0); }
  kamera.updateProjectionMatrix();
  const frei = !!(opt && opt.frei);
  szene.background = frei ? null : imStudio ? new THREE.Color("#07080d") : hgBild; boden.visible = !frei && !imStudio; R.setClearColor(0x000000, 0);
  R.toneMappingExposure = imStudio ? 0.92 : 1.05;
  R.render(szene, kamera); return R.domElement;
}

// Malt Thorsten in eine 2D-Leinwand – gleiche Plakette wie der alte 2D-Thorsten
function zeichne(g, x, y, s, mund, t, gesicht, seit, opt) {
  const c = bild(mund, t, gesicht, seit, opt); if (!c) return false;
  if (opt && opt.frei) { g.drawImage(c, x, y, s, s); return true; }
  if (opt && opt.breit) {   // Facecam im 16:9-Format (s = Breite)
    const h = s * 9 / 16, q = c.width * 9 / 16, r2 = s * 0.06;
    g.save(); g.beginPath(); g.roundRect(x, y, s, h, r2); g.clip(); g.drawImage(c, 0, (c.height - q) * 0.42, c.width, q, x, y, s, h); g.restore();
    g.save(); g.strokeStyle = opt.rahmen || "#ff8a3c"; g.lineWidth = Math.max(2, s * 0.012); g.beginPath(); g.roundRect(x + 1, y + 1, s - 2, h - 2, r2); g.stroke(); g.restore();
    return true;
  }
  const f = gesicht === true ? "staunen" : gesicht || "normal", r = s * 0.22;
  const rahmen = { wut: "#ff3b3b", trauer: "#5b8cff", schock: "#ffffff", jubel: "#ffcf33", frech: "#3ef2a0" }[f] || "#ff8a3c";
  g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, s, s, r) : g.rect(x, y, s, s); g.clip();
  g.drawImage(c, x, y, s, s); g.restore();
  g.save(); g.strokeStyle = rahmen; g.lineWidth = Math.max(2, s * 0.03); g.beginPath(); g.roundRect ? g.roundRect(x + 1, y + 1, s - 2, s - 2, r) : g.rect(x, y, s, s); g.stroke(); g.restore();
  return true;
}

window.Thorsten3D = { ok: false, laden, bild, zeichne, monitor };
window.dispatchEvent(new Event("thorsten3d"));
