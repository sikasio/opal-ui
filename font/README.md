# Opal UI Sans

One font family for English and Arabic, based on **Urbanist** (Latin) and **Tajawal** (Arabic).

What is different from using the two fonts side by side:

- Arabic is 10% larger, so both scripts reach the same height.
- Arabic strokes match the Latin ones in every weight, and there is a real 600 weight for Arabic.
- Letters sit 1.5% closer.
- `tabular-nums` works, so numbers line up in columns. The equal width 1 has a foot; `ss01` brings back the simple one. Use it in tables and lists, and keep the normal digits for big single numbers.

Not covered: italics, and the Persian and Urdu letters that Tajawal lacks.

The ready files are in `public/fonts` (woff2 for the web, ttf for design apps). To build them again:

```bash
python3 font/build.py     # needs Python, fontTools and Node
python3 font/test.py      # needs hb-shape from HarfBuzz
npm run font && npm run registry
```

Licence: SIL Open Font License 1.1, see `public/fonts/OFL.txt`. You can use, change and share the font, also in paid products, but not sell it by itself. The licences of the two originals are in `sources/`.
