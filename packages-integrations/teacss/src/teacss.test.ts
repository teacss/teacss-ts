import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cn as classesCn, omitAttributes as classesOmitAttributes, recipe as classesRecipe } from "@teacss/classes";
import { breakpointKeywords, globalKeywords } from "@teacss/preset-standard/constants";
import * as ts from "typescript";
import { createRuntime } from "../../../packages-engine/classes/src/merge";
import * as coreEntry from "./core";
import { createGenerator } from "./core";
import * as defaultEntry from "./index";
import { type ClassProp, cn, omitAttributes, type RecipeIntrospection, recipe, type VariantProps } from "./index";
import { presetIcons } from "./preset-icons";
import presetOfficialDefault, { presetOfficial } from "./preset-official";
import * as standardPresetEntry from "./preset-standard";
import { defineConfig, presetStandard } from "./preset-standard";

// The meta-package is a re-export aggregator; these lock that each subpath
// surfaces the right thing from the workspace package it points at.

let emittedDeclarations: Map<string, string> | undefined;
const repoRoot = join(import.meta.dir, "..", "..", "..");
const uncachedUnifiedCn = createRuntime({ tupleCache: false, resultCache: false, descriptorCache: false }).cn;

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
      "@teacss/preset-standard": ["packages-presets/preset-standard/src/index.ts"],
      "@teacss/preset-standard/constants": ["packages-presets/preset-standard/src/constants.ts"],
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
    expect(cn("icon:carbon-sun", "icon:test:tea")).toEqual("icon:test:tea");
    expect(cn("icon:carbon-sun", "icon:test-tea?bogus")).toEqual("icon:test-tea?bogus");
    expect(cn("icon:bad icon:other icon:bad")).toEqual("icon:bad");
  });

  it("the default entry exposes recipes using the fixed Standard and Icons kernel", () => {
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

  it("expands group syntax in every single-element recipe field", () => {
    const badge = recipe({
      className: "d:inline-flex {bg-color:red-500;text-color:white;p:4}@hover",
      variants: {
        tone: {
          info: "{bg-color:blue-100;text-color:blue-900}@focus",
        },
        big: {
          true: "{p:8;m:2}@hover",
        },
      },
      compoundVariants: [{ tone: "info", big: true, className: "{border-width:1;border-color:blue-500}@active" }],
    });

    expect(badge()).toEqual("d:inline-flex bg-color:red-500@hover text-color:white@hover p:4@hover");
    expect(badge({ tone: "info" })).toEqual("d:inline-flex bg-color:red-500@hover text-color:white@hover p:4@hover bg-color:blue-100@focus text-color:blue-900@focus");
    expect(badge({ big: true })).toEqual("d:inline-flex bg-color:red-500@hover text-color:white@hover p:8@hover m:2@hover");
    expect(badge({ tone: "info", big: true })).toEqual("d:inline-flex bg-color:red-500@hover text-color:white@hover bg-color:blue-100@focus text-color:blue-900@focus p:8@hover m:2@hover border-width:1@active border-color:blue-500@active");
    expect(badge({ className: "{p:6;m:4}@hover" })).toEqual("d:inline-flex bg-color:red-500@hover text-color:white@hover p:6@hover m:4@hover");
  });

  it("expands group syntax with attached literals, conditions, and importance through recipes", () => {
    const panel = recipe({
      className: "{w:[calc(100%_-_1rem)];p:4!}@hover",
      variants: {
        on: {
          true: "{bg-color:$brand|red-500;m:2}@hover@md",
        },
      },
    });

    expect(panel()).toEqual("w:[calc(100%_-_1rem)]@hover p:4!@hover");
    expect(panel({ on: true })).toEqual("w:[calc(100%_-_1rem)]@hover p:4!@hover bg-color:$brand|red-500@hover@md m:2@hover@md");
  });

  it("expands group syntax across multi-element recipe slots and compound classKeys", () => {
    const card = recipe({
      className: {
        root: "{bg-color:gray-100;p:4}@hover",
        title: "f:16",
      },
      variants: {
        size: {
          sm: {
            root: "{p:2;m:1}@md",
            title: "f:14",
          },
        },
      },
      compoundVariants: [
        { size: "sm", className: { root: "{border-width:1;border-color:red-500}@focus" } },
        { size: "sm", className: "{o:75;cursor:wait}@active", classKeys: ["root", "title"] },
      ],
    });
    const slots = card({ size: "sm" });

    expect(slots.root()).toEqual("bg-color:gray-100@hover p:4@hover p:2@md m:1@md border-width:1@focus border-color:red-500@focus o:75@active cursor:wait@active");
    expect(slots.title()).toEqual("f:14 o:75@active cursor:wait@active");
    expect(slots.root({ className: "{p:8;m:4}@md" })).toEqual("bg-color:gray-100@hover p:4@hover border-width:1@focus border-color:red-500@focus o:75@active cursor:wait@active p:8@md m:4@md");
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

    expect(introspection.anatomy).toEqual([]);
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

  it("directly re-exports the classes singletons and shares recipe inheritance", () => {
    expect(cn).toBe(classesCn);
    expect(recipe).toBe(classesRecipe);
    const parent = classesRecipe({ className: "p:2" });
    const child = recipe({ extend: parent, className: "p:4" });
    expect(child()).toEqual("p:4");
    expect(classesRecipe({ extend: child, className: "p:8" })()).toEqual("p:8");
    expect("createMerger" in defaultEntry).toEqual(false);
    expect("createRecipeRuntime" in defaultEntry).toEqual(false);
  });

  it("keeps the cached singleton and uncached fixed kernel equivalent", () => {
    const input = "p:4 icon:carbon-sun icon:test:tea p:8 icon:carbon-moon";
    expect(cn(input)).toEqual("p:8 icon:carbon-moon");
    expect(cn(input)).toEqual(uncachedUnifiedCn(input));
    expect(cn(input)).toEqual(classesCn(input));
    expect(cn(input)).toEqual(cn(input));
  });

  it("keeps tagged templates, groups, conditions, importance, and icon declarations equivalent", () => {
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
    expect(cn("box-shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!")).toEqual("inset-shadow:1x shadow-outline-width:1!");
    expect(cn("filter:none!@dark", "brightness:50@dark", "blur:2!@dark")).toEqual("brightness:50@dark blur:2!@dark");
  });

  it("declares the all-in-one runtime and recipe exports", () => {
    const declaration = emitDeclaration(join(import.meta.dir, "index.ts"));

    expect(declaration).toContain('export type { ClassDict, ClassProp, ClassValue, Merger, RecipeIntrospection, Reciper, VariantProps } from "@teacss/classes";');
    expect(declaration).toContain('export { cn, omitAttributes, recipe } from "@teacss/classes";');
    expect(declaration).toContain('export * from "@teacss/preset-standard/constants";');
    expect(declaration).not.toContain("declare const defineRecipe");
    expect(declaration).not.toContain("declare const dr");
    expect(declaration).not.toContain("defineVariants");
    expect(declaration).not.toContain("@teacss/preset-standard/merge");
    // Whichever declaration test runs first pays a full TypeScript program
    // build, which alone approaches the default 5s timeout and exceeds it once
    // the suite runs 12-way parallel.
  }, 60_000);

  it("does not resolve retired preset merger subpaths through source aliases", () => {
    const tsconfig = JSON.parse(readFileSync(join(repoRoot, "tsconfig.json"), "utf8"));
    expect(tsconfig.compilerOptions.paths["@teacss/preset-icons/merge"]).toEqual(undefined);
    expect(tsconfig.compilerOptions.paths["@teacss/preset-standard/merge"]).toEqual(undefined);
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
  }, 60_000);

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

  it("the official preset facade replaces the retired articles entry", () => {
    const tsconfig = JSON.parse(readFileSync(join(repoRoot, "tsconfig.json"), "utf8"));

    expect(presetOfficialDefault).toEqual(presetOfficial);
    expect(presetOfficial().name).toEqual("@teacss/preset-official");
    expect("presetArticles" in defaultEntry).toEqual(false);
    expect(tsconfig.compilerOptions.paths["@teacss/preset-articles"]).toEqual(undefined);
    expect(tsconfig.compilerOptions.paths["teacss/preset-articles"]).toEqual(undefined);
  });
});
