"""Builds Opal UI Sans: Urbanist (Latin) + Tajawal (Arabic) as one family.

Arabic is enlarged and its strokes are moved a little in or out so they match
the Latin strokes in every weight. Letters sit a little closer (TIGHT). Digits get
equal width versions (tnum) where the 1 has a foot; ss01 brings back the simple 1.
"""
import math, os, sys, tempfile, unicodedata
from fontTools import merge, subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables import otTables as ot
from fontTools.ttLib.tables._g_l_y_f import GlyphCoordinates
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
UPM, SCALE, TIGHT = 2000, 1.10, 30  # TIGHT: 1.5% of the font size
WIDTH, ARABIC_WIDTH = 1090, 1120
WEIGHTS = {"Regular": (400, "Regular"), "Medium": (500, "Medium"), "SemiBold": (600, "Medium"), "Bold": (700, "Bold")}
ARABIC = [*range(0x600, 0x700), *range(0x750, 0x780), *range(0xFB50, 0xFE00), *range(0xFE70, 0xFEFF), 0x200C, 0x200D]

def area(p): return sum(p[i - 1][0] * p[i][1] - p[i][0] * p[i - 1][1] for i in range(len(p))) / 2

def thicken(font, d):
    """Move every edge outwards by d units (inwards when negative), baseline stays at 0."""
    glyf = font["glyf"]
    for name in font.getGlyphOrder():
        g = glyf[name]
        if g.isComposite() or g.numberOfContours <= 0: continue
        new, start = [], 0
        pts = list(g.coordinates)
        conts = []
        for end in g.endPtsOfContours: conts.append(pts[start:end + 1]); start = end + 1
        sign = -1 if area(max(conts, key=lambda c: abs(area(c)))) < 0 else 1
        for c in conts:
            n = len(c)
            for i, (x, y) in enumerate(c):
                def step(k):
                    j = i
                    for _ in range(n):
                        j = (j + k) % n
                        if c[j] != (x, y): return c[j]
                    return (x, y)
                a, b = step(-1), step(1)
                u, v = (x - a[0], y - a[1]), (b[0] - x, b[1] - y)
                lu, lv = math.hypot(*u) or 1, math.hypot(*v) or 1
                n1, n2 = (u[1] / lu, -u[0] / lu), (v[1] / lv, -v[0] / lv)
                m = (n1[0] + n2[0], n1[1] + n2[1]); q = 1 + n1[0] * n2[0] + n1[1] * n2[1]
                q = max(q, 0.5)
                new.append((x + sign * d * m[0] / q, y + sign * d * m[1] / q + d))
        g.coordinates = GlyphCoordinates([(round(x), round(y)) for x, y in new])
        g.recalcBounds(glyf)

def stem(font, char):
    g = font["glyf"][font.getBestCmap()[ord(char)]]
    return g.xMax - g.xMin

def no_hints(font):
    for t in ("fpgm", "prep", "cvt ", "gasp", "DSIG", "hdmx", "VDMX", "LTSH", "STAT", "meta", "FFTM"):
        if t in font: del font[t]
    for n in font.getGlyphOrder():
        g = font["glyf"][n]
        if hasattr(g, "program"): g.removeHinting()

def tighten_latin(font):
    for n, (w, lsb) in list(font["hmtx"].metrics.items()):
        if w > 0 and n != ".notdef": font["hmtx"][n] = (w - TIGHT, lsb)

def tighten_arabic(font):
    """Only where a letter starts: joined letters must keep their width or the joins break."""
    cmap, names = font.getBestCmap(), set()
    for c, n in cmap.items():
        if unicodedata.category(chr(c)) != "Lo": continue
        d = unicodedata.decomposition(chr(c))
        if not d.startswith(("<final>", "<medial>")): names.add(n)
    t = font["GSUB"].table
    for rec in t.FeatureList.FeatureRecord:
        if rec.FeatureTag != "init": continue
        for i in rec.Feature.LookupListIndex:
            for sub in t.LookupList.Lookup[i].SubTable: names |= set(getattr(sub, "ExtSubTable", sub).mapping.values())
    for n in names:
        w, lsb = font["hmtx"][n]
        if w > 0: font["hmtx"][n] = (w - TIGHT, lsb)

def add_glyph(font, name, glyph, width):
    font.setGlyphOrder(font.getGlyphOrder() + [name]) if name not in font.getGlyphOrder() else None
    font["glyf"][name] = glyph; glyph.recalcBounds(font["glyf"])
    font["hmtx"][name] = (width, getattr(glyph, "xMin", 0))

def centred(font, src, name, foot=0, width=WIDTH, squeeze=1):
    gs = font.getGlyphSet(); g = font["glyf"][src]
    lo, hi = g.xMin * squeeze, g.xMax * squeeze
    if foot:
        s = stem(font, "l"); mid = g.xMax - s / 2; half = 300 + s / 4
        lo, hi = min(lo, mid - half), mid + half
    dx = round((width - (hi - lo)) / 2 - lo)
    pen = TTGlyphPen(None); gs[src].draw(TransformPen(pen, (squeeze, 0, 0, 1, dx, 0)))
    if foot:
        a, b = round(mid - half + dx), round(mid + half + dx); h = round(foot)
        pen.moveTo((a, 0)); pen.lineTo((a, h)); pen.lineTo((b, h)); pen.lineTo((b, 0)); pen.closePath()
    glyph = pen.glyph()
    if foot: glyph.flags[0] |= 0x40  # overlapping shapes
    add_glyph(font, name, glyph, width)

def add_feature(font, tag, mapping):
    t = font["GSUB"].table
    sub = ot.SingleSubst(); sub.mapping = mapping
    look = ot.Lookup(); look.LookupType, look.LookupFlag, look.SubTable, look.SubTableCount = 1, 0, [sub], 1
    t.LookupList.Lookup.append(look); t.LookupList.LookupCount = len(t.LookupList.Lookup)
    rec = ot.FeatureRecord(); rec.FeatureTag = tag; rec.Feature = ot.Feature()
    rec.Feature.FeatureParams = None; rec.Feature.LookupListIndex = [t.LookupList.LookupCount - 1]; rec.Feature.LookupCount = 1
    old = list(t.FeatureList.FeatureRecord); new = sorted(old + [rec], key=lambda r: r.FeatureTag)
    where = {id(r): i for i, r in enumerate(new)}
    for s in t.ScriptList.ScriptRecord:
        for ls in [s.Script.DefaultLangSys, *[l.LangSys for l in s.Script.LangSysRecord]]:
            if ls is None: continue
            ls.FeatureIndex = sorted([where[id(old[i])] for i in ls.FeatureIndex] + [where[id(rec)]]); ls.FeatureCount = len(ls.FeatureIndex)
            if ls.ReqFeatureIndex != 0xFFFF: ls.ReqFeatureIndex = where[id(old[ls.ReqFeatureIndex])]
    t.FeatureList.FeatureRecord = new; t.FeatureList.FeatureCount = len(new)

def build(weight):
    value, source = WEIGHTS[weight]
    latin = TTFont(f"{HERE}/sources/Urbanist-{weight}.ttf"); arabic = TTFont(f"{HERE}/sources/Tajawal-{source}.ttf")
    # Tajawal keeps its spacing and mark rules under "DFLT". Move them to Arabic, so Urbanist's stay in charge of Latin.
    for r in arabic["GPOS"].table.ScriptList.ScriptRecord:
        if r.ScriptTag == "DFLT": r.ScriptTag = "arab"
    opts = subset.Options(layout_features=["*"], layout_scripts=["arab"], notdef_outline=True, glyph_names=True, hinting=False)
    s = subset.Subsetter(opts); s.populate(unicodes=ARABIC); s.subset(arabic)
    scale_upem(arabic, round(UPM * SCALE)); arabic["head"].unitsPerEm = UPM
    before = stem(arabic, "ا"); d = (stem(latin, "l") - before) / 2; thicken(arabic, d)
    print(f"{weight}: Latin stroke {stem(latin,'l')}, Arabic {before} -> {stem(arabic,'ا')}")
    no_hints(latin); no_hints(arabic); tighten_latin(latin); tighten_arabic(arabic)
    with tempfile.TemporaryDirectory() as tmp:
        latin.save(f"{tmp}/a.ttf"); arabic.save(f"{tmp}/b.ttf"); font = merge.Merger().merge([f"{tmp}/a.ttf", f"{tmp}/b.ttf"])
    ref = TTFont(f"{HERE}/sources/Urbanist-{weight}.ttf"); cm = font.getBestCmap(); tnum = {}
    for c in [*range(0x30, 0x3A), *range(0x660, 0x66A)]:
        if c in cm:
            centred(font, cm[c], cm[c] + ".tnum", width=WIDTH if c < 0x100 else ARABIC_WIDTH, squeeze=0.94 if c == 0x30 else 1)
            tnum[cm[c]] = cm[c] + ".tnum"
    l = ref["glyf"]["L"].coordinates; centred(font, cm[0x31], "one.foot", foot=l[3][1])
    add_feature(font, "tnum", {**tnum, cm[0x31]: "one.foot"}); add_feature(font, "ss01", {"one.foot": "one.tnum"})
    if "post" in font: font["post"].formatType = 2.0; font["post"].extraNames = []; font["post"].mapping = {}
    h, o = font["hhea"], font["OS/2"]
    h.ascent, h.descent, h.lineGap = 1900, -500, 0
    o.sTypoAscender, o.sTypoDescender, o.sTypoLineGap, o.usWeightClass, o.fsType = 1900, -500, 0, value, 0
    o.usWinAscent, o.usWinDescent = max(o.usWinAscent, font["head"].yMax), max(o.usWinDescent, -font["head"].yMin)
    n = font["name"]; n.names = []
    family = "Opal UI Sans"; ps = f"OpalUISans-{weight}"; basic = weight in ("Regular", "Bold")
    for i, text in {0: "Copyright 2026 The Opal UI Sans Authors. Based on Urbanist, Copyright 2021 The Urbanist Project Authors (https://github.com/coreyhu/Urbanist), and Tajawal, Copyright 2018 Boutros International (http://www.boutrosfonts.com).",
        1: family if basic else f"{family} {weight}", 2: weight if basic else "Regular", 3: f"0.2;{ps}", 4: f"{family} {weight}", 5: "Version 0.200", 6: ps,
        13: "This Font Software is licensed under the SIL Open Font License, Version 1.1.", 14: "https://openfontlicense.org", **({} if basic else {16: family, 17: weight})}.items():
        n.setName(text, i, 3, 1, 0x409)
    font["head"].fontRevision = 0.2
    font.save(f"{HERE}/../public/fonts/{ps}.ttf"); font.flavor = "woff2"; font.save(f"{HERE}/../public/fonts/{ps}.woff2")

for w in sys.argv[1:] or WEIGHTS: build(w)
