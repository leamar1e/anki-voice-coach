# Star concepts. Own construction: upright 5-point star, filled, corners
# rounded with quadratic curves. Not Anki's tilted wavy outline.
import math
from build import rr, svg

def star_pts(cx, cy, ro, ri, rot=-90):
    pts = []
    for k in range(10):
        r = ro if k % 2 == 0 else ri
        a = math.radians(rot + k * 36)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts

def rounded(pts, d_out, d_in, ccw=False):
    """Closed polygon with corners rounded: cut d along both edges, curve through the vertex."""
    if ccw:
        pts = pts[::-1]
    n = len(pts)
    out = []
    for i in range(n):
        p0, p, p1 = pts[i - 1], pts[i], pts[(i + 1) % n]
        d = d_out if (i % 2 == 0) != ccw or n % 2 else d_in
        def towards(a, b, dist):
            L = math.dist(a, b)
            return (a[0] + (b[0] - a[0]) * dist / L, a[1] + (b[1] - a[1]) * dist / L)
        out.append((towards(p, p0, d), p, towards(p, p1, d)))
    f = lambda q: f"{q[0]:.1f},{q[1]:.1f}"
    s = f"M{f(out[0][2])}"
    for i in range(1, n + 1):
        a, v, b = out[i % n]
        s += f"L{f(a)}Q{f(v)} {f(b)}"
    return s + "Z"

def star(cx, cy, ro, ri, d_out, d_in, ccw=False):
    pts = star_pts(cx, cy, ro, ri)
    # tip / valley radii differ: tips at even index
    if ccw:
        pts = pts[::-1]
    n = len(pts); out = []
    for i in range(n):
        p0, p, p1 = pts[i - 1], pts[i], pts[(i + 1) % n]
        tip = math.dist(p, (cx, cy)) > (ro + ri) / 2
        d = d_out if tip else d_in
        L0, L1 = math.dist(p, p0), math.dist(p, p1)
        a = (p[0] + (p0[0] - p[0]) * d / L0, p[1] + (p0[1] - p[1]) * d / L0)
        b = (p[0] + (p1[0] - p[0]) * d / L1, p[1] + (p1[1] - p[1]) * d / L1)
        out.append((a, p, b))
    f = lambda q: f"{q[0]:.1f},{q[1]:.1f}"
    s = f"M{f(out[0][2])}"
    for i in range(1, n + 1):
        a, v, b = out[i % n]
        s += f"L{f(a)}Q{f(v)} {f(b)}"
    return s + "Z"

# S1: big star, three voice bars (centre tallest) cut out.
cx, cy = 128, 140
S1 = star(cx, cy, 120, 58, 26, 10)
bw, gap = 20, 12
bars = "".join(rr(128 - bw // 2 + (i - 1) * (bw + gap), cy - h // 2, bw, h, bw // 2, ccw=True)
               for i, h in enumerate([36, 64, 36]))
svg("s1-v1.svg", S1 + bars, "Anki Voice Coach – Stern mit Stimme")

# S2: speech bubble (as concept A) with the star cut out.
bubble = rr(24, 24, 208, 168, 44)
tail = "M56,176L120,176L56,240Z"
S2 = star(128, 112, 70, 34, 14, 6, ccw=True)
svg("s2-v1.svg", bubble + tail + S2, "Anki Voice Coach – Sprechblase mit Stern")

# S3: the star itself speaks: star + speech-bubble tail at the lower left.
S3 = star(136, 120, 112, 54, 24, 10)
tail3 = "M72,168L120,200L40,240Z"
svg("s3-v1.svg", S3 + tail3, "Anki Voice Coach – Sprechender Stern")
