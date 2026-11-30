# Thorsten 3D – Herkunft und Lizenz

`thorsten.glb` wird mit `bauen.py` aus dem **MakeHuman**-Grundmodell gebaut.

| Teil | Quelle | Lizenz |
|---|---|---|
| Grundmesh `base.obj`, Skelett `default.mhskel`, Gewichte `default_weights.mhw`, Augen `high-poly` + `brown_eye.png` | github.com/makehumancommunity/makehuman (`makehuman/data/…`) | **CC0** (seit September 2020, siehe Kopf der Dateien und `LICENSE.ASSETS.md` im MakeHuman-Repo) |
| Ziel-Formen `targets.npz` (Körperform, Gesicht, Ausdrücke) | PyPI-Paket `makehuman` 1.3.2 | **CC0** |
| Gesicht, Haare, Kleidung, Farben, Animation | eigene Arbeit OMNIVIA (`bauen.py`, `../figur.js`) | – |

Das Gesicht ist erfunden (Mischung aus MakeHuman-Zielformen) und soll keiner echten Person ähneln.
Thorsten ist eine **KI-Figur** – in jedem Video steht „KI-Stimme“.

Neu bauen: `python3 bauen.py <makehuman/data> <targets.npz> thorsten.glb` (braucht `numpy` und `pygltflib`).
Vorschau aller Gesichtsausdrücke: `vorschau.html` im Browser öffnen.
