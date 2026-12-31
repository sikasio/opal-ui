import fs from "node:fs";
import { describe, expect, it } from "vitest";

const item = JSON.parse(fs.readFileSync("public/r/opal-font.json", "utf8")) as { files: { target: string; content: string }[] };
const css = item.files.find((f) => f.target === "styles/opal-font.css")?.content ?? "";
const WEIGHTS = { 400: "Regular", 500: "Medium", 600: "SemiBold", 700: "Bold" };

describe("opal-font", () => {
  for (const [weight, name] of Object.entries(WEIGHTS)) {
    it(`installs the current ${name} file`, () => {
      const face = css.split("@font-face").find((f) => f.includes(`font-weight: ${weight};`)) ?? "";
      const data = face.match(/base64,([^"]+)"/)?.[1] ?? "";
      expect(Buffer.from(data, "base64").equals(fs.readFileSync(`public/fonts/OpalUISans-${name}.woff2`))).toBe(true);
    });
  }
  it("comes with its licence and names the two originals", () => {
    const licence = item.files.find((f) => f.target === "styles/opal-font-license.txt")?.content ?? "";
    for (const x of ["SIL OPEN FONT LICENSE", "Urbanist", "Tajawal"]) expect(licence).toContain(x);
    for (const x of ["Urbanist", "Tajawal", "Open Font License"]) expect(css).toContain(x);
  });
  it("is the first choice of the theme", () => {
    expect(fs.readFileSync("src/styles/opal.css", "utf8")).toContain('--font-sans: var(--font-opal, "Opal UI Sans")');
  });
});
