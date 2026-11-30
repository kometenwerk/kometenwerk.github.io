#!/usr/bin/env python3
"""Baut die 3D-Figur „Thorsten" (thorsten.glb) aus dem MakeHuman-Grundmodell (CC0).

Quellen (alle CC0, siehe LIZENZ.md):
  - Grundmesh, Skelett, Gewichte, Augen: github.com/makehumancommunity/makehuman  (makehuman/data/…)
  - Ziel-Formen (targets.npz):            PyPI-Paket „makehuman" 1.3.2 (makehuman/data/targets.npz)

Aufruf:  python3 bauen.py <makehuman/data-Ordner> <targets.npz> <ausgabe.glb>

Was passiert:
  1. Grundmesh laden und zu einem jungen Mann formen (Makro-Ziele + eigenes Gesicht, das niemandem gleicht).
  2. Haut, Haare (Helfer-Haube), Wimpern, Zähne, Zunge und Kleidung (Helfer-Strumpfhose → Hoodie + Jeans) einfärben.
  3. Skelett aus den Gelenk-Helfern berechnen, Gewichte übernehmen.
  4. Gesichts-Ausdrücke (Blinzeln, Augenbrauen, Mund) als Morph-Ziele anhängen → Lippen-Bewegung & Gefühle in three.js.
"""
import json, sys, struct, math
import numpy as np
from pygltflib import (GLTF2, Scene, Node, Mesh, Primitive, Attributes, Buffer, BufferView, Accessor, Skin,
                       Material, PbrMetallicRoughness, Image, Texture, Sampler, TextureInfo)

DATA, NPZ, AUS = sys.argv[1], sys.argv[2], sys.argv[3]
T = np.load(NPZ, allow_pickle=True)

# ---------- 1. Grundmesh ----------
V, VT, gruppen, akt = [], [], {}, None
for z in open(DATA + "/3dobjs/base.obj"):
    if z.startswith("v "): V.append([float(x) for x in z.split()[1:4]])
    elif z.startswith("g "): akt = z.split()[1]; gruppen.setdefault(akt, [])
    elif z.startswith("f "): gruppen[akt].append([int(p.split("/")[0]) - 1 for p in z.split()[1:]])
V = np.array(V, dtype=np.float64)
N = len(V); N0 = N

def ziel(name):
    i = T["targets/" + name + ".index"].astype(np.int64); v = T["targets/" + name + ".vector"].astype(np.float64) / 1000.0
    d = np.zeros((N0, 3)); d[i] = v; return d

def ziel_idx(name):
    i = T["targets/" + name + ".index"].astype(np.int64); v = T["targets/" + name + ".vector"].astype(np.float64) / 1000.0
    m = np.zeros(N0); m[i] = np.linalg.norm(v, axis=1); return m

# Makro: Mann, ca. 25 Jahre, etwas sportlich, normale Größe
form = (ziel("macrodetails/caucasian-male-young") * 1.0
        + ziel("macrodetails/universal-male-young-averagemuscle-averageweight") * 0.6
        + ziel("macrodetails/universal-male-young-maxmuscle-averageweight") * 0.4
        + ziel("macrodetails/height/male-young-averagemuscle-averageweight-maxheight") * 0.15
        + ziel("macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions") * 0.8)
# Eigenes Gesicht (erfunden – ähnelt keiner echten Person)
for n, w in [("nose/nose-scale-horiz-decr", .25), ("nose/nose-hump-incr", .2), ("nose/nose-point-width-decr", .3),
             ("chin/chin-prominent-incr", .35), ("chin/chin-width-incr", .2), ("mouth/mouth-scale-horiz-incr", .15),
             ("mouth/mouth-lowerlip-volume-incr", .2), ("eyebrows/eyebrows-trans-down", .2),
             ("cheek/l-cheek-bones-incr", .3), ("expression/units/caucasian/eye-left-opened-up", .45), ("expression/units/caucasian/eye-right-opened-up", .45), ("cheek/r-cheek-bones-incr", .3), ("forehead/forehead-trans-backward", .15)]:
    try: form += ziel(n) * w
    except KeyError: print("fehlt:", n)
V = V + form

# ---------- 2. Gruppen & Farben ----------
def tris(fl):
    out = []
    for f in fl:
        for k in range(1, len(f) - 1): out.append([f[0], f[k], f[k + 1]])
    return np.array(out, dtype=np.uint32)

skel = json.load(open(DATA + "/rigs/default.mhskel"))
gew = json.load(open(DATA + "/rigs/default_weights.mhw"))["weights"]
W = {b: np.zeros(N) for b in gew}
for b, l in gew.items():
    for i, w in l: W[b][i] = w
def summe(muster): return sum((W[b] for b in W if any(b.startswith(m) for m in muster)), np.zeros(N))

kopf = summe(["head", "neck", "jaw", "eye", "oculi", "orbicularis", "oris", "levator", "risorius", "temporalis", "special", "tongue"])
haende = summe(["wrist", "finger", "metacarpal"])
fuesse = summe(["foot", "toe"])
beine = summe(["upperleg", "lowerleg", "pelvis"])

koerper = gruppen["body"]
# Haut unter der Kleidung weglassen (Rumpf, Arme, Beine) – Kopf, Hals, Hände, Füße bleiben
behalten = []
for f in koerper:
    sichtbar = max(kopf[i] + haende[i] + fuesse[i] for i in f)
    if sichtbar > 0.35: behalten.append(f)
HAUT = tris(behalten)
KLEID = tris(gruppen["helper-tights"])
WIMPERN = tris(sum((gruppen[g] for g in gruppen if "eyelashes" in g), []))
ZAEHNE = tris(gruppen["helper-upper-teeth"] + gruppen["helper-lower-teeth"])
ZUNGE = tris(gruppen["helper-tongue"])

C = np.zeros((N, 4)); C[:, 3] = 1
haut = np.array([0.77, 0.54, 0.41]); C[:, :3] = haut
lippen = np.clip((ziel_idx("mouth/mouth-upperlip-volume-incr") + ziel_idx("mouth/mouth-lowerlip-volume-incr")) * 18, 0, 1)
brauen = np.clip(ziel_idx("eyebrows/eyebrows-trans-up") * 9, 0, 1) ** 0.8
wangen = np.clip((ziel_idx("cheek/l-cheek-volume-incr") + ziel_idx("cheek/r-cheek-volume-incr")) * 6, 0, 1)
bart = np.clip(ziel_idx("chin/chin-width-incr") * 5 + ziel_idx("mouth/mouth-philtrum-volume-incr") * 6, 0, 1)
def misch(maske, farbe, st):
    m = (maske * st)[:, None]; C[:, :3] = C[:, :3] * (1 - m) + np.array(farbe) * m
misch(wangen, [0.84, 0.52, 0.45], 0.35)
misch(bart, [0.55, 0.43, 0.37], 0.25)            # leichter Bartschatten
misch(lippen, [0.70, 0.38, 0.36], 0.75)
misch(brauen, [0.17, 0.11, 0.07], 0.9)
schuh = np.clip(fuesse * 1.6, 0, 1); misch(schuh, [0.93, 0.93, 0.95], 1.0)   # weiße Sneaker
# Kleidung: Hoodie (OMNIVIA-Dunkelblau) oben, Jeans unten, oranger Bund
kl = np.zeros(N, bool); kl[np.unique(KLEID)] = True
bein = np.clip(beine * 1.5, 0, 1)
hoodie, jeans = np.array([0.09, 0.11, 0.22]), np.array([0.30, 0.38, 0.52])
C[kl, :3] = hoodie * (1 - bein[kl, None]) + jeans * bein[kl, None]
C[np.unique(WIMPERN), :3] = [0.05, 0.03, 0.02]
C[np.unique(ZAEHNE), :3] = [0.92, 0.90, 0.84]
C[np.unique(ZUNGE), :3] = [0.72, 0.36, 0.38]

# Kleidung/Haare minimal nach außen schieben (kein Durchscheinen)
def normalen(P, F):
    n = np.zeros_like(P); a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; fn = np.cross(b - a, c - a)
    for k in range(3): np.add.at(n, F[:, k], fn)
    l = np.linalg.norm(n, axis=1, keepdims=True); l[l == 0] = 1; return n / l
# Kurze Haare: Kopfhaut-Bereich der Haut als eigene, leicht abstehende Schale
auge = V[np.unique(tris(gruppen["helper-l-eye"]))].mean(0)
ohr = np.zeros(N)
for n in [k[8:-6] for k in T.keys() if k.startswith("targets/ears/") and k.endswith(".index")]: ohr += ziel_idx(n)
kopfhaut = (W["head"] > 0.55) & (ohr < 1e-4) & ((V[:, 1] > auge[1] + 0.62) | ((V[:, 2] < auge[2] - 0.85) & (V[:, 1] > auge[1] - 0.75)))
hf = [f for f in gruppen["body"] if all(kopfhaut[i] for i in f)]
hv = np.unique(np.array(sum(hf, [])))
neu = {v: N + k for k, v in enumerate(hv)}
HAAR = tris([[neu[i] for i in f] for f in hf])
nb = normalen(V, tris(gruppen["body"]))
hoch = np.clip((V[hv, 1] - auge[1] - 0.5) / 1.2, 0, 1)
V = np.vstack([V, V[hv] + nb[hv] * (0.05 + 0.10 * hoch)[:, None]])
C = np.vstack([C, np.tile([0.16, 0.10, 0.06, 1.0], (len(hv), 1))])
C[hv, :3] = [0.20, 0.13, 0.09]
for b in W: W[b] = np.concatenate([W[b], W[b][hv]])
MORPH_HAAR = hv
N = len(V)
ALLE = np.concatenate([HAUT, KLEID, HAAR, WIMPERN, ZAEHNE, ZUNGE])
NRM = normalen(V, ALLE)
for F_, dd in [(KLEID, 0.03)]:
    u = np.unique(F_); V[u] += NRM[u] * dd
NRM = normalen(V, ALLE)

# ---------- 3. Skelett ----------
GEL = {k: V[np.array(v)].mean(axis=0) for k, v in skel["joints"].items()}
knochen = skel["bones"]; namen = []
def tiefe(b): return 0 if knochen[b]["parent"] is None else 1 + tiefe(knochen[b]["parent"])
namen = sorted(knochen, key=lambda b: (tiefe(b), b))
idx = {b: i for i, b in enumerate(namen)}
kopfpos = {b: GEL[knochen[b]["head"]] for b in namen}

# Gewichte: je Ecke die 4 stärksten Knochen
J = np.zeros((N, 4), np.uint16); WW = np.zeros((N, 4), np.float32)
alle_w = np.zeros((N, len(namen)), np.float32)
for b in gew: alle_w[:, idx[b]] = W[b]
leer = alle_w.sum(1) == 0
alle_w[leer, idx["head"]] = 1
top = np.argsort(-alle_w, axis=1)[:, :4]
J[:] = top; WW[:] = np.take_along_axis(alle_w, top, 1); WW /= WW.sum(1, keepdims=True)

# ---------- 4. Ausdrücke (Morph-Ziele) ----------
AUSDRUECKE = ["eye-left-closure", "eye-right-closure", "eyebrows-left-up", "eyebrows-right-up", "eyebrows-left-down",
              "eyebrows-right-down", "eyebrows-left-inner-up", "eyebrows-right-inner-up", "mouth-open", "mouth-corner-puller",
              "mouth-depression", "mouth-pursing", "mouth-compression", "mouth-elevation", "mouth-upward-retraction",
              "mouth-retraction", "nose-left-elevation", "nose-right-elevation"]
MORPH = [ziel("expression/units/caucasian/" + n) for n in AUSDRUECKE]
MORPH = [np.vstack([x, x[MORPH_HAAR]]).astype(np.float32) for x in MORPH]

# ---------- Augen (Proxy einpassen) ----------
def proxy(pfad):
    zeilen = open(pfad).read().splitlines(); sc = {}; refs = []; modus = None
    for z in zeilen:
        p = z.split()
        if not p or p[0].startswith("#"): continue
        if p[0] in ("x_scale", "y_scale", "z_scale"): sc[p[0][0]] = (int(p[1]), int(p[2]), float(p[3]))
        elif p[0] == "obj_file": obj = p[1]
        elif p[0] == "verts": modus = "v"; continue
        elif p[0] in ("delete_verts", "weights", "material", "z_depth", "uuid", "name", "tag", "basemesh"): modus = None
        if modus == "v" and len(p) >= 4 and p[0].lstrip("-").isdigit():
            if len(p) == 9: refs.append(([int(x) for x in p[:3]], [float(x) for x in p[3:6]], [float(x) for x in p[6:9]]))
            else: refs.append(([int(p[0])] * 3, [1, 0, 0], [0, 0, 0]))
    s = np.array([abs(V[sc[a][0]][k] - V[sc[a][1]][k]) / sc[a][2] for k, a in enumerate("xyz")])
    P = np.array([V[r[0][0]] * r[1][0] + V[r[0][1]] * r[1][1] + V[r[0][2]] * r[1][2] + np.array(r[2]) * s for r in refs])
    pv, pt, pf, pftex = [], [], [], []
    for z in open(pfad.rsplit("/", 1)[0] + "/" + obj):
        if z.startswith("vt "): pt.append([float(x) for x in z.split()[1:3]])
        elif z.startswith("f "):
            q = [p.split("/") for p in z.split()[1:]]; pf.append([int(a[0]) - 1 for a in q]); pftex.append([int(a[1]) - 1 for a in q])
    # Ecken nach (Position, UV) aufteilen
    schl, pos, uv, fl = {}, [], [], []
    for f, ft in zip(pf, pftex):
        ids = []
        for a, b in zip(f, ft):
            k = (a, b)
            if k not in schl: schl[k] = len(pos); pos.append(P[a]); uv.append([pt[b][0], 1 - pt[b][1]])
            ids.append(schl[k])
        for k in range(1, len(ids) - 1): fl.append([ids[0], ids[k], ids[k + 1]])
    return np.array(pos), np.array(uv, np.float32), np.array(fl, np.uint32)
AUG_P, AUG_UV, AUG_F = proxy(DATA + "/eyes/high-poly/high-poly.mhclo")
AUG_N = normalen(AUG_P, AUG_F)
AUG_J = np.zeros((len(AUG_P), 4), np.uint16); AUG_W = np.zeros((len(AUG_P), 4), np.float32)
AUG_J[:, 0] = np.where(AUG_P[:, 0] > 0, idx["eye.L"], idx["eye.R"]); AUG_W[:, 0] = 1

# ---------- Maßstab: MakeHuman-Einheit = dm → m, Füße auf 0 ----------
boden = V[:, 1].min()
def m(p): q = (p - [0, boden, 0]) / 10.0; return q.astype(np.float32)
V32 = m(V); AUG_P32 = m(AUG_P); MORPH = [x / 10.0 for x in MORPH]
kopfpos = {b: m(kopfpos[b]) for b in namen}

# ---------- glTF schreiben ----------
blob = bytearray(); bviews, accs = [], []
def daten(arr, ziel_=None, typ="VEC3", comp=5126, minmax=False):
    a = np.ascontiguousarray(arr)
    while len(blob) % 4: blob.append(0)
    off = len(blob); blob.extend(a.tobytes())
    bviews.append(BufferView(buffer=0, byteOffset=off, byteLength=a.nbytes, target=ziel_))
    acc = Accessor(bufferView=len(bviews) - 1, componentType=comp, count=len(a), type=typ)
    if minmax: acc.min = a.min(0).tolist(); acc.max = a.max(0).tolist()
    accs.append(acc); return len(accs) - 1

A_POS = daten(V32, 34962, minmax=True); A_NRM = daten(NRM.astype(np.float32), 34962)
C[:, :3] = C[:, :3] ** 2.2
A_COL = daten(C.astype(np.float32), 34962, "VEC4"); A_J = daten(J, 34962, "VEC4", 5123); A_W = daten(WW, 34962, "VEC4")
from pygltflib import Sparse, AccessorSparseIndices as SparseIndices, AccessorSparseValues as SparseValues
def morph(x):  # nur veränderte Ecken speichern (spart viele MB)
    nz = np.where(np.abs(x).sum(1) > 1e-6)[0].astype(np.uint32); val = np.ascontiguousarray(x[nz])
    while len(blob) % 4: blob.append(0)
    o1 = len(blob); blob.extend(nz.tobytes()); bviews.append(BufferView(buffer=0, byteOffset=o1, byteLength=nz.nbytes)); bi = len(bviews) - 1
    while len(blob) % 4: blob.append(0)
    o2 = len(blob); blob.extend(val.tobytes()); bviews.append(BufferView(buffer=0, byteOffset=o2, byteLength=val.nbytes)); bv = len(bviews) - 1
    acc = Accessor(componentType=5126, count=N, type="VEC3", min=x.min(0).tolist(), max=x.max(0).tolist(),
                   sparse=Sparse(count=len(nz), indices=SparseIndices(bufferView=bi, componentType=5125), values=SparseValues(bufferView=bv)))
    accs.append(acc); return len(accs) - 1
A_M = [morph(x) for x in MORPH]
mats = []
def mat(name, rough, metal=0.0, tex=None, alpha=False):
    pbr = PbrMetallicRoughness(baseColorFactor=[1, 1, 1, 1], metallicFactor=metal, roughnessFactor=rough)
    if tex is not None: pbr.baseColorTexture = TextureInfo(index=tex)
    mats.append(Material(name=name, pbrMetallicRoughness=pbr, doubleSided=name in ("haare", "wimpern"))); return len(mats) - 1
images, textures = [], []
aug_png = open(DATA + "/eyes/materials/brown_eye.png", "rb").read()
while len(blob) % 4: blob.append(0)
bviews.append(BufferView(buffer=0, byteOffset=len(blob), byteLength=len(aug_png))); blob.extend(aug_png)
images.append(Image(bufferView=len(bviews) - 1, mimeType="image/png")); textures.append(Texture(source=0, sampler=0))

prims = []
for name, F_, rough in [("haut", HAUT, 0.52), ("kleidung", KLEID, 0.92), ("haare", HAAR, 0.75), ("wimpern", WIMPERN, 0.8),
                        ("zaehne", ZAEHNE, 0.35), ("zunge", ZUNGE, 0.5)]:
    pr = Primitive(attributes=Attributes(POSITION=A_POS, NORMAL=A_NRM, COLOR_0=A_COL, JOINTS_0=A_J, WEIGHTS_0=A_W),
                   indices=daten(F_.reshape(-1), 34963, "SCALAR", 5125), material=mat(name, rough),
                   targets=[{"POSITION": a} for a in A_M])
    prims.append(pr)
# Hornhaut (durchsichtige Schale, UV im blauen Punkt der Textur) von Augapfel trennen
uvm = AUG_UV[AUG_F].mean(1)
horn = (uvm[:, 0] > 0.8) & ((uvm[:, 1] > 0.8) | (uvm[:, 1] < 0.2))
print("Hornhaut-Dreiecke:", int(horn.sum()), "von", len(AUG_F))
AUG_HORN = AUG_F[horn]; AUG_F = AUG_F[~horn]
aug_pr = Primitive(attributes=Attributes(POSITION=daten(AUG_P32, 34962, minmax=True), NORMAL=daten(AUG_N.astype(np.float32), 34962),
                                         TEXCOORD_0=daten(AUG_UV, 34962, "VEC2"), JOINTS_0=daten(AUG_J, 34962, "VEC4", 5123),
                                         WEIGHTS_0=daten(AUG_W, 34962, "VEC4")),
                   indices=daten(AUG_F.reshape(-1), 34963, "SCALAR", 5125), material=mat("augen", 0.15, tex=0))

nodes = []
for b in namen:
    p = knochen[b]["parent"]; t = kopfpos[b] - (kopfpos[p] if p else 0)
    nodes.append(Node(name=b, translation=[float(x) for x in t], children=[]))
for b in namen:
    p = knochen[b]["parent"]
    if p: nodes[idx[p]].children.append(idx[b])
ibm = np.stack([np.linalg.inv(np.array([[1, 0, 0, kopfpos[b][0]], [0, 1, 0, kopfpos[b][1]], [0, 0, 1, kopfpos[b][2]], [0, 0, 0, 1]])).T.reshape(-1)
                for b in namen]).astype(np.float32)
A_IBM = daten(ibm, None, "MAT4")
horn_pr = Primitive(attributes=aug_pr.attributes, indices=daten(AUG_HORN.reshape(-1), 34963, "SCALAR", 5125), material=mat("hornhaut", 0.02))
meshes = [Mesh(name="thorsten", primitives=prims, extras={"targetNames": AUSDRUECKE}), Mesh(name="augen", primitives=[aug_pr, horn_pr])]
nodes.append(Node(name="Thorsten", mesh=0, skin=0)); nodes.append(Node(name="Augen", mesh=1, skin=0))
wurzel = Node(name="Figur", children=[idx[b] for b in namen if knochen[b]["parent"] is None] + [len(nodes) - 2, len(nodes) - 1])
nodes.append(wurzel)
g = GLTF2(asset={"version": "2.0", "generator": "OMNIVIA bauen.py (MakeHuman CC0)"}, scene=0, scenes=[Scene(nodes=[len(nodes) - 1])],
          nodes=nodes, meshes=meshes, skins=[Skin(joints=list(range(len(namen))), inverseBindMatrices=A_IBM)],
          materials=mats, images=images, textures=textures, samplers=[Sampler(magFilter=9729, minFilter=9987)],
          accessors=accs, bufferViews=bviews, buffers=[Buffer(byteLength=len(blob))])
g.set_binary_blob(bytes(blob)); g.save_binary(AUS)
print("fertig:", AUS, round(len(blob) / 1e6, 2), "MB,", len(namen), "Knochen,", len(MORPH), "Ausdrücke, Größe",
      round(float(V32[:, 1].max()), 2), "m")
