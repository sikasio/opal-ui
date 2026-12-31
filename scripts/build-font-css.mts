// Puts the four Opal UI Sans files into one stylesheet, so one install command brings the font.
// Run with: npm run font (after font/build.py), then npm run registry.
import fs from "node:fs";

const WEIGHTS = { Regular: 400, Medium: 500, SemiBold: 600, Bold: 700 };
const faces = Object.entries(WEIGHTS).map(([name, weight]) => {
  const data = fs.readFileSync(`public/fonts/OpalUISans-${name}.woff2`).toString("base64");
  return `@font-face {\n  font-family: "Opal UI Sans";\n  font-weight: ${weight};\n  font-style: normal;\n  font-display: swap;\n  src: url("data:font/woff2;base64,${data}") format("woff2");\n}`;
});
const notice = `/*
 * Opal UI Sans 0.2, Opal's font for English and Arabic. The files are inside this stylesheet, so it works offline.
 * Import it before opal.css:
 *   @import "./opal-font.css";
 *
 * Based on Urbanist, Copyright 2021 The Urbanist Project Authors, and Tajawal, Copyright 2018 Boutros International.
 * SIL Open Font License 1.1, full text in opal-font-license.txt.
 */`;
fs.writeFileSync("src/styles/opal-font.css", `${notice}\n${faces.join("\n")}\n`);
