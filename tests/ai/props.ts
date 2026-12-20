import path from "node:path";
import ts from "typescript";

/** Exported components of a registry file and the prop names each one accepts, read with the TypeScript checker. */
export function readExports(file: string): Record<string, string[]> {
  const abs = path.resolve(file);
  const program = ts.createProgram([abs], { jsx: ts.JsxEmit.ReactJSX, strict: true, skipLibCheck: true, baseUrl: path.resolve("."), paths: { "@/*": ["src/*"] } });
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(abs);
  if (!source) throw new Error(`Cannot read ${file}`);
  const out: Record<string, string[]> = {};
  const mod = checker.getSymbolAtLocation(source);
  for (const sym of mod ? checker.getExportsOfModule(mod) : []) {
    const decl = sym.valueDeclaration ?? sym.declarations?.[0];
    if (!decl) continue;
    const type = checker.getTypeOfSymbolAtLocation(sym, decl);
    const sig = type.getCallSignatures()[0];
    if (!sig || !/^[A-Z]/.test(sym.name)) continue;
    const param = sig.getParameters()[0];
    if (!param) {
      out[sym.name] = [];
      continue;
    }
    const pType = checker.getTypeOfSymbolAtLocation(param, decl);
    out[sym.name] = checker.getPropertiesOfType(pType).map((p) => p.getName()).filter((n) => n !== "key" && n !== "ref");
  }
  return out;
}
