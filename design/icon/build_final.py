# Final icon: "Sprechender Stern" on a signal-red tile, colours from the profile banner.
import math
from build import rr
from build_star import star

RED, BLUSH, WINE = "#B71F36", "#F4E8E5", "#8D192B"

def ring(cx, cy, r0, r1, a0, a1):
    p = lambda r, a: (cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a)))
    f = lambda q: f"{q[0]:.1f},{q[1]:.1f}"
    w = (r1 - r0) / 2
    o0, o1, i1, i0 = p(r1, a0), p(r1, a1), p(r0, a1), p(r0, a0)
    return (f"M{f(o0)}A{r1},{r1} 0 0 1 {f(o1)}A{w},{w} 0 0 1 {f(i1)}"
            f"A{r0},{r0} 0 0 0 {f(i0)}A{w},{w} 0 0 1 {f(o0)}Z")

def mark(s, ox, oy, arcs):
    """Star + arcs, scaled by s and moved by (ox, oy). Geometry from concept C v2."""
    sx, sy = ox + 87 * s, oy + 174 * s
    d = star(sx, sy, 84 * s, 42 * s, 18 * s, 8 * s)
    for r0, r1, a0, a1 in arcs:
        d += ring(sx, sy, r0 * s, r1 * s, a0, a1)
    return d

def write(name, title, tile, d, fg=BLUSH, bg=RED):
    body = f'<path fill="{bg}" d="{tile}"/>' if tile else ""
    open(name, "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="t">'
        f'<title id="t">{title}</title>{body}<path fill="{fg}" d="{d}"/></svg>\n')

TWO_ARCS = [(100, 122, -78, -12), (140, 162, -72, -18)]

# Mark alone (black master + colour), full canvas.
write("final-mark-black.svg", "Anki Voice Coach", None, mark(1, 0, 0, TWO_ARCS), fg="#000")
write("final-mark-wine.svg", "Anki Voice Coach", None, mark(1, 0, 0, TWO_ARCS), fg=WINE)

# 48/128 px: tile with 16/128 padding (Chrome Web Store asks for transparent margin), mark at 62 %.
tile_l = rr(16, 16, 224, 224, 52)
write("final-icon.svg", "Anki Voice Coach", tile_l, mark(0.68, 41, 41, TWO_ARCS))

# 16/32 px cut: tile fills the canvas, star larger, one thick arc; key edges on a 16-unit (1 px) grid.
tile_s = rr(0, 0, 256, 256, 48)
s = 0.78
small = mark(s, 26, 18, [(118, 164, -80, -10)])
write("final-icon-small.svg", "Anki Voice Coach", tile_s, small)
