/* Hotel Freundlich: Wer ist Herr Feindlich? – FLARESSA Gaming
   Online-Spiel für 4 bis 10 Freunde mit Raum-Code. Der Gastgeber (Host) rechnet das Spiel,
   alle anderen schicken nur ihre Wünsche ("aktion") und ihre Position.
   Daten: Firebase krawallzoo unter hotel/<CODE> – derselbe Bereich wie „Mit Freunden“, die Regel ist schon da. Mit ?netztest=1 läuft alles im Browser (Test). */
import * as THREE from '../../../shared/vendor/three-0.160.0/three.module.min.js';

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const TEST = /[?&]netztest=1\b/.test(location.search);
const FB_CFG = { apiKey: 'AIzaSyBaCkktmwGDgr6v_8p85aa2Fl6NsjODFMQ', authDomain: 'krawallzoo.firebaseapp.com', databaseURL: 'https://krawallzoo-default-rtdb.europe-west1.firebasedatabase.app', projectId: 'krawallzoo', appId: '1:780974811882:web:5f6fb526a931ae3715c593' };
const CODE_Z = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX = 10, MIN = TEST ? 2 : 4;
const FANG_CD = 25000, SAB_CD = 40000, FANG_W = 2.0, TREFFEN_MS = 75000, ABSTIMM_AB = 10000;
const FARBEN = [['Rot', '#d33a3a'], ['Blau', '#3b6fd8'], ['Grün', '#3c9a4f'], ['Gelb', '#e8c22e'], ['Lila', '#8a4fd0'], ['Orange', '#ee8a2c'], ['Pink', '#e8589b'], ['Weiß', '#ecebe6'], ['Braun', '#8a5a35'], ['Türkis', '#2bb3b0']];
const BERUFE = {
  wiss: ['Wissenschaftler', 'Einmal im Spiel prüfst du beim Treffen mit der Ehrlichen Linse, ob jemand feindlich ist.'],
  body: ['Bodyguard', 'Einmal pro Runde beschützt du einen Gast in deiner Nähe. Er kann dann nicht eingeschläfert werden.'],
  tech: ['Techniker', 'Einmal im Spiel reparierst du einen Stromausfall von überall aus.'],
  meme: ['Meme-Influencer', 'Einmal im Spiel verlängerst du ein Treffen um 15 Sekunden.']
};

/* ---------- Speicher ---------- */
const SPK = 'flaressa-hotel-wer';
let spar = { name: '', c: -1 };
try { spar = Object.assign(spar, JSON.parse(localStorage.getItem(SPK) || '{}')); } catch (e) { /* ohne Speicher */ }
let haarAlt = 'scheitel';
try { haarAlt = (JSON.parse(localStorage.getItem('flaressa-hotel-freundlich') || '{}').haar) || 'scheitel'; if (!spar.name) spar.name = JSON.parse(localStorage.getItem('flaressa-hotel-freundlich') || '{}').name || ''; } catch (e) { /* egal */ }
function sichern() { try { localStorage.setItem(SPK, JSON.stringify(spar)); } catch (e) { /* egal */ } }

/* Geheime Rolle: verschleiert (nicht echte Verschlüsselung) */
function verst(o, u) { const b = new TextEncoder().encode(JSON.stringify(o)), k = new TextEncoder().encode(u + '|' + CODE); let s = ''; b.forEach((x, i) => { s += String.fromCharCode(x ^ k[i % k.length] ^ (i * 31 & 255)); }); return btoa(s); }
function entst(t, u) { try { const s = atob(t), k = new TextEncoder().encode(u + '|' + CODE), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) ^ k[i % k.length] ^ (i * 31 & 255); return JSON.parse(new TextDecoder().decode(b)); } catch (e) { return null; } }

/* ---------- Netz ---------- */
function ladeSkript(src) { return new Promise((ok, nein) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => nein(new Error('laden')); document.head.append(s); }); }
const NetzFB = {
  db: null, uid: null, off: 0,
  async start() {
    if (this.db) return;
    const B = 'https://cdn.jsdelivr.net/npm/firebase@10.12.2/';
    await ladeSkript(B + 'firebase-app-compat.js'); await ladeSkript(B + 'firebase-auth-compat.js'); await ladeSkript(B + 'firebase-database-compat.js');
    const app = firebase.initializeApp(FB_CFG, 'hotelwer');
    const a = await app.auth().signInAnonymously(); this.uid = a.user.uid;
    this.db = app.database();
    this.db.ref('.info/serverTimeOffset').on('value', s => { this.off = s.val() || 0; });
  },
  r(p) { return this.db.ref('hotel/' + p); },
  set(p, v) { return this.r(p).set(v); },
  update(p, v) { return this.r(p).update(v); },
  remove(p) { return this.r(p).remove(); },
  push(p, v) { return this.r(p).push(v); },
  async get(p) { return (await this.r(p).get()).val(); },
  on(p, f) { const r = this.r(p), h = s => f(s.val()); r.on('value', h, () => {}); return () => r.off('value', h); },
  kinder(p, f) {
    const r = this.r(p), a = s => f(s.key, s.val()), d = s => f(s.key, null);
    r.on('child_added', a, () => {}); r.on('child_changed', a); r.on('child_removed', d);
    return () => { r.off('child_added', a); r.off('child_changed', a); r.off('child_removed', d); };
  },
  wegBeiTrennung(p) { return this.r(p).onDisconnect().remove(); },
  jetzt() { return Date.now() + this.off; }
};
/* Test über den Browser: mehrere Tabs spielen zusammen */
const NetzTest = {
  baum: {}, kanal: null, uid: null, hoerer: [],
  async start() {
    if (this.kanal) return;
    this.uid = 'test' + Math.random().toString(36).slice(2, 8);
    this.kanal = new BroadcastChannel('hfwer-netztest');
    this.kanal.onmessage = e => {
      const m = e.data;
      if (m.art === 'frag') this.kanal.postMessage({ art: 'alles', baum: this.baum });
      if (m.art === 'alles') { this.baum = Object.assign({}, m.baum, this.baum); this.melde(''); }
      if (m.art === 'set') this.lokal(m.p, m.v);
    };
    this.kanal.postMessage({ art: 'frag' });
    await new Promise(r => setTimeout(r, 200));
    addEventListener('pagehide', () => { (this.weg || []).forEach(p => this.schreib(p, null)); });
  },
  teile(p) { return p.split('/').filter(Boolean); },
  lies(p) { let o = this.baum; for (const t of this.teile(p)) { if (o == null || typeof o !== 'object') return null; o = o[t]; } return o === undefined ? null : o; },
  lokal(p, v) {
    const t = this.teile(p); let o = this.baum;
    for (let i = 0; i < t.length - 1; i++) { if (typeof o[t[i]] !== 'object' || o[t[i]] === null) o[t[i]] = {}; o = o[t[i]]; }
    if (v === null || v === undefined) delete o[t[t.length - 1]]; else o[t[t.length - 1]] = JSON.parse(JSON.stringify(v));
    this.melde(p);
  },
  melde(p) { this.hoerer.slice().forEach(h => { if (!p || p.startsWith(h.p) || h.p.startsWith(p)) h.f(this.lies(h.p)); }); },
  schreib(p, v) { this.lokal(p, v); this.kanal.postMessage({ art: 'set', p, v: v === undefined ? null : v }); },
  set(p, v) { this.schreib(p, v); return Promise.resolve(); },
  update(p, v) { Object.entries(v).forEach(([k, w]) => this.schreib(p + '/' + k, w)); return Promise.resolve(); },
  remove(p) { this.schreib(p, null); return Promise.resolve(); },
  push(p, v) { this.schreib(p + '/k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), v); return Promise.resolve(); },
  get(p) { return Promise.resolve(JSON.parse(JSON.stringify(this.lies(p)))); },
  on(p, f) { const h = { p, f: v => f(v == null ? null : JSON.parse(JSON.stringify(v))) }; this.hoerer.push(h); setTimeout(() => h.f(this.lies(p)), 0); return () => { this.hoerer = this.hoerer.filter(x => x !== h); }; },
  kinder(p, f) {
    let alt = {};
    return this.on(p, v => { v = v || {}; for (const k in v) if (JSON.stringify(v[k]) !== JSON.stringify(alt[k])) f(k, v[k]); for (const k in alt) if (!(k in v)) f(k, null); alt = v; });
  },
  wegBeiTrennung(p) { (this.weg = this.weg || []).push('' + p); return Promise.resolve(); },
  jetzt() { return Date.now(); }
};
const Netz = TEST ? NetzTest : NetzFB;
const jetzt = () => Netz.jetzt();

/* ---------- Hotelplan ----------
   3 × 3 Räume, x nach rechts, z nach unten (Süden). Die Kamera schaut schräg von Süden. */
const XS = [-16, -5.5, 5.5, 16], ZS = [-13, -4, 4, 13];
const RAEUME = [
  { id: 'kueche', n: 'Küche', boden: ['#d9d2c4', '#b9b0a0', 'fliese'] },
  { id: 'saal', n: 'Frühstückssaal', boden: ['#7a4a2b', '#5a3018', 'holz'] },
  { id: 'biblio', n: 'Bibliothek', boden: ['#6a2b35', '#4f1d27', 'teppich'] },
  { id: 'waesche', n: 'Wäscherei', boden: ['#9fb6c4', '#86a0b0', 'fliese'] },
  { id: 'lobby', n: 'Rezeption', boden: ['#2f5a5c', '#e0ac3f', 'raute'] },
  { id: 'heiz', n: 'Heizraum', boden: ['#5c5c60', '#46464a', 'blech'] },
  { id: 'r67', n: 'Raum 67', boden: ['#5a4a78', '#463a62', 'teppich'] },
  { id: 'pool', n: 'Wellness', boden: ['#dfeef0', '#bfd8dc', 'fliese'] },
  { id: 'stall', n: 'Kuhstall', boden: ['#8a6a3a', '#6e5228', 'stroh'] }
];
const IN = ['in der Küche', 'im Frühstückssaal', 'in der Bibliothek', 'in der Wäscherei', 'an der Rezeption', 'im Heizraum', 'in Raum 67', 'im Wellness-Bereich', 'im Kuhstall'];
RAEUME.forEach((r, i) => { r.in = IN[i]; const c = i % 3, z = Math.floor(i / 3); r.x0 = XS[c]; r.x1 = XS[c + 1]; r.z0 = ZS[z]; r.z1 = ZS[z + 1]; r.cx = (r.x0 + r.x1) / 2; r.cz = (r.z0 + r.z1) / 2; });
const R = Object.fromEntries(RAEUME.map(r => [r.id, r]));
function raumBei(x, z) { return RAEUME.find(r => x >= r.x0 && x < r.x1 && z >= r.z0 && z < r.z1) || null; }
/* Türen: [id, senkrecht?, Linie, Mitte] */
const TUEREN = [
  ['t1', 1, -5.5, -8.5], ['t2', 1, 5.5, -8.5], ['t3', 1, -5.5, 0], ['t4', 1, 5.5, 0], ['t5', 1, -5.5, 8.5], ['t6', 1, 5.5, 8.5],
  ['t7', 0, -4, 0], ['t8', 0, 4, -10.75], ['t9', 0, 4, 0], ['t10', 0, 4, 10.75]
];
const TUER_B = 2.6, WAND_H = 3.1, TUER_H = 2.35, WAND_D = .3;
/* Möbel: [raum, dx, dz, breite, tiefe, höhe, farbe, art] – blockieren das Laufen */
const MOEBEL = [
  ['kueche', -2.5, -3.6, 5, 1, 1, '#c9c9c9', 'herd'], ['kueche', 3.2, 0, 1.2, 4.2, 1, '#b5824a', 'theke'], ['kueche', -4.4, 2, .9, 3, 1.9, '#e8e8e8', 'schrank'],
  ['saal', -2.5, -1.5, 2.2, 1.4, .8, '#f6f0e2', 'tisch'], ['saal', 2.5, -1.5, 2.2, 1.4, .8, '#f6f0e2', 'tisch'], ['saal', 0, 2.2, 2.2, 1.4, .8, '#f6f0e2', 'tisch'], ['saal', 0, -3.8, 5, .8, 1, '#a0602c', 'buffet'],
  ['biblio', -2, -3.8, 4.5, .7, 2, '#5e3019', 'regal'], ['biblio', 3, -3.8, 3, .7, 2, '#5e3019', 'regal'], ['biblio', -4.6, 1.5, .7, 4, 2, '#5e3019', 'regal'], ['biblio', 1.5, 1.5, 2, 1.2, .5, '#3b6a45', 'sofa'],
  ['waesche', -4.4, -2, 1, 1, 1.1, '#f4f4f4', 'maschine'], ['waesche', -4.4, -.6, 1, 1, 1.1, '#f4f4f4', 'maschine'], ['waesche', -4.4, .8, 1, 1, 1.1, '#f4f4f4', 'maschine'], ['waesche', 2, 2.5, 3.2, 1.2, .9, '#7d9db0', 'korb'],
  ['lobby', 0, -2.6, 4.2, .9, 1.1, '#5e3019', 'tresen'], ['lobby', -3.2, -3.85, 2.4, .3, 1.8, '#8a5a35', 'brett'], ['lobby', -4, 2.6, 1.2, 1.2, .9, '#3b6a45', 'pflanze'], ['lobby', 4, 2.6, 1.2, 1.2, .9, '#3b6a45', 'pflanze'],
  ['heiz', 3, -2, 2, 2, 2.1, '#8a8f99', 'kessel'], ['heiz', -4.5, 2.8, .6, 1.4, 1.6, '#6a6a70', 'sicherung'], ['heiz', 2, 3, 3, .8, 1.2, '#7a5a3a', 'rohre'],
  ['r67', 1.5, -1.5, 2.2, 3, .7, '#e8e2d2', 'bett'], ['r67', -4.6, 0, .4, 1.8, 1.3, '#f6f0e2', 'kalender'], ['r67', 3.8, 2.8, 1.4, 1.4, 1.8, '#5e3019', 'schrank'],
  ['pool', 0, -.5, 5.5, 3.6, .25, '#3aa0c8', 'becken'], ['pool', -3.8, 3, 1.8, .8, .5, '#f6f0e2', 'liege'], ['pool', 3.8, 3, 1.8, .8, .5, '#f6f0e2', 'liege'],
  ['stall', 2.6, .5, 2.6, 1.2, 1.4, '#f4f1ea', 'kuh'], ['stall', 2.6, -2.2, 3, .8, .7, '#7a5a3a', 'trog'], ['stall', -4, -3, 2, 2, 1.2, '#e8c25a', 'heu']
].map(m => { const r = R[m[0]]; return { x: r.cx + m[1], z: r.cz + m[2], w: m[3], d: m[4], h: m[5], f: m[6], art: m[7] }; });
/* Aufgaben (eigene Ideen) mit Ort */
const AUFGABEN = {
  pfann: { n: 'Pfannkuchen wenden', r: 'kueche', dx: -2.5, dz: -2.5 },
  schwan: { n: 'Servietten-Schwan falten', r: 'saal', dx: 2.5, dz: .2 },
  buch: { n: 'Bücher sortieren', r: 'biblio', dx: -2, dz: -2.8 },
  socke: { n: 'Socken-Paare finden', r: 'waesche', dx: -3.2, dz: -.6 },
  schluessel: { n: 'Zimmerschlüssel aufhängen', r: 'lobby', dx: -3.2, dz: -3 },
  druck: { n: 'Kesseldruck ablassen', r: 'heiz', dx: 1.5, dz: -.6 },
  kalender: { n: 'Kalender stellen', r: 'r67', dx: -3.6, dz: 0 },
  enten: { n: 'Badeenten zählen', r: 'pool', dx: 0, dz: 2.2 },
  kuh: { n: 'Kuh Lotte füttern', r: 'stall', dx: 1, dz: -1.2 }
};
for (const k in AUFGABEN) { const a = AUFGABEN[k], r = R[a.r]; a.x = r.cx + a.dx; a.z = r.cz + a.dz; }
const KLINGEL = { x: 0, z: -1.7 }, SICHERUNG = { x: R.heiz.cx - 3.9, z: R.heiz.cz + 2.8 };
/* Kollision: Wände als Kästen */
const WAENDE = [];
(function wandListe() {
  const box = (x0, x1, z0, z1) => WAENDE.push({ x0, x1, z0, z1 });
  const d = WAND_D / 2;
  box(XS[0] - d, XS[3] + d, ZS[0] - d, ZS[0] + d); box(XS[0] - d, XS[3] + d, ZS[3] - d, ZS[3] + d);
  box(XS[0] - d, XS[0] + d, ZS[0], ZS[3]); box(XS[3] - d, XS[3] + d, ZS[0], ZS[3]);
  const tuerAuf = (senk, linie, a, b) => TUEREN.filter(t => t[1] === senk && Math.abs(t[2] - linie) < .01 && t[3] > a && t[3] < b).map(t => t[3]).sort((p, q) => p - q);
  for (const x of [XS[1], XS[2]]) for (let i = 0; i < 3; i++) { let a = ZS[i]; for (const m of tuerAuf(1, x, ZS[i], ZS[i + 1])) { box(x - d, x + d, a, m - TUER_B / 2); a = m + TUER_B / 2; } box(x - d, x + d, a, ZS[i + 1]); }
  for (const z of [ZS[1], ZS[2]]) for (let i = 0; i < 3; i++) { let a = XS[i]; for (const m of tuerAuf(0, z, XS[i], XS[i + 1])) { box(a, m - TUER_B / 2, z - d, z + d); a = m + TUER_B / 2; } box(a, XS[i + 1], z - d, z + d); }
})();
const MOEBEL_BOX = MOEBEL.filter(m => m.art !== 'brett').map(m => ({ x0: m.x - m.w / 2, x1: m.x + m.w / 2, z0: m.z - m.d / 2, z1: m.z + m.d / 2 }));
function tuerBox(t) { return t[1] ? { x0: t[2] - .2, x1: t[2] + .2, z0: t[3] - TUER_B / 2, z1: t[3] + TUER_B / 2 } : { x0: t[3] - TUER_B / 2, x1: t[3] + TUER_B / 2, z0: t[2] - .2, z1: t[2] + .2 }; }
function hindernisse(geist) {
  if (geist) return [];
  const l = WAENDE.concat(MOEBEL_BOX), tu = (ST && ST.tueren) || {};
  for (const t of TUEREN) if (tu[t[0]] && tu[t[0]] > jetzt()) l.push(tuerBox(t));
  return l;
}
/* Sicht: schneidet die Linie eine Wand? (nur Wände und geschlossene Türen) */
function sichtFrei(ax, az, bx, bz) {
  const l = WAENDE.slice(), tu = (ST && ST.tueren) || {};
  for (const t of TUEREN) if (tu[t[0]] && tu[t[0]] > jetzt()) l.push(tuerBox(t));
  const dx = bx - ax, dz = bz - az;
  for (const b of l) {
    let t0 = 0, t1 = 1;
    for (const [p, q0, q1] of [[dx, b.x0 - ax, b.x1 - ax], [dz, b.z0 - az, b.z1 - az]]) {
      if (Math.abs(p) < 1e-9) { if (q0 > 0 || q1 < 0) { t0 = 2; break; } continue; }
      let u0 = q0 / p, u1 = q1 / p; if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) break;
    }
    if (t0 <= t1 && t0 <= 1) return false;
  }
  return true;
}

function wandTreffer(ax, az, bx, bz) {
  let best = 1; const dx = bx - ax, dz = bz - az;
  for (const b of WAENDE) {
    let t0 = 0, t1 = 1, weg = false;
    for (const [p, q0, q1] of [[dx, b.x0 - .15 - ax, b.x1 + .15 - ax], [dz, b.z0 - .15 - az, b.z1 + .15 - az]]) {
      if (Math.abs(p) < 1e-9) { if (q0 > 0 || q1 < 0) { weg = true; break; } continue; }
      let u0 = q0 / p, u1 = q1 / p; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) { weg = true; break; }
    }
    if (!weg && t0 < best) best = t0;
  }
  return best;
}

/* ---------- Zustand ---------- */
let ICH = null, CODE = null, HOST = false;
let SP = {}, POS = {}, ST = null, ROLLE = null, CHAT = {}, AKT = {};
let aus = [];
const me = { x: 0, z: 0, r: 0, gesendet: '', geht: false };
let phaseAlt = null, modal = null, rolleGezeigt = 0, infoAlt = 0, stromAlt = 0, schlafAlt = false;
let lokalFang = 0, lokalSab = 0;

function farbe(u) { const c = SP[u] ? SP[u].c : 0; return FARBEN[(c >= 0 ? c : 0) % FARBEN.length]; }
function name(u) { return SP[u] ? SP[u].n : 'Jemand'; }
function schlaeft(u) { return !!(ST && ((ST.schlaf || {})[u] || (ST.raus || {})[u])); }
function lebt(u) { return !!SP[u] && !schlaeft(u); }
function ichLebe() { return ROLLE && lebt(ICH); }
function binFeind() { return ROLLE && ROLLE.r === 'feind'; }
function abstand(a, b) { return Math.hypot(a.x - b.x, a.z - b.z); }
function posVon(u) { return u === ICH ? me : POS[u] ? { x: POS[u].x, z: POS[u].z } : null; }

/* ---------- Ton (alles im Browser erzeugt) ---------- */
let AC = null;
function ton(f, d = .15, art = 'sine', lautst = .15, wann = 0) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + wann;
    o.type = art; o.frequency.value = f; g.gain.setValueAtTime(lautst, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02);
  } catch (e) { /* ohne Ton */ }
}
const T = {
  klingel() { ton(1318, .9, 'triangle', .2); ton(1975, .7, 'sine', .08, .02); },
  ok() { ton(660, .1); ton(880, .15, 'sine', .15, .1); },
  falsch() { ton(180, .25, 'square', .06); },
  alarm() { for (let i = 0; i < 3; i++) { ton(520, .18, 'sawtooth', .07, i * .4); ton(390, .18, 'sawtooth', .07, i * .4 + .2); } },
  gaehn() { ton(300, .6, 'sine', .1); ton(220, .7, 'sine', .08, .3); }
};

/* ---------- Kleine Helfer fürs Bild ---------- */
let tt;
function toast(t, warn) { const e = $('#toast'); e.textContent = t; e.className = warn ? 'warn' : ''; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, 3800); }
function zeige(id) { for (const s of ['#menu', '#lobby']) $(s).hidden = s !== id; $('#hud').hidden = id !== '#hud'; }
function zu(...ids) { ids.forEach(i => { $(i).hidden = true; }); }
function mischen(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function fehler(t) { const e = $('#m-fehler'); e.textContent = t; e.hidden = false; }
function fehlerText(e) {
  const m = String(e && (e.code || e.message) || '');
  if (/permission/i.test(m)) return 'Online ist noch nicht freigeschaltet: Die Datenbank-Regel fehlt noch. (Fehler A)';
  if (/laden|network/i.test(m)) return 'Keine Verbindung. Prüf dein Internet und versuch es nochmal. (Fehler C)';
  return 'Das hat nicht geklappt. Versuch es nochmal. (Fehler D)';
}

/* =====================================================================
   3D-Welt
   ===================================================================== */
let renderer, szene, kamera, figuren = {}, schuhMesh = {}, wandMesh = [], tuerMesh = {}, ringe = {}, sicherungRing, klingelGlocke, lampen = [], himmel, lampe, nebel;
let nahDran = false;
const cam = { yaw: Math.PI, pitch: .26, dist: 4.2 };
const einfach = matchMedia('(max-width: 700px)').matches;
function M(farbe, opt) { return new THREE.MeshLambertMaterial(Object.assign({ color: farbe }, opt)); }
function bodenTextur(r) {
  const k = document.createElement('canvas'); k.width = k.height = 256; const c = k.getContext('2d');
  const [a, b, art] = r.boden; c.fillStyle = a; c.fillRect(0, 0, 256, 256); c.fillStyle = b; c.strokeStyle = b;
  if (art === 'fliese') { c.lineWidth = 4; for (let i = 0; i <= 256; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, 256); c.moveTo(0, i); c.lineTo(256, i); c.stroke(); } }
  if (art === 'holz') { for (let y = 0; y < 256; y += 32) { c.fillRect(0, y, 256, 3); c.fillRect((y * 37) % 256, y, 3, 32); } }
  if (art === 'teppich') { for (let y = 0; y < 256; y += 32) for (let x = (y / 32 % 2) * 16; x < 256; x += 32) { c.beginPath(); c.arc(x + 8, y + 8, 5, 0, 7); c.fill(); } }
  if (art === 'raute') { for (let y = -32; y < 288; y += 64) for (let x = -32; x < 288; x += 64) { c.beginPath(); c.moveTo(x + 32, y); c.lineTo(x + 64, y + 32); c.lineTo(x + 32, y + 64); c.lineTo(x, y + 32); c.closePath(); c.globalAlpha = .35; c.fill(); c.globalAlpha = 1; } }
  if (art === 'blech') { for (let y = 8; y < 256; y += 24) for (let x = 8; x < 256; x += 24) c.fillRect(x, y, 8, 3); }
  if (art === 'stroh') { c.lineWidth = 2; for (let i = 0; i < 300; i++) { const x = (i * 97) % 256, y = (i * 53) % 256; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y + ((i % 5) - 2) * 3); c.stroke(); } }
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set((r.x1 - r.x0) / 3, (r.z1 - r.z0) / 3);
  return t;
}
function tex2(w, h, male) { const k = document.createElement('canvas'); k.width = w; k.height = h; male(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function schrift(text, w = 512, h = 96, farbe = '#fbeed0') {
  const k = document.createElement('canvas'); k.width = w; k.height = h; const c = k.getContext('2d');
  c.font = `${Math.floor(h * .6)}px Bungee, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = farbe; c.globalAlpha = .55; c.fillText(text, w / 2, h / 2);
  const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function kasten(w, h, d, mat, x, y, z, p) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); (p || szene).add(m); return m; }
function kugel(r, mat, x, y, z, p) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); m.position.set(x, y, z); (p || szene).add(m); return m; }
function rolle3(r, h, mat, x, y, z, p) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 18), mat); m.position.set(x, y, z); (p || szene).add(m); return m; }

function baueWelt() {
  if (renderer) return;
  const cv = $('#welt');
  try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !einfach }); } catch (e) { toast('Dein Gerät kann leider kein 3D. (WebGL fehlt)', true); return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, einfach ? 1.25 : 1.6));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  szene = new THREE.Scene(); szene.background = new THREE.Color('#0c0508');
  nebel = new THREE.Fog(0x0c0508, 6, 14); szene.fog = nebel;
  kamera = new THREE.PerspectiveCamera(62, 1, .1, 80);
  himmel = new THREE.HemisphereLight(0xffe9d0, 0x2a1820, .55); szene.add(himmel);
  /* Taschenlampe am Kopf: leuchtet nur bei Stromausfall */
  lampe = new THREE.SpotLight(0xfff2d0, 0, 16, .55, .5, 1.2); lampe.position.set(0, 1.6, 0); szene.add(lampe); szene.add(lampe.target);
  /* Jeder Raum hat eine warme Deckenlampe */
  for (const r of RAEUME) {
    const l = new THREE.PointLight(0xffc98a, 9, 13, 1.4); l.position.set(r.cx, WAND_H - .45, r.cz); szene.add(l);
    const glas = new THREE.Mesh(new THREE.SphereGeometry(.2, 16, 10), new THREE.MeshBasicMaterial({ color: 0xffe6b0 })); glas.scale.y = .55; glas.position.set(r.cx, WAND_H - .1, r.cz); szene.add(glas);
    lampen.push({ l, glas, basis: 9 });
    const d = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), M(0xe9dcc0)); d.rotation.x = Math.PI / 2; d.position.set(r.cx, WAND_H, r.cz); szene.add(d);
  }
  /* Böden mit Raumnamen */
  for (const r of RAEUME) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), M(0xffffff, { map: bodenTextur(r) }));
    b.rotation.x = -Math.PI / 2; b.position.set(r.cx, 0, r.cz); szene.add(b);
  }
  /* Wände */
  const tapete = tex2(256, 256, (c, w, hh) => { c.fillStyle = '#9c3b48'; c.fillRect(0, 0, w, hh); c.fillStyle = '#b54e5a'; for (let y = 0; y < hh; y += 64) for (let x = (y / 64 % 2) * 32; x < w; x += 64) { c.beginPath(); c.moveTo(x + 16, y + 4); c.quadraticCurveTo(x + 30, y + 20, x + 16, y + 36); c.quadraticCurveTo(x + 2, y + 20, x + 16, y + 4); c.fill(); } c.fillStyle = '#7d2a36'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 2, hh); });
  const holzT = tex2(256, 64, (c, w, hh) => { c.fillStyle = '#5e3019'; c.fillRect(0, 0, w, hh); c.fillStyle = '#4a2412'; for (let x = 0; x < w; x += 64) { c.fillRect(x, 0, 3, hh); c.strokeStyle = '#7a4424'; c.strokeRect(x + 8, 8, 48, hh - 16); } });
  const wandM = M(0xffffff, { map: tapete }), sockel = M(0xffffff, { map: holzT }), gold = M(0xd9a441);
  for (const w of WAENDE) {
    const bx = w.x1 - w.x0, bz = w.z1 - w.z0, cx = (w.x0 + w.x1) / 2, cz = (w.z0 + w.z1) / 2;
    const t = tapete.clone(); t.needsUpdate = true; t.repeat.set(Math.max(bx, bz) / 1.6, WAND_H / 1.6);
    const m = kasten(bx, WAND_H, bz, M(0xffffff, { map: t }), cx, WAND_H / 2, cz);
    const s = holzT.clone(); s.needsUpdate = true; s.repeat.set(Math.max(bx, bz) / 2, 1);
    kasten(bx + .04, 1, bz + .04, M(0xffffff, { map: s }), cx, .5, cz);
    kasten(bx + .06, .06, bz + .06, gold, cx, 1.02, cz);
    kasten(bx + .06, .14, bz + .06, M(0xf0e4c8), cx, WAND_H - .07, cz);
    wandMesh.push({ m, w });
  }
  /* Türstürze über den Durchgängen */
  for (const t of TUEREN) { const b = tuerBox(t); kasten(b.x1 - b.x0 + .02, WAND_H - TUER_H, b.z1 - b.z0 + .02, wandM, (b.x0 + b.x1) / 2, (WAND_H + TUER_H) / 2, (b.z0 + b.z1) / 2); kasten(t[1] ? .36 : TUER_B + .2, .14, t[1] ? TUER_B + .2 : .36, sockel, (b.x0 + b.x1) / 2, TUER_H, (b.z0 + b.z1) / 2); }
  /* Bilder an den Wänden */
  const bildFarben = ['#3b6fd8', '#3c9a4f', '#e8c22e', '#8a4fd0', '#ee8a2c'];
  WAENDE.forEach((w, i) => { const lang = Math.max(w.x1 - w.x0, w.z1 - w.z0); if (lang < 3 || i % 2) return; const t = tex2(128, 96, (c) => { c.fillStyle = bildFarben[i % 5]; c.fillRect(0, 0, 128, 96); c.fillStyle = '#fbeed0'; c.beginPath(); c.arc(40 + (i * 13) % 50, 40, 18, 0, 7); c.fill(); c.fillStyle = '#2a1a14'; c.fillRect(0, 70, 128, 26); }); const senk = w.x1 - w.x0 < w.z1 - w.z0; for (const s of [-1, 1]) { const g = kasten(senk ? .06 : 1.2, .9, senk ? 1.2 : .06, M(0xffffff, { map: t }), (w.x0 + w.x1) / 2 + (senk ? s * .19 : 0), 1.85, (w.z0 + w.z1) / 2 + (senk ? 0 : s * .19)); kasten(senk ? .05 : 1.36, 1.06, senk ? 1.36 : .05, gold, 0, 0, 0, g).position.set(senk ? -s * .02 : 0, 0, senk ? 0 : -s * .02); } });
  for (const t of TUEREN) { const b = tuerBox(t); const m = kasten(b.x1 - b.x0, TUER_H, b.z1 - b.z0, M(0x6e3a1e), (b.x0 + b.x1) / 2, TUER_H / 2, (b.z0 + b.z1) / 2); kugel(.07, M(0xe0ac3f), 0, -.1, 0, m).position.set(t[1] ? .2 : .9, -.15, t[1] ? .9 : .2); m.visible = false; tuerMesh[t[0]] = m; }
  /* Möbel */
  for (const o of MOEBEL) moebel(o);
  /* Aufgaben-Ringe */
  const ringGeo = new THREE.RingGeometry(.55, .75, 32);
  for (const k in AUFGABEN) { const a = AUFGABEN[k]; const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xf6d27a, transparent: true, opacity: .9, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.set(a.x, .03, a.z); m.visible = false; szene.add(m); ringe[k] = m; }
  sicherungRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0xff6a5a, side: THREE.DoubleSide })); sicherungRing.rotation.x = -Math.PI / 2; sicherungRing.position.set(SICHERUNG.x + .8, .03, SICHERUNG.z); sicherungRing.visible = false; szene.add(sicherungRing);
  addEventListener('resize', groesse); groesse();
}
function moebel(o) {
  const g = new THREE.Group(); g.position.set(o.x, 0, o.z); szene.add(g);
  const mat = M(o.f);
  if (o.art === 'tisch') { kasten(o.w, .08, o.d, mat, 0, o.h, 0, g); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kasten(.08, o.h, .08, M(0x3a2015), sx * (o.w / 2 - .15), o.h / 2, sz * (o.d / 2 - .15), g); kugel(.12, M(0xe8589b), 0, o.h + .15, 0, g); for (const s of [-1, 1]) kasten(.5, .5, .5, M(0x8a5a35), s * (o.w / 2 + .45), .25, 0, g); return; }
  if (o.art === 'kuh') {
    const fell = M(0xf4f1ea), fleck = M(0x2a2420);
    kasten(1.9, .9, .9, fell, -.2, 1, 0, g); kasten(.6, .55, .55, fell, .95, 1.25, 0, g); kasten(.25, .25, .5, M(0xf2b5b5), 1.3, 1.15, 0, g);
    for (const [x, z] of [[-.9, -.3], [-.9, .3], [.5, -.3], [.5, .3]]) kasten(.18, .6, .18, fell, x, .3, z, g);
    kasten(.6, .35, .02, fleck, -.4, 1.1, .46, g); kasten(.4, .3, .02, fleck, .2, .95, -.46, g);
    for (const s of [-1, 1]) kasten(.06, .2, .06, M(0xe0d4b0), .95, 1.6, s * .2, g);
    for (const s of [-1, 1]) kugel(.05, M(0x111111), 1.25, 1.35, s * .15, g);
    return;
  }
  if (o.art === 'becken') { kasten(o.w + .4, .3, o.d + .4, M(0xf6f0e2), 0, .15, 0, g); kasten(o.w, .32, o.d, M(0x3aa0c8, { transparent: true, opacity: .85 }), 0, .17, 0, g); return; }
  if (o.art === 'kessel') { rolle3(.9, o.h, mat, 0, o.h / 2, 0, g); kugel(.2, M(0xd33a3a), 0, 1.3, .92, g); rolle3(.15, 1.5, M(0x7a5a3a), .7, 2.1, 0, g); return; }
  if (o.art === 'tresen') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g); kasten(o.w + .1, .08, o.d + .1, M(0xe0ac3f), 0, o.h, 0, g); klingelGlocke = new THREE.Group(); klingelGlocke.position.set(0, o.h + .04, .6); g.add(klingelGlocke); rolle3(.16, .05, M(0x3a2a20), 0, 0, 0, klingelGlocke); const k = kugel(.15, M(0xf6d27a), 0, .05, 0, klingelGlocke); k.scale.y = .75; kugel(.035, M(0xf6d27a), 0, .17, 0, klingelGlocke); return; }
  if (o.art === 'maschine') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g); const t = rolle3(.32, .05, M(0x3b6fd8, { transparent: true, opacity: .8 }), .52, .55, 0, g); t.rotation.z = Math.PI / 2; return; }
  if (o.art === 'regal') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g); const fb = [0xd33a3a, 0x3b6fd8, 0x3c9a4f, 0xe8c22e, 0x8a4fd0]; const lang = o.w > o.d; for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const s = (i / 5 - .5) * (Math.max(o.w, o.d) - .5); kasten(lang ? .25 : o.d + .02, .35, lang ? o.d + .02 : .25, M(fb[(i + r) % 5]), lang ? s : 0, .3 + r * .45, lang ? 0 : s, g); } return; }
  if (o.art === 'sicherung') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2 + .2, 0, g); kasten(.05, .3, .3, M(0xe8c22e), .32, 1.4, 0, g); return; }
  if (o.art === 'kalender') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2 + .3, 0, g); kasten(.05, .4, 1.2, M(0xd33a3a), .22, 1.4, 0, g); return; }
  if (o.art === 'bett') { kasten(o.w, o.h, o.d, M(0x5e3019), 0, o.h / 2, 0, g); kasten(o.w - .1, .2, o.d - .4, M(0x8a4fd0), 0, o.h + .1, .2, g); kasten(o.w - .4, .2, .5, M(0xffffff), 0, o.h + .12, -o.d / 2 + .4, g); return; }
  if (o.art === 'pflanze') { rolle3(.35, .5, M(0x8a5a35), 0, .25, 0, g); kugel(.55, mat, 0, .95, 0, g); return; }
  if (o.art === 'heu') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g); kasten(o.w * .7, o.h * .6, o.d * .7, M(0xd4a83a), .3, o.h + .3, .2, g); return; }
  if (o.art === 'herd') { kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g); for (let i = 0; i < 4; i++) rolle3(.22, .03, M(0x222222), -1.6 + i * 1.05, o.h + .01, 0, g); rolle3(.28, .08, M(0x333333), -1.6, o.h + .06, 0, g); return; }
  kasten(o.w, o.h, o.d, mat, 0, o.h / 2, 0, g);
}
function groesse() { if (!renderer) return; const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); kamera.aspect = w / h; kamera.fov = w < h ? 72 : 62; kamera.updateProjectionMatrix(); if (!groesse.einmal) { groesse.einmal = 1; cam.dist = w < h ? 5.6 : 4.2; } }

/* Figur im Schlafanzug (eigene Figur, kein fremdes Design) */
function baueFigur(u) {
  const g = new THREE.Group(), [, hex] = farbe(u), stoff = M(hex, { transparent: true }), haut = M(0xf2c9a5, { transparent: true }), haarM = M(0x3a2316, { transparent: true });
  const mats = [stoff, haut, haarM];
  const beine = [-1, 1].map(s => { const b = new THREE.Group(); b.position.set(s * .12, .8, 0); g.add(b); const m = new THREE.Mesh(new THREE.CapsuleGeometry(.09, .55, 4, 10), stoff); m.position.y = -.38; b.add(m); const f = kugel(.1, M(0xefe6cf, { transparent: true }), 0, -.76, .06, b); f.scale.set(1, .6, 1.5); mats.push(f.material); return b; });
  const k = new THREE.Mesh(new THREE.CapsuleGeometry(.24, .36, 6, 14), stoff); k.position.y = 1.1; g.add(k);
  const arme = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * .28, 1.32, 0); g.add(a); const m = new THREE.Mesh(new THREE.CapsuleGeometry(.065, .4, 4, 8), stoff); m.position.y = -.27; a.add(m); kugel(.07, haut, 0, -.55, 0, a); a.rotation.z = s * .14; return a; });
  kugel(.19, haut, 0, 1.68, 0, g);
  for (const s of [-1, 1]) kugel(.035, M(0x20140c), s * .07, 1.71, .17, g);
  const h = (SP[u] && SP[u].h) || 'scheitel', hz = (r, x, y, z, sx = 1, sy = 1, sz = 1) => { kugel(r, haarM, x, y, z, g).scale.set(sx, sy, sz); };
  if (h === 'igel') for (let i = 0; i < 12; i++) { const a = i * .52; const c = new THREE.Mesh(new THREE.ConeGeometry(.05, .18, 6), haarM); c.position.set(Math.cos(a) * .1, 1.86, Math.sin(a) * .1 - .02); c.rotation.set(Math.sin(a) * .6, 0, -Math.cos(a) * .6); g.add(c); }
  else if (h === 'zoepfe') { hz(.2, 0, 1.74, -.03, 1, .72, 1); for (const s of [-1, 1]) hz(.07, s * .21, 1.58, -.03, 1, 2.2, 1); }
  else if (h === 'wolke') [[0, 1.88, 0, .15], [-.14, 1.8, 0, .13], [.14, 1.8, 0, .13], [0, 1.8, -.15, .14]].forEach(a => hz(a[3], a[0], a[1], a[2]));
  else if (h === 'muetze') { const m = kugel(.22, M(0xf4f1ff, { transparent: true }), 0, 1.77, -.02, g); m.scale.set(1, .62, 1); mats.push(m.material); }
  else hz(.2, 0, 1.74, -.03, 1, .72, 1);
  /* Schlafmütze für Schlafwandler */
  const muetze = new THREE.Mesh(new THREE.ConeGeometry(.2, .5, 12), M(0x9fc0ff, { transparent: true, opacity: .55 })); muetze.position.set(0, 2, 0); muetze.rotation.z = .4; muetze.visible = false; g.add(muetze);
  szene.add(g);
  return { g, beine, arme, mats, muetze, phase: 0, x: 0, z: 0, r: 0, label: null, c: SP[u] ? SP[u].c : -1, h };
}
function figurFuer(u) {
  let f = figuren[u];
  if (f && (f.c !== (SP[u] && SP[u].c) || f.h !== ((SP[u] && SP[u].h) || 'scheitel'))) { szene.remove(f.g); if (f.label) f.label.remove(); f = null; delete figuren[u]; }
  if (!f) {
    f = figuren[u] = baueFigur(u);
    f.label = document.createElement('span'); $('#namen').append(f.label);
  }
  return f;
}
function figurenAufraeumen() { for (const u in figuren) if (!SP[u]) { szene.remove(figuren[u].g); figuren[u].label.remove(); delete figuren[u]; } }
function schuhFuer(id) {
  if (schuhMesh[id]) return schuhMesh[id];
  const s = ST.schuhe[id], [, hex] = farbe(s.u), g = new THREE.Group();
  const k = kugel(.22, M(hex), 0, .1, 0, g); k.scale.set(1.6, .5, .8); kugel(.15, M(0xfbeed0), .12, .15, 0, g).scale.set(1.2, .5, 1.1);
  g.position.set(s.x, 0, s.z); g.rotation.y = (s.x * 7) % 3; szene.add(g); schuhMesh[id] = g; return g;
}

/* =====================================================================
   Eingabe
   ===================================================================== */
const tasten = {}, stick = { x: 0, y: 0, id: null };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  tasten[e.key.toLowerCase()] = true;
  if (!$('#hud').hidden && !modal && !e.repeat) {
    const k = e.key.toLowerCase();
    if (k === 'e' || k === ' ') { e.preventDefault(); $('#b-nutzen').click(); }
    if (k === 'r') $('#b-melden').click();
    if (k === 'q') $('#b-fang').click();
    if (k === 'f') $('#b-sab').click();
    if (k === 'b') $('#b-schutz').click();
    if (k === 'm') $('#h-karte').click();
  }
  if (e.key === 'Escape' && modal) modalZu();
});
addEventListener('keyup', e => { tasten[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in tasten) tasten[k] = false; });
(function blickEingabe() {
  const el = $('#welt'), z = {};
  el.addEventListener('pointerdown', e => { z[e.pointerId] = [e.clientX, e.clientY]; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => { const a = z[e.pointerId]; if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; z[e.pointerId] = [e.clientX, e.clientY]; cam.yaw -= dx * .0075; cam.pitch = Math.max(.05, Math.min(.75, cam.pitch + dy * .005)); });
  const los = e => { delete z[e.pointerId]; }; el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
  el.addEventListener('wheel', e => { cam.dist = Math.max(2.4, Math.min(7, cam.dist + Math.sign(e.deltaY) * .4)); }, { passive: true });
})();
(function stickEingabe() {
  const el = $('#stick'), knopf = el.querySelector('i');
  const setz = (e) => { const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let dx = (e.clientX - cx) / (r.width / 2), dy = (e.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; } stick.x = dx; stick.y = dy; knopf.style.transform = `translate(${dx * 38}px,${dy * 38}px)`; };
  el.addEventListener('pointerdown', e => { stick.id = e.pointerId; el.setPointerCapture(e.pointerId); setz(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === stick.id) setz(e); });
  const los = e => { if (e.pointerId !== stick.id) return; stick.id = null; stick.x = stick.y = 0; knopf.style.transform = ''; };
  el.addEventListener('pointerup', los); el.addEventListener('pointercancel', los);
})();

/* =====================================================================
   Menü, Raum, Warteraum
   ===================================================================== */
$('#m-name').value = spar.name || '';
$('#m-code').value = (location.hash.match(/^#([A-Z0-9]{6})$/i) || [])[1] || '';
function meinName() { const n = $('#m-name').value.trim().replace(/\s+/g, ' ').slice(0, 12); return n; }
async function verbinden() { await Netz.start(); ICH = Netz.uid; }
function code6() { let c = ''; const z = crypto.getRandomValues(new Uint8Array(6)); for (let i = 0; i < 6; i++) c += CODE_Z[z[i] % CODE_Z.length]; return c; }
function knoepfeAus(an) { $('#m-neu').disabled = $('#m-rein').disabled = !an; }
$('#m-neu').addEventListener('click', async () => {
  const n = meinName(); if (!n) { fehler('Gib zuerst deinen Spitznamen ein.'); $('#m-name').focus(); return; }
  $('#m-fehler').hidden = true; knoepfeAus(false); spar.name = n; sichern();
  try {
    await verbinden();
    let c; for (let i = 0; i < 5; i++) { c = code6(); if (!(await Netz.get(c + '/host'))) break; }
    await Netz.set(c, { host: ICH, spieler: { [ICH]: ichDaten(-1) } });
    await Netz.set(c + '/spiel', { modus: 'wer', phase: 'lobby', einst: { feinde: 1, aufgaben: 5, berufe: true, zeigen: true } });
    Netz.wegBeiTrennung(c);
    HOST = true; betreten(c);
  } catch (e) { console.warn(e); fehler(fehlerText(e)); }
  knoepfeAus(true);
});
$('#m-rein').addEventListener('click', async () => {
  const n = meinName(), c = $('#m-code').value.trim().toUpperCase();
  if (!n) { fehler('Gib zuerst deinen Spitznamen ein.'); $('#m-name').focus(); return; }
  if (!/^[A-HJ-NP-Z2-9]{6}$/.test(c)) { fehler('Der Raum-Code hat 6 Zeichen, zum Beispiel ABC234.'); return; }
  $('#m-fehler').hidden = true; knoepfeAus(false); spar.name = n; sichern();
  try {
    await verbinden();
    const h = await Netz.get(c + '/host');
    if (!h) { fehler('Diesen Raum gibt es nicht (mehr). Frag nach dem Code.'); knoepfeAus(true); return; }
    const st = await Netz.get(c + '/spiel'), sp = (await Netz.get(c + '/spieler')) || {};
    if (!st || st.modus !== 'wer') { fehler('Das ist ein Raum für die Flucht aus Raum 67, nicht für dieses Spiel.'); knoepfeAus(true); return; }
    if (st && st.phase !== 'lobby' && !sp[ICH]) { fehler('In diesem Raum läuft gerade ein Spiel. Warte, bis es vorbei ist.'); knoepfeAus(true); return; }
    if (Object.keys(sp).length >= MAX && !sp[ICH]) { fehler('Der Raum ist voll (10 Spieler).'); knoepfeAus(true); return; }
    const frei = FARBEN.map((f, i) => i).filter(i => !Object.values(sp).some(s => farbNr(s) === i));
    await Netz.set(c + '/spieler/' + ICH, ichDaten(frei.includes(spar.c) ? spar.c : frei[0] ?? 0));
    HOST = h === ICH; betreten(c);
  } catch (e) { console.warn(e); fehler(fehlerText(e)); }
  knoepfeAus(true);
});
function ichDaten(c) { c = c < 0 ? (spar.c >= 0 ? spar.c : 0) : c; return { n: spar.name || 'Gast', f: { haar: haarAlt, py: 'c' + c, haut: 0 }, b: 'wiss', x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: 0 }; }
function farbNr(s) { const m = s && s.f && /^c(\d+)$/.exec(s.f.py || ''); return m ? +m[1] : 0; }

function betreten(c) {
  CODE = c; history.replaceState(null, '', location.pathname + location.search + '#' + c);
  Netz.wegBeiTrennung(c + '/spieler/' + ICH);
  aus.push(Netz.on(c + '/host', h => { if (CODE && !h) { verlassen(); fehler('Der Gastgeber hat den Raum geschlossen.'); } }));
  aus.push(Netz.kinder(c + '/spieler', (k, v) => {
    if (!v) { delete SP[k]; delete POS[k]; if (k === ICH && CODE && ST && ST.phase === 'lobby') { verlassen(); fehler('Du bist nicht mehr im Raum.'); return; } aufSpieler(); return; }
    const neu = { n: String(v.n || 'Gast').slice(0, 12), c: farbNr(v), h: (v.f && v.f.haar) || 'scheitel' }, alt = SP[k];
    SP[k] = neu;
    if (k !== ICH && typeof v.x === 'number') { const o = POS[k] || (POS[k] = { x: v.x, z: v.z, ax: v.x, az: v.z, tx: v.x, tz: v.z }); o.ax = o.x; o.az = o.z; o.tx = v.x; o.tz = v.z; o.r = v.r || 0; o.t = performance.now(); o.geht = Math.hypot(o.tx - o.ax, o.tz - o.az) > .02; }
    if (!alt || alt.n !== neu.n || alt.c !== neu.c || alt.h !== neu.h) aufSpieler();
  }));
  aus.push(Netz.on(c + '/spiel', v => { if (!v) return; ST = v; CHAT = v.chat || {}; const g = (v.geheim || {})[ICH], ro = g ? entst(g, ICH) : null; const neuR = JSON.stringify(ro) !== JSON.stringify(ROLLE); ROLLE = ro; aufStand(); if (neuR) aufRolle(); }));
  if (HOST) { aus.push(Netz.on(c + '/aktion', v => { AKT = v || {}; hostAktionen(); })); hostLauf(); }
  baueWelt(); lobbyZeigen();
}
function verlassen() {
  aus.forEach(f => { try { f(); } catch (e) { /* egal */ } }); aus = [];
  if (CODE) { if (HOST) Netz.remove(CODE).catch(() => {}); else Netz.remove(CODE + '/spieler/' + ICH).catch(() => {}); }
  CODE = null; HOST = false; SP = {}; POS = {}; ST = null; ROLLE = null; CHAT = {}; phaseAlt = null; modalZu();
  if (hostTimer) { clearInterval(hostTimer); hostTimer = null; }
  for (const u in figuren) { szene.remove(figuren[u].g); figuren[u].label.remove(); } figuren = {};
  for (const id in schuhMesh) szene.remove(schuhMesh[id]); schuhMesh = {};
  zu('#o-rolle', '#o-treffen', '#o-ergebnis', '#o-ende', '#o-karte', '#o-sab');
  history.replaceState(null, '', location.pathname + location.search);
  zeige('#menu'); $('#dunkel').style.background = '';
}
addEventListener('pagehide', () => { if (CODE && !TEST) { if (HOST) Netz.remove(CODE); else Netz.remove(CODE + '/spieler/' + ICH); } });

function lobbyZeigen() {
  zeige('#lobby'); $('#l-code').textContent = CODE; lobbyMalen();
}
function lobbyMalen() {
  if (!CODE || !ST || ST.phase !== 'lobby') return;
  const ids = Object.keys(SP), meins = SP[ICH] ? SP[ICH].c : -1;
  $('#l-anz').textContent = ids.length;
  $('#l-farben').innerHTML = FARBEN.map(([n, h], i) => { const besetzt = ids.some(u => u !== ICH && SP[u].c === i); return `<button type="button" data-c="${i}" style="background:${h}" aria-label="${n}${besetzt ? ' (vergeben)' : ''}" aria-pressed="${i === meins}" ${besetzt ? 'disabled' : ''}></button>`; }).join('');
  $('#l-liste').innerHTML = ids.map(u => `<li><span class="punkt" style="background:${farbe(u)[1]}"></span><span>${esc(name(u))}${u === ICH ? ' (du)' : ''}</span>${u === HOSTUID() ? '<small class="klein"> Gastgeber</small>' : ''}</li>`).join('');
  const e = ST.einst || {};
  if (HOST) {
    $('#l-einst').innerHTML = `<h3>Einstellungen</h3><div class="einst">
      <label class="feld">Feindliche<select id="s-feinde"><option value="1">1</option><option value="2" ${e.feinde === 2 ? 'selected' : ''}>2 (ab 7 Spielern)</option></select></label>
      <label class="feld">Aufgaben pro Gast<select id="s-auf">${[3, 4, 5, 6].map(n => `<option ${n === e.aufgaben ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label class="feld">Berufe<select id="s-ber"><option value="1">an</option><option value="0" ${e.berufe ? '' : 'selected'}>aus</option></select></label>
      <label class="feld">Rolle beim Auschecken zeigen<select id="s-zeig"><option value="1">ja</option><option value="0" ${e.zeigen ? '' : 'selected'}>nein</option></select></label></div>`;
    $('#l-einst').onchange = () => Netz.update(CODE + '/spiel/einst', { feinde: +$('#s-feinde').value, aufgaben: +$('#s-auf').value, berufe: $('#s-ber').value === '1', zeigen: $('#s-zeig').value === '1' });
  } else {
    $('#l-einst').innerHTML = `<p class="klein">Einstellungen: ${e.feinde || 1} Feindliche, ${e.aufgaben || 5} Aufgaben, Berufe ${e.berufe ? 'an' : 'aus'}.</p>`;
  }
  $('#l-start').hidden = !HOST; $('#l-start').disabled = ids.length < MIN;
  $('#l-info').textContent = ids.length < MIN ? `Ihr seid ${ids.length}. Ab ${MIN} Spielern kann der Gastgeber starten.` : HOST ? 'Alle da? Dann los!' : 'Warte, bis der Gastgeber startet.';
}
let hostUidCache = null;
function HOSTUID() { return HOST ? ICH : hostUidCache; }
$('#l-farben').addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b || b.disabled) return; spar.c = +b.dataset.c; sichern(); Netz.update(CODE + '/spieler/' + ICH + '/f', { py: 'c' + spar.c }); });
$('#l-weg').addEventListener('click', () => verlassen());
$('#l-teilen').addEventListener('click', () => {
  const t = `Spiel mit mir „Wer ist Herr Feindlich?“ im Hotel Freundlich: ${location.origin}${location.pathname}#${CODE} (Raum-Code ${CODE})`;
  (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Einladung kopiert. Schick sie deinen Freunden.'), () => toast('Raum-Code: ' + CODE));
});
$('#l-start').addEventListener('click', () => hostStart());

/* =====================================================================
   Auf Änderungen reagieren
   ===================================================================== */
function aufSpieler() {
  if (!HOST && CODE) Netz.get(CODE + '/host').then(h => { hostUidCache = h; lobbyMalen(); });
  lobbyMalen(); if (szene) figurenAufraeumen();
  if (ST && ST.phase === 'treffen') treffenMalen();
}
function aufRolle() {
  if (ROLLE && ROLLE.info && ROLLE.info.z !== infoAlt) { infoAlt = ROLLE.info.z; toast(ROLLE.info.t); }
  if (ST && ST.phase === 'spiel') { rolleZeigen(); listeMalen(); }
}
function aufStand() {
  const p = ST.phase;
  if (p !== phaseAlt) {
    const alt = phaseAlt; phaseAlt = p;
    modalZu(); zu('#o-treffen', '#o-ergebnis', '#o-ende', '#o-sab', '#o-karte');
    if (p === 'lobby') { zu('#o-rolle'); lobbyZeigen(); for (const id in schuhMesh) szene.remove(schuhMesh[id]); schuhMesh = {}; schlafAlt = false; }
    if (p === 'spiel') {
      zeige('#hud'); zuSpawn();
      if (alt === 'lobby' || alt === null) { rolleGezeigt = 0; lokalFang = jetzt() - FANG_CD; lokalSab = jetzt() - SAB_CD; stromAlt = 0; for (const k in lokalSchein) delete lokalSchein[k]; }
      rolleZeigen();
    }
    if (p === 'treffen') { zeige('#hud'); zuSpawn(); T.klingel(); $('#o-treffen').hidden = false; }
    if (p === 'ergebnis') { zeige('#hud'); $('#o-ergebnis').hidden = false; }
    if (p === 'ende') { zeige('#hud'); $('#o-ende').hidden = false; }
  }
  if (p === 'lobby') lobbyMalen();
  if (p === 'spiel') {
    const s = ST.strom || 0;
    if (s && !stromAlt) { T.alarm(); if (!binFeind()) toast('Stromausfall! Repariert ihn am Sicherungskasten im Heizraum.', true); }
    if (!s && stromAlt) toast('Der Strom ist wieder da.');
    stromAlt = s;
    if (ST.tueren && Object.values(ST.tueren).some(t => t > jetzt()) && !binFeind() && !aufStand.tuerT) { aufStand.tuerT = 1; toast('Ein paar Türen klemmen!', true); setTimeout(() => { aufStand.tuerT = 0; }, 13000); }
    listeMalen();
  }
  const schlaf = schlaeft(ICH);
  if (schlaf && !schlafAlt && p !== 'lobby') { T.gaehn(); toast((ST.raus || {})[ICH] ? 'Du bist ausgecheckt. Als Schlafwandler kannst du weiter Aufgaben machen.' : 'Du wurdest eingeschläfert! Als Schlafwandler kannst du weiter Aufgaben machen.', true); }
  schlafAlt = schlaf;
  if (p === 'treffen') treffenMalen();
  if (p === 'ergebnis') ergebnisMalen();
  if (p === 'ende') endeMalen();
}
function zuSpawn() {
  cam.yaw = Math.PI;
  const ids = Object.keys(SP).sort(), i = Math.max(0, ids.indexOf(ICH)), n = Math.max(ids.length, 1), a = i / n * Math.PI * 2;
  me.x = Math.cos(a) * 3.2; me.z = .2 + Math.sin(a) * 1.3; me.r = Math.PI; posSenden(true);
}
function rolleZeigen() {
  if (!ROLLE || rolleGezeigt || !ST || ST.phase !== 'spiel') return;
  rolleGezeigt = 1;
  const o = $('#o-rolle'); o.className = 'voll' + (ROLLE.r === 'feind' ? ' feind' : '');
  if (ROLLE.r === 'feind') {
    const mit = (ROLLE.mit || []).filter(u => u !== ICH).map(name);
    $('#r-klein').textContent = 'Psst, nur du siehst das';
    $('#r-gross').textContent = 'Du bist feindlich!';
    $('#r-text').textContent = 'Schläfere Gäste ein, ohne erwischt zu werden. Sabotage hilft dir. Tu so, als würdest du Aufgaben machen.' + (mit.length ? ' Dein Partner: ' + mit.join(', ') + '.' : '');
  } else {
    $('#r-klein').textContent = ROLLE.b ? 'Dein Beruf: ' + BERUFE[ROLLE.b][0] : 'Du bist';
    $('#r-gross').textContent = 'Ein Gast';
    $('#r-text').textContent = 'Erledige deine Aufgaben und finde heraus, wer für Herrn Feindlich arbeitet.' + (ROLLE.b ? ' ' + BERUFE[ROLLE.b][1] : '');
  }
  o.hidden = false; setTimeout(() => { o.hidden = true; }, 4500);
}
function erledigtVon(u) { return Object.keys(((ST && ST.erledigt) || {})[u] || {}); }
function listeMalen() {
  if (!ST) return;
  /* Fortschritt aller Gäste: Host schreibt fertig/gesamt */
  const ges = ST.gesamt || 1, fer = ST.fertig || 0, pr = Math.min(100, Math.round(fer / ges * 100));
  $('#h-balken i').style.width = pr + '%'; $('#h-balken').setAttribute('aria-valuenow', pr);
  if (!ROLLE) { $('#h-liste').innerHTML = '<li class="info">Du schaust zu.</li>'; return; }
  const fertig = erledigtVon(ICH), extra = [];
  if (ROLLE.r === 'feind') extra.push('<li class="info">Feindlich: Nur so tun als ob!</li>');
  if (ST.strom && !binFeind()) extra.push('<li class="info">Strom reparieren (Heizraum)</li>');
  if (schlaeft(ICH)) extra.push('<li class="info">Du schlafwandelst.</li>');
  $('#h-liste').innerHTML = extra.join('') + (ROLLE.a || []).map(k => `<li class="${fertig.includes(k) ? 'fertig' : ''}">${esc(AUFGABEN[k].n)} <small>(${esc(R[AUFGABEN[k].r].n)})</small></li>`).join('');
}

/* =====================================================================
   Spiel-Schleife
   ===================================================================== */
let letzt = performance.now(), sendeZeit = 0;
function schleife(t) {
  requestAnimationFrame(schleife);
  const dt = Math.min(.05, (t - letzt) / 1000); letzt = t;
  if (!renderer || !CODE || !ST || ST.phase === 'lobby') return;
  const spielt = ST.phase === 'spiel';
  /* Laufen */
  let ix = 0, iz = 0;
  if (spielt && !modal) {
    if (tasten.a) ix -= 1; if (tasten.d) ix += 1;
    if (tasten.w || tasten.arrowup) iz -= 1; if (tasten.s || tasten.arrowdown) iz += 1;
    if (tasten.arrowleft) cam.yaw += dt * 2.4; if (tasten.arrowright) cam.yaw -= dt * 2.4;
    ix += stick.x; iz += stick.y;
  }
  { const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), vor = -iz, rechts = ix; const wx = fx * vor - fz * rechts, wz = fz * vor + fx * rechts; ix = wx; iz = wz; }
  const l = Math.hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
  const geist = schlaeft(ICH) || !ROLLE, tempo = geist ? 5 : 4;
  me.geht = l > .1;
  if (me.geht) { me.r = Math.atan2(ix, iz); bewege(ix * tempo * dt, iz * tempo * dt, geist); }
  sendeZeit += dt; if (sendeZeit > .16) { sendeZeit = 0; posSenden(); }
  /* Kamera hinter der Figur, rückt vor, wenn eine Wand im Weg ist */
  { const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), hd = cam.dist * Math.cos(cam.pitch);
    let d = hd; const zx = me.x - fx * hd, zz = me.z - fz * hd, t = wandTreffer(me.x, me.z, zx, zz); if (t < 1) d = Math.max(.35, hd * t - .25);
    const k = d / hd, cy = 1.55 + cam.dist * Math.sin(cam.pitch) * Math.max(.45, k);
    kamera.position.set(me.x - fx * d, Math.min(2.45, cy), me.z - fz * d); nahDran = d < 1.7;
    kamera.lookAt(me.x + fx * 1.6, 1.25, me.z + fz * 1.6);
    lampe.position.copy(kamera.position); lampe.target.position.set(me.x + fx * 6, .6, me.z + fz * 6); }
  for (const t of TUEREN) tuerMesh[t[0]].visible = !!(ST.tueren && ST.tueren[t[0]] > jetzt());
  /* Sicht */
  const sicht = geist ? 99 : binFeind() ? 10 : ST.strom ? 4.2 : 9;
  { const dunkelZ = ST.strom && spielt; for (const l of lampen) { l.l.intensity = dunkelZ ? .15 : l.basis; l.glas.material.color.set(dunkelZ ? 0x3a2a20 : 0xffe6b0); } himmel.intensity = dunkelZ ? .08 : .55; lampe.intensity = dunkelZ && !geist ? 18 : 0;
    nebel.near = geist ? 30 : sicht * .55; nebel.far = geist ? 60 : sicht + 3; }
  const jetztMs = performance.now();
  for (const u in SP) {
    const f = figurFuer(u); let x, z, r, geht;
    if (u === ICH) { x = me.x; z = me.z; r = me.r; geht = me.geht; f.g.visible = true; }
    else { const p = POS[u]; if (!p) { f.g.visible = false; f.label.style.display = 'none'; continue; } const k = Math.min(1, (jetztMs - p.t) / 180); p.x = p.ax + (p.tx - p.ax) * k; p.z = p.az + (p.tz - p.az) * k; x = p.x; z = p.z; r = p.r; geht = p.geht && k < 1.5 && jetztMs - p.t < 400; }
    const schl = schlaeft(u);
    let sichtbar = u === ICH || ((geist || !schl) && Math.hypot(x - me.x, z - me.z) <= sicht && (geist || sichtFrei(me.x, me.z, x, z)));
    if (ST.phase !== 'spiel' && u !== ICH) sichtbar = !schl || geist;
    f.g.visible = sichtbar; f.g.position.set(x, schl ? .25 + Math.sin(jetztMs / 400 + x) * .08 : 0, z);
    f.g.rotation.y += (((r - f.g.rotation.y + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI) * Math.min(1, dt * 12);
    f.phase += geht ? dt * 10 : 0; const sw = geht ? Math.sin(f.phase) * .6 : 0;
    f.beine[0].rotation.x = sw; f.beine[1].rotation.x = -sw; f.arme[0].rotation.x = -sw * .8; f.arme[1].rotation.x = sw * .8;
    const op = schl ? .45 : (u === ICH && nahDran) ? .35 : 1; for (const m of f.mats) if (m.opacity !== op) { m.opacity = op; m.depthWrite = op === 1; }
    f.muetze.visible = schl;
    /* Namensschild */
    if (sichtbar) {
      const v = new THREE.Vector3(x, 2.25, z).project(kamera);
      if (v.z > 1 || u === ICH) { f.label.style.display = 'none'; continue; }
      f.label.style.display = ''; f.label.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; f.label.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
      const partner = binFeind() && ROLLE.mit && ROLLE.mit.includes(u) && u !== ICH;
      const txt = name(u) + (schl ? ' z z z' : ''); if (f.label.textContent !== txt) f.label.textContent = txt;
      f.label.className = partner ? 'feind' : schl ? 'zzz' : '';
    } else f.label.style.display = 'none';
  }
  /* Hausschuhe */
  const schuhe = ST.schuhe || {};
  for (const id in schuhMesh) if (!schuhe[id]) { szene.remove(schuhMesh[id]); delete schuhMesh[id]; }
  for (const id in schuhe) { const m = schuhFuer(id), s = schuhe[id]; m.visible = geist || (Math.hypot(s.x - me.x, s.z - me.z) <= sicht && sichtFrei(me.x, me.z, s.x, s.z)); }
  /* Ringe */
  const fertig = ROLLE ? erledigtVon(ICH) : [];
  for (const k in ringe) { const an = spielt && ROLLE && (ROLLE.a || []).includes(k) && !fertig.includes(k) && !(ROLLE.r === 'feind' && (lokalSchein[k])); ringe[k].visible = !!an; if (an) ringe[k].material.opacity = .55 + Math.sin(jetztMs / 300) * .35; }
  sicherungRing.visible = spielt && !!ST.strom && !binFeind();
  if (klingelGlocke) klingelGlocke.rotation.y += dt;
  renderer.render(szene, kamera);
  /* Rand: Schlafwandler sehen bläulich */
  const rand = geist && spielt ? 'radial-gradient(circle at 50% 50%, transparent 45%, #1a2a5a77 100%)' : 'radial-gradient(circle at 50% 50%, transparent 55%, #00000088 100%)';
  if ($('#dunkel').style.background !== rand) $('#dunkel').style.background = rand;
  if (spielt) knoepfeMalen();
  const rm = raumBei(me.x, me.z); const rn = rm ? rm.n : ''; if ($('#h-raum').textContent !== rn) $('#h-raum').textContent = rn;
}
requestAnimationFrame(schleife);
function bewege(dx, dz, geist) {
  const rad = .33, liste = hindernisse(geist);
  for (const [ax, az] of [[dx, 0], [0, dz]]) {
    let nx = me.x + ax, nz = me.z + az;
    for (const b of liste) {
      const cx = Math.max(b.x0, Math.min(nx, b.x1)), cz = Math.max(b.z0, Math.min(nz, b.z1)), ddx = nx - cx, ddz = nz - cz, d = Math.hypot(ddx, ddz);
      if (d < rad) { if (d > 1e-6) { nx = cx + ddx / d * rad; nz = cz + ddz / d * rad; } else { nx = me.x; nz = me.z; } }
    }
    me.x = Math.max(XS[0] + .4, Math.min(XS[3] - .4, nx)); me.z = Math.max(ZS[0] + .4, Math.min(ZS[3] - .4, nz));
  }
}
function posSenden(sofort) {
  if (!CODE) return;
  const s = `${me.x.toFixed(2)},${me.z.toFixed(2)},${me.r.toFixed(1)}`;
  if (s === me.gesendet && !sofort) return;
  me.gesendet = s; Netz.update(CODE + '/spieler/' + ICH, { x: +me.x.toFixed(2), z: +me.z.toFixed(2), r: +me.r.toFixed(1) }).catch(() => {});
}

/* =====================================================================
   Knöpfe im Spiel
   ===================================================================== */
const lokalSchein = {};
let nahAufgabe = null, nahZiel = null, nahSchuh = null;
function naechsterAndere(maxD, filter) {
  let best = null, bd = maxD;
  for (const u in SP) { if (u === ICH || !filter(u)) continue; const p = posVon(u); if (!p) continue; const d = abstand(me, p); if (d <= bd && sichtFrei(me.x, me.z, p.x, p.z)) { bd = d; best = u; } }
  return best;
}
function knoepfeMalen() {
  if (!ROLLE) { ['#b-nutzen', '#b-melden', '#b-fang', '#b-sab', '#b-schutz', '#b-tech'].forEach(s => { $(s).hidden = s !== '#b-nutzen'; }); $('#b-nutzen').disabled = true; return; }
  const lebe = ichLebe(), fertig = erledigtVon(ICH), z = jetzt();
  nahAufgabe = null; nahZiel = null;
  for (const k of ROLLE.a || []) { if (fertig.includes(k) || (binFeind() && lokalSchein[k])) continue; const a = AUFGABEN[k]; if (Math.hypot(a.x - me.x, a.z - me.z) < 1.5) { nahAufgabe = k; break; } }
  if (!nahAufgabe && lebe) {
    if (ST.strom && !binFeind() && Math.hypot(SICHERUNG.x + .8 - me.x, SICHERUNG.z - me.z) < 1.6) nahZiel = 'fix';
    else if (Math.hypot(KLINGEL.x - me.x, KLINGEL.z - me.z) < 1.8) nahZiel = 'klingel';
  }
  const b = $('#b-nutzen');
  const txt = nahAufgabe ? AUFGABEN[nahAufgabe].n : nahZiel === 'fix' ? 'Strom reparieren' : nahZiel === 'klingel' ? ((ST.klingel || {})[ICH] ? 'Klingel benutzt' : 'Klingeln!') : 'Benutzen';
  if (b.textContent !== txt) b.textContent = txt;
  b.disabled = !(nahAufgabe || nahZiel === 'fix' || (nahZiel === 'klingel' && !(ST.klingel || {})[ICH]));
  /* Melden */
  nahSchuh = null;
  if (lebe) for (const id in ST.schuhe || {}) { const s = ST.schuhe[id]; if (Math.hypot(s.x - me.x, s.z - me.z) < 2.8 && sichtFrei(me.x, me.z, s.x, s.z)) { nahSchuh = id; break; } }
  $('#b-melden').hidden = !nahSchuh;
  /* Feindlich */
  const feind = binFeind() && lebe;
  $('#b-fang').hidden = !feind; $('#b-sab').hidden = !feind;
  if (feind) {
    const ab = Math.max((ST.fangAb || 0), lokalFang + FANG_CD), rest = Math.ceil((ab - z) / 1000);
    const ziel = naechsterAndere(FANG_W, u => lebt(u) && !(ROLLE.mit || []).includes(u));
    const ft = rest > 0 ? `Einschläfern ${rest}` : 'Einschläfern'; if ($('#b-fang').textContent !== ft) $('#b-fang').textContent = ft;
    $('#b-fang').disabled = rest > 0 || !ziel; $('#b-fang').dataset.z = ziel || '';
    const sr = Math.ceil((Math.max(lokalSab + SAB_CD, ST.fangAb || 0) - z) / 1000), st = sr > 0 ? `Sabotage ${sr}` : 'Sabotage';
    if ($('#b-sab').textContent !== st) $('#b-sab').textContent = st; $('#b-sab').disabled = sr > 0 || !!ST.strom;
  }
  /* Berufe */
  const body = ROLLE.b === 'body' && lebe && !(ST.schutzBenutzt || {})[ICH];
  const bz = body ? naechsterAndere(2.5, u => lebt(u)) : null;
  $('#b-schutz').hidden = !bz; $('#b-schutz').dataset.z = bz || '';
  $('#b-tech').hidden = !(ROLLE.b === 'tech' && lebe && ST.strom && !(ST.techBenutzt || {})[ICH]);
}
function schick(a) { if (!CODE) return; Netz.push(CODE + '/aktion', Object.assign({ n: 0, u: ICH }, a)).catch(e => toast(fehlerText(e), true)); }
$('#b-nutzen').addEventListener('click', () => {
  if ($('#b-nutzen').disabled || modal) return;
  if (nahAufgabe) return aufgabeOeffnen(nahAufgabe);
  if (nahZiel === 'fix') return aufgabeOeffnen('sicherung');
  if (nahZiel === 'klingel') { schick({ t: 'klingel' }); }
});
$('#b-melden').addEventListener('click', () => { if (nahSchuh) schick({ t: 'melden', s: nahSchuh }); });
$('#b-fang').addEventListener('click', () => { const z = $('#b-fang').dataset.z; if (!z || $('#b-fang').disabled) return; lokalFang = jetzt(); schick({ t: 'fang', z }); });
$('#b-sab').addEventListener('click', () => { if ($('#b-sab').disabled) return; $('#o-sab').hidden = !$('#o-sab').hidden; });
$('#o-sab').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#o-sab').hidden = true; if (b.dataset.s) { lokalSab = jetzt(); schick({ t: 'sab', s: b.dataset.s }); } });
$('#b-schutz').addEventListener('click', () => { const z = $('#b-schutz').dataset.z; if (z) { schick({ t: 'schutz', z }); toast(name(z) + ' ist bis zum nächsten Treffen beschützt.'); } });
$('#b-tech').addEventListener('click', () => { schick({ t: 'fix', fern: 1 }); });
$('#h-karte').addEventListener('click', () => { if (modal) return; kartePlan(); $('#o-karte').hidden = false; modal = 'karte'; });
$('#k-zu').addEventListener('click', () => modalZu());
function kartePlan() {
  const cv = $('#k-bild'), c = cv.getContext('2d'), s = cv.width / (XS[3] - XS[0] + 2), ox = -XS[0] + 1, oz = -ZS[0] + 1, P = (x, z) => [(x + ox) * s, (z + oz) * s];
  cv.height = Math.round((ZS[3] - ZS[0] + 2) * s); c.fillStyle = '#1a070e'; c.fillRect(0, 0, cv.width, cv.height);
  for (const r of RAEUME) { const [x, z] = P(r.x0, r.z0); c.fillStyle = r.boden[0]; c.globalAlpha = .55; c.fillRect(x, z, (r.x1 - r.x0) * s, (r.z1 - r.z0) * s); c.globalAlpha = 1; c.fillStyle = '#fbeed0'; c.font = '700 15px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(r.n, ...P(r.cx, r.cz)); }
  c.fillStyle = '#b9a26a'; for (const w of WAENDE) { const [x, z] = P(w.x0, w.z0); c.fillRect(x, z, Math.max(2, (w.x1 - w.x0) * s), Math.max(2, (w.z1 - w.z0) * s)); }
  const fertig = erledigtVon(ICH);
  for (const k of (ROLLE && ROLLE.a) || []) { if (fertig.includes(k)) continue; const a = AUFGABEN[k], [x, z] = P(a.x, a.z); c.fillStyle = '#f6d27a'; c.beginPath(); c.arc(x, z, 7, 0, 7); c.fill(); }
  if (ST.strom && !binFeind()) { const [x, z] = P(SICHERUNG.x, SICHERUNG.z); c.fillStyle = '#ff6a5a'; c.beginPath(); c.arc(x, z, 8, 0, 7); c.fill(); }
  const [mx, mz] = P(me.x, me.z); c.fillStyle = '#fff'; c.strokeStyle = '#000'; c.lineWidth = 3; c.beginPath(); c.arc(mx, mz, 8, 0, 7); c.fill(); c.stroke();
}
function modalZu() { if (modal && modal.stopp) modal.stopp(); modal = null; zu('#o-aufgabe', '#o-karte'); }
$('#a-zu').addEventListener('click', () => modalZu());

/* =====================================================================
   Aufgaben (eigene Mini-Spiele)
   ===================================================================== */
function aufgabeOeffnen(k) {
  const feld = $('#a-feld'); feld.innerHTML = '';
  const timer = []; const stopp = () => timer.forEach(t => { clearInterval(t); clearTimeout(t); });
  modal = { k, stopp };
  const fertig = () => {
    stopp(); T.ok();
    if (k === 'sicherung') { schick({ t: 'fix' }); }
    else if (binFeind()) { lokalSchein[k] = 1; toast('Gut geschauspielert. Niemand merkt etwas.'); listeMalen(); }
    else { schick({ t: 'erledigt', k }); toast('Geschafft: ' + AUFGABEN[k].n); }
    setTimeout(() => { if (modal && modal.k === k) modalZu(); }, 450);
  };
  const A = k === 'sicherung' ? { n: 'Sicherungen einschalten' } : AUFGABEN[k];
  $('#a-titel').textContent = A.n;
  MINI[k](feld, fertig, timer, t => { $('#a-text').textContent = t; });
  $('#o-aufgabe').hidden = false;
}
const MINI = {
  pfann(f, ok, tm, txt) {
    let n = 0, p = 0, rich = 1; txt('Wende den Pfannkuchen, wenn er goldbraun ist. 3 Stück!');
    f.innerHTML = '<div class="pfanne"><i></i></div><div class="skala"><b style="left:55%;width:20%"></b><i></i></div><p class="klein" id="pz">0 von 3</p><button class="knopf" type="button" style="max-width:300px">Wenden!</button>';
    const ku = f.querySelector('.pfanne i'), sk = f.querySelector('.skala i');
    const farbeBei = q => `hsl(${42 - q * 22},${60 + q * 20}%,${86 - q * 58}%)`;
    tm.push(setInterval(() => { p += .012 * (1 + n * .25); if (p >= 1) { p = 0; T.falsch(); txt('Angebrannt! Der nächste, bitte.'); } ku.style.background = farbeBei(p); sk.style.width = p * 100 + '%'; }, 30));
    f.querySelector('button').onclick = () => { if (p >= .55 && p <= .75) { n++; rich *= -1; ku.style.transform = `rotateX(${rich > 0 ? 0 : 180}deg)`; T.ok(); p = 0; f.querySelector('#pz').textContent = n + ' von 3'; if (n >= 3) ok(); } else { T.falsch(); txt(p < .55 ? 'Noch zu hell!' : 'Zu dunkel!'); p = 0; } };
  },
  schwan(f, ok, tm, txt) {
    const P = ['←', '↑', '→', '↓'], folge = Array.from({ length: 5 }, () => Math.floor(Math.random() * 4)); let i = 0;
    txt('Falte die Serviette nach der Anleitung: Tippe die Pfeile in der richtigen Reihenfolge.');
    const malen = () => { f.querySelector('.anl').innerHTML = folge.map((x, j) => `<span class="schild" style="opacity:${j < i ? .35 : 1};${j === i ? 'outline:3px solid #a9dcc8' : ''}">${P[x]}</span>`).join(' '); };
    f.innerHTML = '<div class="tasten anl"></div><svg viewBox="0 0 100 60" width="160" aria-hidden="true"><path id="sw" d="M10 50 L90 50 L50 10 Z" fill="#fbeed0" stroke="#e0ac3f" stroke-width="3"/></svg><div class="tasten">' + P.map((p, j) => `<button type="button" data-p="${j}" aria-label="Pfeil ${p}">${p}</button>`).join('') + '</div>';
    malen();
    f.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => { if (+b.dataset.p === folge[i]) { i++; T.ok(); f.querySelector('#sw').setAttribute('d', i >= 5 ? 'M20 50 Q30 20 50 30 Q60 5 70 15 Q62 25 66 32 Q80 30 85 50 Z' : `M${10 + i * 6} 50 L${90 - i * 6} 50 L50 ${10 + i * 4} Z`); if (i >= 5) ok(); } else { i = 0; T.falsch(); txt('Verfaltet! Nochmal von vorn.'); } malen(); }; });
  },
  buch(f, ok, tm, txt) {
    const nr = mischen([1, 2, 3, 4, 5, 6]), fb = ['#d33a3a', '#3b6fd8', '#3c9a4f', '#8a4fd0', '#ee8a2c', '#2bb3b0']; let soll = 1;
    txt('Stell die Bücher in die richtige Reihenfolge: Tippe sie von 1 bis 6 an.');
    f.innerHTML = '<div class="buecher">' + nr.map((n, j) => `<button type="button" data-n="${n}" style="height:${100 + (n * 37 % 70)}px;background:${fb[j]}">${n}</button>`).join('') + '</div>';
    f.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { if (+b.dataset.n === soll) { b.classList.add('weg'); soll++; T.ok(); if (soll > 6) ok(); } else { T.falsch(); txt('Das ist Band ' + b.dataset.n + '. Gesucht wird Band ' + soll + '.'); } }; });
  },
  socke(f, ok, tm, txt) {
    const M2 = ['#d33a3a', '#3b6fd8', '#3c9a4f', '#8a4fd0'], karten = mischen([0, 0, 1, 1, 2, 2, 3, 3]); let offen = [], paare = 0, sperre = false;
    txt('Finde die 4 Socken-Paare.');
    const socke = i => `<svg viewBox="0 0 40 60"><path d="M12 4h16v30l8 12a8 8 0 0 1-8 10H14a8 8 0 0 1-6-6l4-10z" fill="${M2[i]}"/>${i % 2 ? '<path d="M12 14h16M12 22h16" stroke="#fff" stroke-width="4"/>' : '<circle cx="20" cy="18" r="4" fill="#fff"/><circle cx="20" cy="30" r="3" fill="#fff"/>'}</svg>`;
    f.innerHTML = '<div class="socken">' + karten.map((c, j) => `<button type="button" data-j="${j}" aria-label="Karte ${j + 1}">${socke(c)}</button>`).join('') + '</div>';
    f.querySelectorAll('[data-j]').forEach(b => { b.onclick = () => {
      if (sperre || b.classList.contains('auf') || b.classList.contains('ok')) return;
      b.classList.add('auf'); offen.push(b);
      if (offen.length === 2) { const [a, c] = offen; if (karten[a.dataset.j] === karten[c.dataset.j]) { a.className = c.className = 'ok'; offen = []; paare++; T.ok(); if (paare === 4) ok(); } else { sperre = true; T.falsch(); tm.push(setTimeout(() => { a.className = c.className = ''; offen = []; sperre = false; }, 700)); } }
    }; });
  },
  schluessel(f, ok, tm, txt) {
    let n = 0, ziel; const neu = () => { ziel = 61 + Math.floor(Math.random() * 12); f.querySelector('.schild').textContent = '🔑 ' + ziel; };
    txt('Häng die Schlüssel an den richtigen Haken. 3 Schlüssel!');
    f.innerHTML = '<div class="schild"></div><div class="haken tasten">' + Array.from({ length: 12 }, (_, i) => `<button type="button" data-h="${61 + i}">${61 + i}</button>`).join('') + '</div>';
    neu();
    f.querySelectorAll('[data-h]').forEach(b => { b.onclick = () => { if (+b.dataset.h === ziel) { n++; T.ok(); b.classList.add('ok'); if (n >= 3) ok(); else neu(); } else { T.falsch(); b.classList.add('falsch'); tm.push(setTimeout(() => b.classList.remove('falsch'), 400)); } }; });
  },
  druck(f, ok, tm, txt) {
    let p = 0, halt = false, n = 0; txt('Halt den Knopf gedrückt und lass im grünen Bereich los. 2-mal!');
    f.innerHTML = '<div class="skala" style="height:40px"><b style="left:62%;width:16%"></b><i></i></div><p class="klein" id="dz">0 von 2</p><button class="knopf" type="button" style="max-width:300px;min-height:80px">Ventil halten</button>';
    const sk = f.querySelector('.skala i'), b = f.querySelector('button');
    tm.push(setInterval(() => { if (halt) { p += .011; if (p > 1) { p = 0; halt = false; T.falsch(); txt('Pfff! Zu viel Druck. Nochmal.'); } } else p = Math.max(0, p - .02); sk.style.width = p * 100 + '%'; }, 20));
    b.onpointerdown = e => { e.preventDefault(); halt = true; };
    const los = () => { if (!halt) return; halt = false; if (p >= .62 && p <= .78) { n++; T.ok(); f.querySelector('#dz').textContent = n + ' von 2'; p = 0; if (n >= 2) ok(); } else if (p > .05) { T.falsch(); txt(p < .62 ? 'Noch zu wenig!' : 'Zu viel!'); } };
    b.onpointerup = los; b.onpointerleave = los; b.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); halt = true; } }; b.onkeyup = los;
  },
  kalender(f, ok, tm, txt) {
    const MO = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
    const zt = 1 + Math.floor(Math.random() * 28), zm = Math.floor(Math.random() * 12); let t = 1 + Math.floor(Math.random() * 28), m = Math.floor(Math.random() * 12);
    txt('Stell den Kalender auf das Datum vom Zettel.');
    f.innerHTML = `<p class="zettel">Heute ist der ${zt}. ${MO[zm]}</p><div class="kalender"><div><button class="gross-t" data-k="t+" type="button" aria-label="Tag plus">+</button><b id="kt"></b><button class="gross-t" data-k="t-" type="button" aria-label="Tag minus">−</button></div><div><button class="gross-t" data-k="m+" type="button" aria-label="Monat plus">+</button><b id="km"></b><button class="gross-t" data-k="m-" type="button" aria-label="Monat minus">−</button></div></div><button class="knopf" type="button" id="kok" style="max-width:300px">Fertig</button>`;
    const malen = () => { f.querySelector('#kt').textContent = t; f.querySelector('#km').textContent = MO[m]; };
    f.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const k = b.dataset.k; if (k === 't+') t = t % 28 + 1; if (k === 't-') t = (t + 26) % 28 + 1; if (k === 'm+') m = (m + 1) % 12; if (k === 'm-') m = (m + 11) % 12; malen(); }; });
    f.querySelector('#kok').onclick = () => { if (t === zt && m === zm) ok(); else { T.falsch(); txt('Das stimmt noch nicht. Schau auf den Zettel.'); } };
    malen();
  },
  enten(f, ok, tm, txt) {
    let anzahl;
    const runde = () => {
      anzahl = 5 + Math.floor(Math.random() * 5); txt('Zähl die Badeenten im Becken!');
      f.innerHTML = '<div class="flaeche pool"></div><div class="tasten" id="ew"></div>';
      const fl = f.querySelector('.flaeche');
      for (let i = 0; i < anzahl; i++) { const e = document.createElement('div'); e.className = 'ente'; e.innerHTML = '<svg viewBox="0 0 40 30"><ellipse cx="18" cy="20" rx="16" ry="9" fill="#ffd23a"/><circle cx="28" cy="10" r="7" fill="#ffd23a"/><path d="M34 10l6 2-6 2z" fill="#ee8a2c"/><circle cx="30" cy="8" r="1.6"/></svg>'; e.style.left = (Math.random() * 80 + 5) + '%'; e.style.top = (Math.random() * 75 + 5) + '%'; fl.append(e); }
      const schwimm = () => fl.querySelectorAll('.ente').forEach(e => { e.style.left = (Math.random() * 80 + 5) + '%'; e.style.top = (Math.random() * 75 + 5) + '%'; });
      tm.push(setTimeout(schwimm, 50)); tm.push(setInterval(schwimm, 4000));
      const wahl = mischen([...new Set([anzahl, anzahl - 1, anzahl + 1, anzahl + 2])]).slice(0, 4);
      if (!wahl.includes(anzahl)) wahl[0] = anzahl;
      f.querySelector('#ew').innerHTML = mischen(wahl).map(w => `<button type="button" data-w="${w}">${w}</button>`).join('');
      f.querySelectorAll('[data-w]').forEach(b => { b.onclick = () => { if (+b.dataset.w === anzahl) ok(); else { T.falsch(); runde(); txt('Falsch gezählt. Neue Enten!'); } }; });
    };
    runde();
  },
  kuh(f, ok, tm, txt) {
    let n = 0; txt('Kuh Lotte hat Hunger. Fang 5 Heuballen!');
    f.innerHTML = '<div class="flaeche" style="background:linear-gradient(#8fc4e8,#cfe8b0 60%,#8a6a3a 60%)"></div><p class="klein" id="kz">0 von 5</p>';
    const fl = f.querySelector('.flaeche');
    const neu = () => { fl.innerHTML = ''; const b = document.createElement('button'); b.type = 'button'; b.className = 'ballen'; b.setAttribute('aria-label', 'Heuballen'); b.style.left = (Math.random() * 78 + 4) + '%'; b.style.top = (Math.random() * 70 + 6) + '%'; b.onclick = () => { n++; T.ok(); f.querySelector('#kz').textContent = n + ' von 5' + (n >= 5 ? ' – Muh!' : ''); if (n >= 5) ok(); else neu(); }; fl.append(b); };
    neu(); tm.push(setInterval(() => { if (n < 5) neu(); }, 1300));
  },
  sicherung(f, ok, tm, txt) {
    const an = [false, false, false]; txt('Schalte alle drei Sicherungen wieder ein.');
    f.innerHTML = '<div class="schalter">' + an.map((_, i) => `<button type="button" data-i="${i}" aria-label="Sicherung ${i + 1}" aria-pressed="false"></button>`).join('') + '</div>';
    f.querySelectorAll('[data-i]').forEach(b => { b.onclick = () => { const i = +b.dataset.i; an[i] = !an[i]; b.classList.toggle('an', an[i]); b.setAttribute('aria-pressed', an[i]); T.ok(); if (an.every(Boolean)) ok(); }; });
  }
};

/* =====================================================================
   Treffen, Abstimmung, Schnell-Chat
   ===================================================================== */
const SAETZE = [
  ['Ich war {r}.', 'r'], ['Ich verdächtige {s}.', 's'], ['{s} ist sicher.', 's'], ['Ich habe {s} {r} gesehen.', 'sr'],
  ['Der Hausschuh lag {r}.', 'r'], ['Ich habe Aufgaben gemacht.', ''], ['Ich weiß nichts.', ''], ['Lasst uns überspringen.', ''],
  ['Ich war es nicht!', ''], ['Ich habe gesehen, wie {s} jemanden eingeschläfert hat!', 's']
];
let wahl = null, sagen = null;
function satzText(m) { const s = SAETZE[m.m]; if (!s) return ''; return s[0].replace('{s}', esc(name(m.a))).replace('{r}', esc((RAEUME[+m.b] || {}).in || '')); }
function treffenMalen() {
  if (!ST || !ST.treffen) return;
  const t = ST.treffen, ids = Object.keys(SP), stimmen = ST.stimmen || {}, lebe = ichLebe();
  $('#t-titel').textContent = t.grund === 'schuh' ? 'Hausschuh gefunden!' : 'Die Klingel läutet!';
  $('#t-text').textContent = t.grund === 'schuh' ? `${name(t.von)} hat den Hausschuh von ${name(t.schuhVon)} gefunden. Wer war das?` : `${name(t.von)} hat geklingelt und will reden.`;
  $('#t-spieler').innerHTML = ids.map(u => {
    const weg = schlaeft(u), hat = !!stimmen[u];
    return `<button type="button" data-u="${u}" class="${weg ? 'weg' : ''}" aria-pressed="${wahl === u}" ${weg || !lebe ? 'disabled' : ''}><span class="punkt" style="background:${farbe(u)[1]}"></span><span>${esc(name(u))}${u === ICH ? ' (du)' : ''}<small>${weg ? ((ST.raus || {})[u] ? 'ausgecheckt' : 'schläft') : hat ? 'hat abgestimmt' : ''}</small></span></button>`;
  }).join('');
  const k = [];
  if (lebe) {
    const mein = stimmen[ICH];
    k.push(mein ? `<p class="klein">Du hast ${mein === 'skip' ? 'übersprungen' : 'für ' + esc(name(mein)) + ' gestimmt'}.</p>` : `<button class="knopf" id="t-ok" type="button" ${wahl ? '' : 'disabled'}>Stimme für ${wahl ? esc(name(wahl)) : '…'}</button><button class="knopf leise" id="t-skip" type="button">Überspringen</button>`);
    if (ROLLE && ROLLE.b === 'wiss' && !(ST.linseBenutzt || {})[ICH]) k.push(`<button class="knopf leise" id="t-linse" type="button" ${wahl ? '' : 'disabled'}>Ehrliche Linse auf ${wahl ? esc(name(wahl)) : '…'}</button>`);
    if (ROLLE && ROLLE.b === 'meme' && !(ST.memeBenutzt || {})[ICH]) k.push('<button class="knopf leise" id="t-meme" type="button">+15 Sekunden</button>');
  } else k.push('<p class="klein">Du schläfst und kannst nicht mitreden oder abstimmen.</p>');
  $('#t-knoepfe').innerHTML = k.join('');
  if ($('#t-ok')) $('#t-ok').onclick = () => { if (jetzt() < t.abstimmAb) { toast('Erst reden! Abstimmen geht gleich.'); return; } if (wahl) schick({ t: 'stimme', z: wahl }); };
  if ($('#t-skip')) $('#t-skip').onclick = () => { if (jetzt() < t.abstimmAb) { toast('Erst reden! Abstimmen geht gleich.'); return; } schick({ t: 'stimme', z: 'skip' }); };
  if ($('#t-linse')) $('#t-linse').onclick = () => { if (wahl) schick({ t: 'linse', z: wahl }); };
  if ($('#t-meme')) $('#t-meme').onclick = () => schick({ t: 'meme' });
  sagenMalen(); treffenChat();
}
$('#t-spieler').addEventListener('click', e => { const b = e.target.closest('button[data-u]'); if (!b || b.disabled) return; if (sagen && sagen.braucht === 's') { sagen.a = b.dataset.u; sagenWeiter(); return; } wahl = wahl === b.dataset.u ? null : b.dataset.u; treffenMalen(); });
function treffenChat() {
  const l = Object.values(CHAT || {}).sort((a, b) => (a.z || 0) - (b.z || 0));
  const el = $('#t-chat'); el.innerHTML = l.length ? l.map(m => `<p><b style="color:${farbe(m.u)[1]}">${esc(name(m.u))}:</b> ${satzText(m)}</p>`).join('') : '<p class="klein">Noch hat niemand etwas gesagt.</p>';
  el.scrollTop = el.scrollHeight;
}
let chatZeit = 0;
function sagenMalen() {
  const el = $('#t-sagen');
  if (!ichLebe()) { el.innerHTML = ''; return; }
  if (!sagen) { el.innerHTML = SAETZE.map((s, i) => `<button class="chip" type="button" data-t="${i}">${esc(s[0].replace('{s}', '…').replace('{r}', '…'))}</button>`).join(''); return; }
  if (sagen.braucht === 'r') el.innerHTML = '<p class="klein">Welcher Raum?</p>' + RAEUME.map((r, i) => `<button class="chip" type="button" data-r="${i}">${esc(r.n)}</button>`).join('') + '<button class="chip" type="button" data-x="1">Abbrechen</button>';
  if (sagen.braucht === 's') el.innerHTML = '<p class="klein">Wen meinst du? Tippe oben auf einen Spieler.</p><button class="chip" type="button" data-x="1">Abbrechen</button>';
}
function sagenWeiter() {
  const s = SAETZE[sagen.t][1];
  if (s.includes('s') && sagen.a == null) { sagen.braucht = 's'; return sagenMalen(); }
  if (s.includes('r') && sagen.b == null) { sagen.braucht = 'r'; return sagenMalen(); }
  if (Date.now() - chatZeit < 2000) { toast('Nicht so schnell!'); return; }
  chatZeit = Date.now();
  const m = { t: 'sag', m: sagen.t }; if (sagen.a != null) m.a = sagen.a; if (sagen.b != null) m.b = sagen.b;
  schick(m);
  sagen = null; sagenMalen();
}
$('#t-sagen').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.x) { sagen = null; return sagenMalen(); }
  if (b.dataset.t != null) { sagen = { t: +b.dataset.t, a: null, b: null }; return sagenWeiter(); }
  if (b.dataset.r != null && sagen) { sagen.b = +b.dataset.r; sagenWeiter(); }
});
setInterval(() => {
  if (!ST) return;
  if (ST.phase === 'treffen' && ST.treffen) { const z = jetzt(), t = ST.treffen; $('#t-zeit').textContent = z < t.abstimmAb ? `Reden: ${Math.ceil((t.abstimmAb - z) / 1000)}` : `Abstimmen: ${Math.max(0, Math.ceil((t.ende - z) / 1000))}`; }
}, 250);
function ergebnisMalen() {
  const e = ST.ergebnis || {}, st = ST.stimmen || {}, zahl = {};
  for (const u in st) zahl[st[u]] = (zahl[st[u]] || 0) + 1;
  if (e.z) { $('#e-titel').textContent = name(e.z) + ' checkt aus!'; $('#e-text').textContent = e.war === true ? name(e.z) + ' war feindlich!' : e.war === false ? name(e.z) + ' war kein Feindlicher.' : 'Ob ' + name(e.z) + ' feindlich war, bleibt geheim.'; }
  else { $('#e-titel').textContent = 'Niemand checkt aus.'; $('#e-text').textContent = 'Unentschieden oder übersprungen.'; }
  $('#e-stimmen').innerHTML = Object.entries(zahl).sort((a, b) => b[1] - a[1]).map(([u, n]) => `<li><span class="punkt" style="background:${u === 'skip' ? '#888' : farbe(u)[1]}"></span>${u === 'skip' ? 'Übersprungen' : esc(name(u))}: ${n} ${n === 1 ? 'Stimme' : 'Stimmen'}</li>`).join('') || '<li>Niemand hat abgestimmt.</li>';
  wahl = null; sagen = null;
}
function endeMalen() {
  const s = ST.sieg, a = ST.aufdeckung || {};
  $('#x-titel').textContent = s === 'feinde' ? 'Die Feindlichen gewinnen!' : 'Die Gäste gewinnen!';
  $('#x-text').textContent = s === 'feinde' ? 'Herr Feindlich ist zufrieden. Zu viele Gäste sind eingeschlafen.' : s === 'aufgaben' ? 'Alle Aufgaben sind erledigt. Das Hotel ist gerettet!' : 'Alle Feindlichen wurden erwischt!';
  $('#x-liste').innerHTML = Object.keys(a).map(u => `<li><span class="punkt" style="background:${farbe(u)[1]}"></span>${esc(name(u))}${u === ICH ? ' (du)' : ''}: <b>${a[u] === 'feind' ? 'feindlich' : 'Gast'}</b></li>`).join('');
  $('#x-knoepfe').innerHTML = (HOST ? '<button class="knopf" id="x-neu" type="button">Nochmal spielen</button>' : '<p class="klein">Der Gastgeber kann eine neue Runde starten.</p>') + '<button class="knopf leise" id="x-weg" type="button">Raum verlassen</button>';
  if ($('#x-neu')) $('#x-neu').onclick = () => hostNochmal();
  $('#x-weg').onclick = () => verlassen();
}

/* =====================================================================
   Gastgeber: rechnet das ganze Spiel
   ===================================================================== */
let H = null, hostTimer = null;
function hostLeer() { return { rollen: {}, fang: {}, sag: {}, sab: 0, gesehen: new Set(), siegWartet: null }; }
function hostStart() {
  const ids = mischen(Object.keys(SP)).slice(0, MAX); if (ids.length < MIN) return;
  const e = ST.einst || {}, nf = Math.max(1, Math.min(e.feinde === 2 && ids.length >= 7 ? 2 : 1, Math.floor((ids.length - 1) / 2) || 1));
  H = hostLeer();
  const feinde = ids.slice(0, nf), gaeste = ids.slice(nf), ber = e.berufe ? mischen(Object.keys(BERUFE)) : [];
  /* doppelte Farben auflösen */
  const benutzt = new Set(), upd = {};
  for (const u of Object.keys(SP)) { let c = SP[u].c; if (benutzt.has(c)) { c = FARBEN.findIndex((f, i) => !benutzt.has(i) && !Object.values(SP).some(s => s.c === i)); if (c < 0) c = 0; upd['spieler/' + u + '/f/py'] = 'c' + c; } benutzt.add(c); }
  const rollen = {};
  for (const u of ids) {
    const feind = feinde.includes(u), r = { r: feind ? 'feind' : 'gast', a: mischen(Object.keys(AUFGABEN)).slice(0, e.aufgaben || 5) };
    if (feind) r.mit = feinde; else if (ber.length) r.b = ber.shift();
    H.rollen[u] = r; rollen[u] = r;
  }
  const z = jetzt();
  const geheim = {}; for (const u in rollen) geheim[u] = verst(rollen[u], u);
  const stand = { modus: 'wer', phase: 'spiel', runde: 1, einst: e, fangAb: z + 15000, gesamt: gaeste.length * (e.aufgaben || 5), fertig: 0, geheim };
  Netz.remove(CODE + '/aktion');
  Netz.update(CODE, Object.assign(upd, { spiel: stand }));
}
function hostNochmal() {
  H = null;
  Netz.update(CODE, { aktion: null, spiel: { modus: 'wer', phase: 'lobby', einst: ST.einst } });
}
function hostDa() { return HOST && H && ST && ST.phase !== 'lobby'; }
function hostLebt(u) { return SP[u] && H.rollen[u] && !schlaeft(u); }
function hostAktionen() {
  if (!HOST) return;
  const weg = {};
  for (const k in AKT) { weg[k] = null; if (H && !H.gesehen.has(k)) { H.gesehen.add(k); try { hostAktion(AKT[k]); } catch (e) { console.warn(e); } } }
  if (Object.keys(weg).length) Netz.update(CODE + '/aktion', weg);
}
function info(u, t) { if (!H.rollen[u]) return; H.rollen[u].info = { t, z: jetzt() }; Netz.set(CODE + '/spiel/geheim/' + u, verst(H.rollen[u], u)); }
function hostAktion(a) {
  if (!hostDa()) return;
  const u = a.u, Rl = H.rollen[u], z = jetzt(), p = ST.phase, S = ST;
  if (!Rl || !SP[u]) return;
  const up = {}, setz = (k, v) => { up['spiel/' + k] = v; };
  const pu = posVon(u);
  switch (a.t) {
    case 'fang': {
      const t = a.z, pt = posVon(t);
      if (p !== 'spiel' || Rl.r !== 'feind' || !hostLebt(u) || !hostLebt(t) || H.rollen[t].r === 'feind') return;
      if (z < (S.fangAb || 0) - 500 || z - (H.fang[u] || 0) < FANG_CD - 1500 || !pu || !pt || abstand(pu, pt) > FANG_W + .8) return;
      H.fang[u] = z;
      if ((S.schutz || {})[t]) { setz('schutz/' + t, null); info(u, 'Das hat nicht geklappt. Jemand hat diesen Gast beschützt!'); break; }
      setz('schlaf/' + t, 1); setz('schuhe/s' + z.toString(36), { x: +pt.x.toFixed(2), z: +pt.z.toFixed(2), u: t });
      break;
    }
    case 'melden': {
      const s = (S.schuhe || {})[a.s];
      if (p !== 'spiel' || !hostLebt(u) || !s || !pu || Math.hypot(s.x - pu.x, s.z - pu.z) > 3.4) return;
      return treffenStart(u, 'schuh', s.u);
    }
    case 'klingel':
      if (p !== 'spiel' || !hostLebt(u) || (S.klingel || {})[u] || !pu || Math.hypot(KLINGEL.x - pu.x, KLINGEL.z - pu.z) > 2.6) return;
      return treffenStart(u, 'klingel', null, { ['spiel/klingel/' + u]: 1 });
    case 'erledigt':
      if ((p !== 'spiel') || Rl.r !== 'gast' || !Rl.a.includes(a.k) || ((S.erledigt || {})[u] || {})[a.k]) return;
      setz('erledigt/' + u + '/' + a.k, 1); setz('fertig', (S.fertig || 0) + 1);
      break;
    case 'sab':
      if (p !== 'spiel' || Rl.r !== 'feind' || !hostLebt(u) || z - H.sab < SAB_CD - 1500 || z < (S.fangAb || 0) - 500) return;
      if (a.s === 'strom' && !S.strom) setz('strom', 1);
      else if (a.s === 'tueren') { const tu = {}; mischen(TUEREN).slice(0, 3).forEach(t => { tu[t[0]] = z + 12000; }); setz('tueren', tu); }
      else return;
      H.sab = z; break;
    case 'fix':
      if (p !== 'spiel' || !S.strom || !hostLebt(u)) return;
      if (a.fern) { if (Rl.b !== 'tech' || (S.techBenutzt || {})[u]) return; setz('techBenutzt/' + u, 1); }
      else if (!pu || Math.hypot(SICHERUNG.x + .8 - pu.x, SICHERUNG.z - pu.z) > 2.6) return;
      setz('strom', 0); break;
    case 'schutz': {
      const pt = posVon(a.z);
      if (p !== 'spiel' || Rl.b !== 'body' || !hostLebt(u) || !hostLebt(a.z) || (S.schutzBenutzt || {})[u] || !pt || !pu || abstand(pu, pt) > 3.2) return;
      setz('schutzBenutzt/' + u, 1); setz('schutz/' + a.z, 1); break;
    }
    case 'stimme':
      if (p !== 'treffen' || !hostLebt(u) || (S.stimmen || {})[u] || z < S.treffen.abstimmAb - 800) return;
      if (a.z !== 'skip' && !hostLebt(a.z)) return;
      setz('stimmen/' + u, a.z);
      break;
    case 'linse':
      if (p !== 'treffen' || Rl.b !== 'wiss' || !hostLebt(u) || (S.linseBenutzt || {})[u] || !H.rollen[a.z]) return;
      setz('linseBenutzt/' + u, 1); info(u, `Ehrliche Linse: ${name(a.z)} ist ${H.rollen[a.z].r === 'feind' ? 'FEINDLICH!' : 'kein Feindlicher.'}`); break;
    case 'meme':
      if (p !== 'treffen' || Rl.b !== 'meme' || !hostLebt(u) || (S.memeBenutzt || {})[u]) return;
      setz('memeBenutzt/' + u, 1); setz('treffen/ende', S.treffen.ende + 15000); break;
    case 'sag': {
      if (p !== 'treffen' || !hostLebt(u) || !SAETZE[a.m] || z - (H.sag[u] || 0) < 1500) return;
      H.sag[u] = z; const m = { u, m: a.m, z }; if (a.a != null) m.a = String(a.a).slice(0, 40); if (a.b != null) m.b = +a.b || 0;
      setz('chat/c' + z.toString(36) + u.slice(0, 4), m); break;
    }
    default: return;
  }
  if (Object.keys(up).length) Netz.update(CODE, up).then(() => hostPruefen());
}
function treffenStart(von, grund, schuhVon, extra) {
  const z = jetzt();
  const up = Object.assign({ 'spiel/chat': null, 'spiel/phase': 'treffen', 'spiel/treffen': { von, grund, schuhVon: schuhVon || null, ende: z + TREFFEN_MS, abstimmAb: z + ABSTIMM_AB }, 'spiel/stimmen': null, 'spiel/schuhe': null, 'spiel/strom': 0, 'spiel/tueren': null, 'spiel/schutz': null, 'spiel/schutzBenutzt': null }, extra || {});
  Netz.update(CODE, up);
}
function hostAuswerten() {
  const S = ST, st = S.stimmen || {}, zahl = {};
  for (const u in st) if (hostLebt(u)) zahl[st[u]] = (zahl[st[u]] || 0) + 1;
  let best = null, bn = 0, gleich = false;
  for (const k in zahl) { if (zahl[k] > bn) { best = k; bn = zahl[k]; gleich = false; } else if (zahl[k] === bn) gleich = true; }
  const raus = !gleich && best && best !== 'skip' ? best : null;
  const up = { 'spiel/phase': 'ergebnis', 'spiel/ergebnis': { z: raus, war: raus && S.einst && S.einst.zeigen ? H.rollen[raus].r === 'feind' : null, ende: jetzt() + 6500 } };
  if (raus) up['spiel/raus/' + raus] = 1;
  Netz.update(CODE, up);
}
function hostSieg() {
  const ids = Object.keys(SP).filter(u => H.rollen[u]);
  const lf = ids.filter(u => hostLebt(u) && H.rollen[u].r === 'feind').length, lg = ids.filter(u => hostLebt(u) && H.rollen[u].r === 'gast').length;
  if (lf === 0) return 'gaeste';
  if (lf >= lg) return 'feinde';
  let ges = 0, fer = 0; for (const u of ids) if (H.rollen[u].r === 'gast') { ges += H.rollen[u].a.length; fer += Object.keys(((ST.erledigt || {})[u]) || {}).length; }
  if (ges && fer >= ges) return 'aufgaben';
  return null;
}
function hostEnde(sieg) {
  const auf = {}; for (const u in H.rollen) auf[u] = H.rollen[u].r;
  Netz.update(CODE, { 'spiel/phase': 'ende', 'spiel/sieg': sieg, 'spiel/aufdeckung': auf });
}
function hostPruefen() {
  if (!hostDa()) return;
  const z = jetzt(), S = ST;
  /* Gesamtzahl neu, falls jemand gegangen ist */
  let ges = 0, fer = 0; for (const u in H.rollen) if (SP[u] && H.rollen[u].r === 'gast') { ges += H.rollen[u].a.length; fer += Object.keys(((S.erledigt || {})[u]) || {}).length; }
  if (S.phase !== 'ende' && (ges !== S.gesamt || fer !== S.fertig)) Netz.update(CODE + '/spiel', { gesamt: ges, fertig: fer });
  if (S.phase === 'spiel') {
    const s = hostSieg(); if (s) return hostEnde(s);
    if (S.tueren) { const tu = {}; let ab = false; for (const k in S.tueren) if (S.tueren[k] <= z) { tu[k] = null; ab = true; } if (ab) Netz.update(CODE + '/spiel/tueren', tu); }
  }
  if (S.phase === 'treffen' && S.treffen) {
    const leb = Object.keys(SP).filter(u => hostLebt(u)), st = S.stimmen || {};
    if (z >= S.treffen.ende || (leb.length && leb.every(u => st[u]))) return hostAuswerten();
  }
  if (S.phase === 'ergebnis' && S.ergebnis && z >= S.ergebnis.ende) {
    const s = hostSieg(); if (s) return hostEnde(s);
    H.sab = z - SAB_CD + 15000; for (const u in H.fang) H.fang[u] = z - FANG_CD + 12000;
    Netz.update(CODE + '/spiel', { phase: 'spiel', runde: (S.runde || 1) + 1, fangAb: z + 12000, ergebnis: null, stimmen: null, treffen: null });
  }
}
function hostLauf() {
  if (hostTimer) clearInterval(hostTimer);
  hostTimer = setInterval(() => {
    if (!HOST || !ST) return;
    if (ST.phase !== 'lobby' && !H) { /* Gastgeber hat neu geladen: Rollen wiederholen */ const g = ST.geheim || {}; H = hostLeer(); for (const u in g) { const x = entst(g[u], u); if (x) H.rollen[u] = x; } return; }
    hostPruefen();
  }, 300);
}

/* Zum Testen von außen */
window.__hfwer = { zustand: () => ({ ICH, CODE, HOST, ST, ROLLE, SP: JSON.parse(JSON.stringify(SP)), me: { x: me.x, z: me.z } }), geh: (x, z) => { me.x = x; me.z = z; posSenden(true); }, auf: k => AUFGABEN[k], R, KLINGEL, SICHERUNG };
zeige('#menu');
