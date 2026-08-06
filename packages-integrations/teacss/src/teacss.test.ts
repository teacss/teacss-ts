import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { omitAttributes as classesOmitAttributes, createMerger } from "@teacss/classes";
import { cn as iconCn, pluginIcon } from "@teacss/preset-icons/merge";
import { breakpointKeywords, globalKeywords } from "@teacss/preset-standard/constants";
import { pluginStandard, cn as standardCn } from "@teacss/preset-standard/merge";
import * as ts from "typescript";
import * as coreEntry from "./core";
import { createGenerator } from "./core";
import * as defaultEntry from "./index";
import { type ClassProp, cn, omitAttributes, type RecipeIntrospection, recipe, type VariantProps } from "./index";
import presetArticlesDefault, { presetArticles } from "./preset-articles";
import { presetIcons } from "./preset-icons";
import * as standardPresetEntry from "./preset-standard";
import { defineConfig, presetStandard } from "./preset-standard";

// The meta-package is a re-export aggregator; these lock that each subpath
// surfaces the right thing from the workspace package it points at.

let emittedDeclarations: Map<string, string> | undefined;
const repoRoot = join(import.meta.dir, "..", "..", "..");
const explicitStandardCn = createMerger({ plugins: [pluginStandard] });
const explicitIconCn = createMerger({ plugins: [pluginIcon] });
const explicitUnifiedCn = createMerger({ plugins: [pluginStandard, pluginIcon] });
const uncachedUnifiedCn = createMerger({ plugins: [pluginStandard, pluginIcon], cache: false });
const reversedUnifiedCn = createMerger({ plugins: [pluginIcon, pluginStandard] });

function emitDeclaration(fileName: string): string {
  if (emittedDeclarations) return emittedDeclarations.get(fileName.replace(/\.ts$/, ".d.ts")) ?? "";

  const outputs = new Map<string, string>();
  const options: ts.CompilerOptions = {
    baseUrl: repoRoot,
    declaration: true,
    emitDeclarationOnly: true,
    ignoreDeprecations: "6.0",
    module: ts.ModuleKind.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    paths: {
      "@teacss/core": ["packages-engine/core/src/index.ts"],
      "@teacss/classes": ["packages-engine/classes/src/index.ts"],
      "@teacss/preset-icons/merge": ["packages-presets/preset-icons/src/merge.ts"],
      "@teacss/preset-standard": ["packages-presets/preset-standard/src/index.ts"],
      "@teacss/preset-standard/constants": ["packages-presets/preset-standard/src/constants.ts"],
      "@teacss/preset-standard/merge": ["packages-presets/preset-standard/src/merge.ts"],
      "@teacss/rule-helpers": ["packages-engine/rule-helpers/src/index.ts"],
    },
    removeComments: true,
    skipLibCheck: true,
    strict: true,
    target: ts.ScriptTarget.ES2022,
    types: ["bun-types"],
  };
  const host = ts.createCompilerHost(options);
  const program = ts.createProgram([join(import.meta.dir, "index.ts"), join(import.meta.dir, "core.ts")], options, host);
  const result = program.emit(undefined, (outputName, text) => outputs.set(outputName, text), undefined, true);
  const diagnostics = ts.getPreEmitDiagnostics(program).concat(result.diagnostics);

  expect(diagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n"))).toEqual([]);
  emittedDeclarations = outputs;
  return emittedDeclarations.get(fileName.replace(/\.ts$/, ".d.ts")) ?? "";
}

describe("teacss meta-package", () => {
  it("the default entry is the runtime `cn` merger (engine-free)", () => {
    expect(typeof cn).toEqual("function");
    expect(cn("p:4 d:flex", "p:8")).toEqual("d:flex p:8"); // pre-bound to the standard table
    expect(cn("icon:carbon-sun", "icon:carbon-moon")).toEqual("icon:carbon-moon");
    expect(cn("icon:carbon-sun", "icon:test:tea")).toEqual("icon:carbon-sun icon:test:tea");
    expect(cn("icon:carbon-sun", "icon:test-tea?bogus")).toEqual("icon:carbon-sun icon:test-tea?bogus");
  });

  it("the default entry exposes recipes bound to the exact official merger", () => {
    const badge = recipe({
      className: "d:inline-flex p:2",
      variants: {
        size: {
          small: "p:2",
          large: "p:4",
        },
      },
    });
    const button = recipe({
      className: {
        container: "d:inline-flex p:2",
        icon: "p:8 icon:carbon-sun",
      },
      variants: {
        size: {
          small: {
            container: "p:2",
          },
          large: {
            container: "p:4",
            icon: "p:10 icon:carbon-moon",
          },
        },
      },
    });
    const props: VariantProps<typeof button> & ClassProp = {
      size: "large",
      className: "p:6",
    };
    const { className, ...variants } = props;
    const result = button(variants);

    expect(typeof recipe).toEqual("function");
    expect(badge({ size: "large", className: "p:6" })).toEqual("d:inline-flex p:6");
    expect(result.container({ className })).toEqual("d:inline-flex p:6");
    expect(result.icon()).toEqual("p:10 icon:carbon-moon");
    expect("createReciper" in defaultEntry).toEqual(false);
    expect("dr" in defaultEntry).toEqual(false);
    expect("defineRecipe" in defaultEntry).toEqual(false);
    expect("defineVariants" in defaultEntry).toEqual(false);
    expect("createRecipeDefiner" in defaultEntry).toEqual(false);
  });

  it("types the recipe config snapshot as RecipeIntrospection", () => {
    const badge = recipe({
      className: "d:inline-flex p:2",
      variants: {
        size: {
          small: "p:2",
          large: "p:4",
        },
      },
      defaultVariants: {
        size: "small",
      },
    });
    const introspection: RecipeIntrospection = badge.config;

    expect(introspection.slots).toEqual([]);
    expect(introspection.variants).toEqual({ size: ["small", "large"] });
    expect(introspection.defaultVariants).toEqual({ size: "small" });
    expect(introspection.compoundVariantCount).toEqual(0);
  });

  it("the default entry re-exports the omitAttributes helper", () => {
    expect(omitAttributes({ id: "a", tone: "accent" }, ["Tone"])).toEqual({ id: "a" });
    expect(omitAttributes).toEqual(classesOmitAttributes);
  });

  it("the default entry re-exports the standard constants", () => {
    const entry = defaultEntry as typeof defaultEntry & {
      breakpointKeywords?: typeof breakpointKeywords;
      globalKeywords?: typeof globalKeywords;
    };

    expect(entry.breakpointKeywords).toEqual(breakpointKeywords);
    expect(entry.globalKeywords).toEqual(globalKeywords);
  });

  it("composes the official plugins directly without using preset-local mergers", () => {
    const source = readFileSync(join(import.meta.dir, "index.ts"), "utf8");

    expect(source.includes('import { createMerger, createReciper, type Merger, type Reciper } from "@teacss/classes"')).toEqual(true);
    expect(source.includes('import { pluginIcon } from "@teacss/preset-icons/merge"')).toEqual(true);
    expect(source.includes('import { pluginStandard } from "@teacss/preset-standard/merge"')).toEqual(true);
    expect(source.includes("plugins: [pluginStandard, pluginIcon]")).toEqual(true);
    expect(source.includes("let boundReciper: Reciper | undefined")).toEqual(true);
    expect(source.includes("export const recipe = ((definition: unknown) => {")).toEqual(true);
    expect(source.includes("export const defineRecipe")).toEqual(false);
    expect(source.includes("boundReciper ??= createReciper({")).toEqual(true);
    expect(source.includes("merge: cn")).toEqual(true);
    expect(source.includes("createStandardMerger")).toEqual(false);
    expect(source.includes("standardCn")).toEqual(false);
    expect(source.includes("iconCn")).toEqual(false);
  });

  it("keeps preset-local, explicit, and unified outputs directly equivalent", () => {
    expect(standardCn("p:4", "p:8")).toEqual("p:8");
    expect(standardCn("p:4", "p:8")).toEqual(explicitStandardCn("p:4", "p:8"));
    expect(standardCn("p:4", "p:8")).toEqual(cn("p:4", "p:8"));
    expect(iconCn("icon:carbon-sun", "icon:carbon-moon")).toEqual("icon:carbon-moon");
    expect(iconCn("icon:carbon-sun", "icon:carbon-moon")).toEqual(explicitIconCn("icon:carbon-sun", "icon:carbon-moon"));
    expect(iconCn("icon:carbon-sun", "icon:carbon-moon")).toEqual(cn("icon:carbon-sun", "icon:carbon-moon"));
  });

  it("keeps unified, explicit, cache-disabled, repeated, and order-permuted composition equivalent", () => {
    const input = "p:4 icon:carbon-sun icon:test:tea p:8 icon:carbon-moon";
    expect(cn(input)).toEqual("icon:test:tea p:8 icon:carbon-moon");
    expect(cn(input)).toEqual(explicitUnifiedCn(input));
    expect(cn(input)).toEqual(uncachedUnifiedCn(input));
    expect(cn(input)).toEqual(reversedUnifiedCn(input));
    expect(explicitUnifiedCn(input)).toEqual(explicitUnifiedCn(input));
  });

  it("keeps tagged templates, groups, conditions, importance, and opaque duplicates equivalent", () => {
    const override = "p:8 icon:carbon-moon";
    expect(cn`p:4 icon:carbon-sun ${override}`).toEqual("p:8 icon:carbon-moon");
    expect(cn("{p:4;icon:carbon-sun}@dark", "{p:8;icon:carbon-moon}@dark")).toEqual("p:8@dark icon:carbon-moon@dark");
    expect(cn("p:4! icon:carbon-sun!", "p:8 icon:carbon-moon")).toEqual("p:4! icon:carbon-sun!");
    expect(cn("icon:test:tea", "p:1", "icon:test:tea")).toEqual("p:1 icon:test:tea");
    expect(cn("icon:test:tea", "icon:test:tea@dark")).toEqual("icon:test:tea icon:test:tea@dark");
  });

  it("preserves the standard sequence finalizer under unified direct composition", () => {
    expect(cn("filter:none!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("filter:invalid!", "brightness:50", "blur:2!")).toEqual("brightness:50 blur:2!");
    expect(cn("shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("inset-shadow:1x shadow-outline-width:1!");
    expect(cn("filter:none!@dark", "brightness:50@dark", "blur:2!@dark")).toEqual("brightness:50@dark blur:2!@dark");
  });

  it("declares the all-in-one runtime and recipe exports", () => {
    const declaration = emitDeclaration(join(import.meta.dir, "index.ts"));

    expect(declaration).toContain('import { type Merger, type Reciper } from "@teacss/classes";');
    expect(declaration).toContain('export type { ClassProp, RecipeIntrospection, VariantProps } from "@teacss/classes";');
    expect(declaration).toContain('export { omitAttributes } from "@teacss/classes";');
    expect(declaration).toContain('export * from "@teacss/preset-standard/constants";');
    expect(declaration).toContain("declare const cn: Merger;");
    expect(declaration).toContain("declare const recipe: Reciper;");
    expect(declaration).not.toContain("declare const defineRecipe");
    expect(declaration).not.toContain("declare const dr");
    expect(declaration).not.toContain("defineVariants");
    expect(declaration).not.toContain("@teacss/preset-standard/merge");
  });

  it("resolves the icon merger from workspace source before packages are built", () => {
    const tsconfig = JSON.parse(readFileSync(join(repoRoot, "tsconfig.json"), "utf8"));

    expect(tsconfig.compilerOptions.paths["@teacss/preset-icons/merge"]).toEqual(["./packages-presets/preset-icons/src/merge.ts"]);
  });

  it("teacss/core exposes the engine API", () => {
    expect(typeof createGenerator).toEqual("function");
    expect("createMerger" in coreEntry).toEqual(false);
  });

  it("teacss/core does not expose merger APIs", () => {
    const declaration = emitDeclaration(join(import.meta.dir, "core.ts"));

    expect(declaration).toContain("Preset");
    expect(declaration).not.toContain("createMerger");
    expect(declaration).not.toContain("MergerPlugin");
    expect(declaration).not.toContain("ConflictMeta");
    expect(declaration).not.toContain("defineRecipe");
    expect(declaration).not.toContain("declare const recipe");
    expect(declaration).not.toContain("declare const dr");
    expect(declaration).not.toContain("ClassProp");
    expect(declaration).not.toContain("VariantProps");
    expect("defineRecipe" in coreEntry).toEqual(false);
    expect("recipe" in coreEntry).toEqual(false);
    expect("dr" in coreEntry).toEqual(false);
  });

  it("teacss/preset-standard re-exports the standard preset + config API", () => {
    expect(typeof presetStandard).toEqual("function");
    expect(typeof defineConfig).toEqual("function");
    expect(presetStandard().name).toEqual("@teacss/preset-standard");
    expect("conflicts" in standardPresetEntry).toEqual(false);
  });

  it("generates CSS end-to-end through the engine + preset", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const css = (await generator.generate("p:4 bg-color:red-500", { preflights: false })).css;
    expect(css).toContain("padding");
    expect(css).toContain("background-color");
  });

  it("teacss/preset-icons re-exports presetIcons", () => {
    expect(typeof presetIcons).toEqual("function");
  });

  it("teacss/preset-articles re-exports the default and named preset factory only from its subpath", () => {
    const tsconfig = JSON.parse(readFileSync(join(repoRoot, "tsconfig.json"), "utf8"));

    expect(presetArticlesDefault).toEqual(presetArticles);
    expect(presetArticles().name).toEqual("@teacss/preset-articles");
    expect("presetArticles" in defaultEntry).toEqual(false);
    expect(tsconfig.compilerOptions.paths["@teacss/preset-articles"]).toEqual(["./packages-presets/preset-articles/src/index.ts"]);
    expect(tsconfig.compilerOptions.paths["teacss/preset-articles"]).toEqual(["./packages-integrations/teacss/src/preset-articles.ts"]);
  });
});
