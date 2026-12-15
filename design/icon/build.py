# Builds the icon concepts on a 256 grid (unit 8). Black on transparent.
import math

def rr(x, y, w, h, r, ccw=False):
    """Rounded rectangle as path; ccw=True for holes (nonzero fill)."""
    if not ccw:
        return (f"M{x+r},{y}H{x+w-r}A{r},{r} 0 0 1 {x+w},{y+r}V{y+h-r}A{r},{r} 0 0 1 {x+w-r},{y+h}"
                f"H{x+r}A{r},{r} 0 0 1 {x},{y+h-r}V{y+r}A{r},{r} 0 0 1 {x+r},{y}Z")
    return (f"M{x+r},{y}A{r},{r} 0 0 0 {x},{y+r}V{y+h-r}A{r},{r} 0 0 0 {x+r},{y+h}H{x+w-r}"
            f"A{r},{r} 0 0 0 {x+w},{y+h-r}V{y+r}A{r},{r} 0 0 0 {x+w-r},{y}Z")

def svg(name, d, title, rule="nonzero"):
    open(name, "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="256" height="256" role="img" aria-labelledby="t">'
        f'<title id="t">{title}</title><path fill="#000" fill-rule="{rule}" d="{d}"/></svg>\n')

# A: speech bubble 208x168 r40, tail bottom-left; four rising pill bars as holes.
bubble = rr(24, 24, 208, 168, 44)
tail = "M56,176L56,236L120,176Z"
bars = ""
bw, gap = 28, 16
x0 = 128 - (4 * bw + 3 * gap) // 2
base = 152
for i, h in enumerate([40, 64, 88, 112]):
    bars += rr(x0 + i * (bw + gap), base - h, bw, h, bw // 2, ccw=True)
svg("a-v1.svg", bubble + tail + bars, "Anki Voice Coach – Vier Stufen")

# B: portrait card with dog-ear (top-right cut), thick sine wave as hole.
# Card 176x224 at (40,16), r24, dog-ear 56.
x, y, w, h, r, e = 40, 16, 176, 224, 24, 56
card = (f"M{x+r},{y}H{x+w-e}L{x+w},{y+e}V{y+h-r}A{r},{r} 0 0 1 {x+w-r},{y+h}"
        f"H{x+r}A{r},{r} 0 0 1 {x},{y+h-r}V{y+r}A{r},{r} 0 0 1 {x+r},{y}Z")
# Wave: centreline y = 136 + A*sin, thickness 28, from x=72 to x=184, built as polygon outline (ccw hole).
A, t, xa, xb = 24, 28, 72, 184
pts_top, pts_bot = [], []
n = 48
for i in range(n + 1):
    xx = xa + (xb - xa) * i / n
    yy = 136 - A * math.sin(2 * math.pi * (xx - xa) / (xb - xa))
    pts_top.append((xx, yy - t / 2)); pts_bot.append((xx, yy + t / 2))
# round caps: semicircles at both ends (approximate with arcs)
d = f"M{pts_top[0][0]:.1f},{pts_top[0][1]:.1f}"
d += f"A{t/2},{t/2} 0 0 0 {pts_bot[0][0]:.1f},{pts_bot[0][1]:.1f}"
d += "".join(f"L{px:.1f},{py:.1f}" for px, py in pts_bot[1:])
d += f"A{t/2},{t/2} 0 0 0 {pts_top[-1][0]:.1f},{pts_top[-1][1]:.1f}"
d += "".join(f"L{px:.1f},{py:.1f}" for px, py in reversed(pts_top[:-1])) + "Z"
svg("b-v1.svg", card + d, "Anki Voice Coach – Sprechende Karte")

# C: mic capsule = card with dog-ear (112x144 at (72,16), r20, ear 36); U-stand arc + stem + base.
x, y, w, h, r, e = 72, 16, 112, 144, 20, 36
capsule = (f"M{x+r},{y}H{x+w-e}L{x+w},{y+e}V{y+h-r}A{r},{r} 0 0 1 {x+w-r},{y+h}"
           f"H{x+r}A{r},{r} 0 0 1 {x},{y+h-r}V{y+r}A{r},{r} 0 0 1 {x+r},{y}Z")
# U stand: ring segment centred (128,128), outer r 88, inner r 64, lower half from 180° to 360°.
cx, cy, ro, ri = 128, 120, 88, 64
stand = (f"M{cx-ro},{cy}A{ro},{ro} 0 0 0 {cx+ro},{cy}H{cx+ri}"
         f"A{ri},{ri} 0 0 1 {cx-ri},{cy}Z")
stem = rr(116, cy + ro - 8, 24, 40, 0)
base = rr(80, 228, 96, 20, 10)
svg("c-v1.svg", capsule + stand + stem + base, "Anki Voice Coach – Karten-Mikro")
