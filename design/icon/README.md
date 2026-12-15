# Icon

Ein eigener, aufrechter Stern mit zwei Schallbögen auf einer Kachel in Signalrot. Gebaut auf einem 256er-Raster.

| Datei | Verwendung |
|---|---|
| `final-icon.svg` | 48 und 128 px, mit 16/256 Rand für den Chrome Web Store |
| `final-icon-small.svg` | 16 und 32 px: Kachel randlos, größerer Stern, ein kräftiger Bogen |
| `final-mark-black.svg`, `final-mark-wine.svg` | Zeichen ohne Kachel, einfarbig |
| `concepts.png`, `concepts-star.png` | verworfene und gewählte Konzepte |

Farben: Signalrot `#B71F36` (Kachel), Blush `#F4E8E5` (Zeichen), Weinrot `#8D192B` (einfarbige Version).

`python3 build_final.py` erzeugt die SVGs neu. Die PNGs in `extension/icons/` sind aus diesen SVGs gerendert.
