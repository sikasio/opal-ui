import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** The share card: dark glass background, the opal ring, a title and the Sikasio line. */
export function ogCard({ eyebrow, title, sub }: { eyebrow: string; title: string; sub: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(135deg, #15132a 0%, #1d1b2e 55%, #102a33 100%)", color: "#f4f1ff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 56, height: 56, borderRadius: 999, background: "linear-gradient(135deg, #a99ff8, #7fe0d6 35%, #ffd98a 60%, #ffb3cc 80%, #8fd9ff)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 34, height: 34, borderRadius: 999, background: "#1b1a2e", display: "flex" }} />
          </div>
          <span style={{ fontSize: 34, fontWeight: 700 }}>Opal UI</span>
          <span style={{ fontSize: 24, opacity: 0.6, marginLeft: 6 }}>by Sikasio</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <span style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", opacity: 0.6 }}>{eyebrow}</span>
          <span style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.02, letterSpacing: -2, maxWidth: 1000 }}>{title}</span>
          <span style={{ fontSize: 30, opacity: 0.72, maxWidth: 980 }}>{sub}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, opacity: 0.6 }}>
          <span>opalui.sikasio.com</span>
          <span>Free · MIT · React 19 · Tailwind CSS 4</span>
        </div>
      </div>
    ),
    ogSize,
  );
}
