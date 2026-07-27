import { defineConfig } from "tsdown";

const deprecatedAliasDeclaration = "declare const multiplerKeywords:";
const deprecatedAliasComment = "/** @deprecated Use `multiplierKeywords` instead. */";

function preserveDeprecatedAliasDeclaration() {
  return {
    name: "teacss:preserve-deprecated-alias-declaration",
    generateBundle(_options: unknown, bundle: Record<string, { code?: string; type: string }>) {
      const declaration = bundle["constants.d.ts"];
      if (declaration?.type !== "chunk" || declaration.code === undefined) throw new Error("constants.d.ts was not emitted");
      if (declaration.code.includes(`${deprecatedAliasComment}\n${deprecatedAliasDeclaration}`)) return;
      if (!declaration.code.includes(deprecatedAliasDeclaration)) throw new Error("multiplerKeywords declaration was not emitted");
      declaration.code = declaration.code.replace(deprecatedAliasDeclaration, `${deprecatedAliasComment}\n${deprecatedAliasDeclaration}`);
    },
  };
}

export default defineConfig({
  entry: {
    constants: "src/constants.ts",
    index: "src/index.ts",
    // Light subpath for the runtime merger — pull only the internal conflict
    // table / pre-bound `cn`, not the preset's rules/theme/transformers.
    merge: "src/merge.ts",
  },
  deps: {
    // The lightweight merge entry uses a tree-shaken rule helper at runtime.
    // Inline it so the browser-safe merger never reaches the authoring package.
    alwaysBundle: ["@teacss/rule-helpers", "@teacss/rule-helpers/constants", "@teacss/rule-helpers/css-value-syntax", "@teacss/rule-helpers/value-resolvers"],
    dts: { neverBundle: ["@teacss/rule-helpers"] },
  },
  format: ["esm"],
  sourcemap: false,
  treeshake: true,
  exports: true,
  plugins: [preserveDeprecatedAliasDeclaration()],
  minify: true,
  clean: true,
  dts: true,
  fixedExtension: false,
  outExtensions: () => ({
    js: ".js",
    dts: ".d.ts",
  }),
});
