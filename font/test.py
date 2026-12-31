"""Checks: Arabic joins like Tajawal, Latin spaces like Urbanist, digits line up, nothing is lost."""
import subprocess, json, os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from fontTools.ttLib import TTFont
AR = ["إيزي سيرفسز", "السلام عليكم ورحمة الله وبركاته", "لا إله إلا الله", "الإيرادات والمبيعات", "مُحَمَّد", "تفاصيل العميل", "الأربعاء لآلئ لإنجاز", "ثلاثة، أربعة؛ خمسة؟"]
LA = ["AVATAR Today Wave", "Revenue 1,204", "fi fl office", "José Çelik Ångström", "$12,480.50 (+4.2%)"]
def shape(f, t, *a): return [(g["g"], g["ax"], g["dx"], g["dy"]) for g in json.loads(subprocess.run(["hb-shape", f, t, "--output-format=json", "--no-clusters", *a], capture_output=True, text=True, check=True).stdout)]
bad = 0
def check(ok, *m):
    global bad
    if not ok: bad += 1; print("FAIL", *m)
for w, s in {"Regular": "Regular", "Medium": "Medium", "SemiBold": "Medium", "Bold": "Bold"}.items():
    new, taj, urb = f"../public/fonts/OpalUISans-{w}.ttf", f"sources/Tajawal-{s}.ttf", f"sources/Urbanist-{w}.ttf"
    for word in " ".join(AR).split():
        a, b = shape(new, word), shape(taj, word)
        check([g[0].split("#")[0] for g in a] == [g[0].split("#")[0] for g in b], w, word, a, b)
        check(all(abs(x[i] - y[i] * 2.2) <= 3 for x, y in zip(a, b) for i in (2, 3)) and all(min(abs(y[1] * 2.2 - x[1] - k) for k in ((0, 30) if x[1] else (0,))) <= 3 for x, y in zip(a, b)), w, "spacing", word)
    check("notdef" not in str(shape(new, " ".join(AR + LA))), w, "missing letter")
    for t in LA: check([(g[1] + 30, *g[2:]) for g in shape(new, t)] == [g[1:] for g in shape(urb, t)], w, t)
    for t in ("0123456789", "٠١٢٣٤٥٦٧٨٩"):
        for extra in ("", ",+ss01"): check({g[1] for g in shape(new, t, "--features=+tnum" + extra)} == {1090 if t[0] == "0" else 1120}, w, t, extra)
    check(shape(new, "ريال 1204", "--features=+tnum")[0][1] > 0 and sum(g[1] == 1090 for g in shape(new, "ريال 1204", "--features=+tnum")) == 4, w, "digits inside Arabic")
    f = TTFont(new); have = set(f.getBestCmap())
    check(set(TTFont(urb).getBestCmap()) <= have, w, "lost Latin"); lost = {c for c in TTFont(taj).getBestCmap() if 0x600 <= c < 0x780 or 0xfb50 <= c < 0xfeff} - have
    check(not lost, w, "lost Arabic", [hex(c) for c in lost]); check(TTFont(new[:-3] + "woff2").getGlyphOrder() == f.getGlyphOrder(), w, "woff2")
# Nearest distance between every pair of letters and digits.
import string
from fontTools.pens.recordingPen import DecomposingRecordingPen
def edges(f, n):
    gs = f.getGlyphSet(); p = DecomposingRecordingPen(gs); gs[n].draw(p); L, R, cur = {}, {}, None
    def add(a, b):
        for k in range(41):
            x, y = a[0] + (b[0] - a[0]) * k / 40, a[1] + (b[1] - a[1]) * k / 40; r = round(y / 40)
            for q in (r - 1, r, r + 1): L[q] = min(L.get(q, 9e9), x); R[q] = max(R.get(q, -9e9), x)
    for op, a in p.value:
        if op == "moveTo": cur = first = a[0]
        elif op == "lineTo": add(cur, a[0]); cur = a[0]
        elif op == "qCurveTo":
            pts = list(a)
            if pts[-1] is None: pts = pts[:-1]; pts.append(((pts[0][0] + pts[-1][0]) / 2, (pts[0][1] + pts[-1][1]) / 2)); cur = first = pts[-1]
            for i, c in enumerate(pts[:-1]):
                e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                prev = cur
                for k in range(1, 9):
                    u = k / 8; z = tuple((1 - u) ** 2 * cur[j] + 2 * u * (1 - u) * c[j] + u * u * e[j] for j in (0, 1)); add(prev, z); prev = z
                cur = e
        elif op == "closePath": add(cur, first)
    return L, R
CH = string.ascii_letters + string.digits; pairs = [a + b for a in CH for b in CH]
for w in ("Regular", "SemiBold", "Bold"):
    res = {}
    for path in (f"../public/fonts/OpalUISans-{w}.ttf", f"sources/Urbanist-{w}.ttf"):
        f = TTFont(path); cm = f.getBestCmap(); E = {c: edges(f, cm[ord(c)]) for c in CH}
        out = subprocess.run(["hb-shape", path, "--output-format=json", "--no-clusters"], input="\n".join(pairs), capture_output=True, text=True, check=True).stdout.splitlines()
        for p, line in zip(pairs, out):
            g = json.loads(line)
            if len(g) != 2: continue
            R, L = E[p[0]][1], E[p[1]][0]; both = set(R) & set(L)
            if both: res.setdefault(p, []).append(round(min(g[0]["ax"] + L[y] - R[y] for y in both)))
    touch = {p: v for p, v in res.items() if v[0] <= 15 and v[1] > 15}; check(not touch, w, "letters touch", dict(list(touch.items())[:25]))
    print(w, "closest pairs", sorted((v[0], p) for p, v in res.items())[:6])
print("ALL OK" if not bad else f"{bad} problems")
