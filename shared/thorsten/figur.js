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
  // Arme: locker hängend, beim Reden kleine Gesten, beim Jubeln hoch
  const geste = sp * (0.5 + 0.5 * Math.sin(t * 2.3));
  for (const s of [1, -1]) {
    const S = s > 0 ? "L" : "R";
    let ober = D(0.18 * s, -1, 0.12), unter = D(0.05 * s, -0.35 - geste * 0.2, 0.9);
    if (f === "jubel") { const h = Math.abs(Math.sin(t * 6)); ober = D(0.55 * s, 0.85, 0.1); unter = D(0.25 * s, 1, 0.05 + h * 0.2); }
    else if (f === "schock") { ober = D(0.35 * s, -0.4, 0.6); unter = D(-0.1 * s, 0.9, 0.35); }
    else if (opt && opt.winken && s === -1) { const w = Math.sin(t * 7); ober = D(-0.75, 0.55, 0.3); unter = D(-0.15 + w * 0.35, 1, 0.15); }
    else if (opt && opt.zeigen === s) { ober = D(0.95 * s, 0.05, 0.35); unter = D(1 * s, 0.12, 0.25); }
    else if (f === "trauer" || f === "grummel") { ober = D(0.12 * s, -1, 0.05); unter = D(0.02 * s, -0.8, 0.35); }
    richte("upperarm01." + S, "lowerarm01." + S, ober);
    richte("lowerarm01." + S, "wrist." + S, unter);
    // Finger leicht gekrümmt
    for (let i = 2; i <= 5; i++) for (let j = 1; j <= 3; j++) dreh(`finger${i}-${j}.${S}`, 0.35 + (f === "wut" ? 0.5 : 0), 0, 0);
  }
  if (f === "jubel") figur.position.y = Math.abs(Math.sin(t * 6)) * 0.05; else figur.position.y = 0;
}

async function laden() {
  if (ladeVersprechen) return ladeVersprechen;
  ladeVersprechen = (async () => {
    aufbauen();
    const gl = await new GLTFLoader().loadAsync(PFAD);
    figur = gl.scene; szene.add(figur); materialien(); knochen();
    ok = true; window.Thorsten3D.ok = true; return true;
  })().catch((e) => { console.warn("Thorsten 3D lädt nicht:", e); ok = false; return false; });
  return ladeVersprechen;
}

// Rendert Thorsten und gibt die Leinwand zurück
function bild(mund, t, gesicht, seit, opt) {
  if (!ok) return null;
  const f = gesicht === true ? "staunen" : gesicht || "normal";
  posieren(mund || 0, t || 0, f, seit == null ? 9 : seit, opt || {});
  const kopf = K.head.getWorldPosition(v1);
  if (opt && opt.ganz) { kamera.fov = 30; kamera.position.set(0.25, 1.15, 4.3); kamera.lookAt(0, 0.98, 0); }
  else if (opt && opt.halb) { kamera.fov = 30; kamera.position.set(0.18, kopf.y - 0.02, 1.5); kamera.lookAt(0, kopf.y - 0.2, 0); }
  else { kamera.fov = 22; kamera.position.set(0.16, kopf.y + 0.04, 1.25); kamera.lookAt(0, kopf.y - 0.06, 0); }
  kamera.updateProjectionMatrix();
  const frei = !!(opt && opt.frei);
  szene.background = frei ? null : hgBild; boden.visible = !frei; R.setClearColor(0x000000, 0);
  R.render(szene, kamera); return R.domElement;
}

// Malt Thorsten in eine 2D-Leinwand – gleiche Plakette wie der alte 2D-Thorsten
function zeichne(g, x, y, s, mund, t, gesicht, seit, opt) {
  const c = bild(mund, t, gesicht, seit, opt); if (!c) return false;
  if (opt && opt.frei) { g.drawImage(c, x, y, s, s); return true; }
  const f = gesicht === true ? "staunen" : gesicht || "normal", r = s * 0.22;
  const rahmen = { wut: "#ff3b3b", trauer: "#5b8cff", schock: "#ffffff", jubel: "#ffcf33", frech: "#3ef2a0" }[f] || "#ff8a3c";
  g.save(); g.beginPath(); g.roundRect ? g.roundRect(x, y, s, s, r) : g.rect(x, y, s, s); g.clip();
  g.drawImage(c, x, y, s, s); g.restore();
  g.save(); g.strokeStyle = rahmen; g.lineWidth = Math.max(2, s * 0.03); g.beginPath(); g.roundRect ? g.roundRect(x + 1, y + 1, s - 2, s - 2, r) : g.rect(x, y, s, s); g.stroke(); g.restore();
  return true;
}

window.Thorsten3D = { ok: false, laden, bild, zeichne };
window.dispatchEvent(new Event("thorsten3d"));
