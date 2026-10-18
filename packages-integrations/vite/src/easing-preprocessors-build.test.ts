import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import remapping from "@jridgewell/remapping";
import { SassString } from "sass";
import { build, preprocessCSS, resolveConfig } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});
const calculated = "cubic-bezier(calc(-1),-2,calc(-1),3)";
const expected = "cubic-bezier(0,-2,0,3)";
const invalid = "cubic-bezier(-1,-2,2,3)";
type Language = "scss" | "sass" | "less";

// The compiler creates the CSS function from a string. Guarding only the input
// source cannot establish the semantics of arbitrary preprocessor output.
function source(language: Language, curve: string, selector: string) {
  if (language === "less") {
    return `@curve: ~"${curve}"; ${selector} { animation-timing-function: @curve; transition: opacity 1s @curve; background-image: url("./icon.svg") } .invalid { animation-timing-function: ${invalid} }`;
  }
  if (language === "sass") {
    return `@use "sass:string"\n$curve: string.unquote("${curve}")\n${selector}\n  animation-timing-function: #{$curve}\n  transition: opacity 1s #{$curve}\n  background-image: url("./icon.svg")\n.invalid\n  animation-timing-function: ${invalid}\n`;
  }
  return `@use "sass:string"; $curve: string.unquote("${curve}"); ${selector} { animation-timing-function: #{$curve}; transition: opacity 1s #{$curve}; background-image: url("./icon.svg") } .invalid { animation-timing-function: ${invalid} }`;
}

function fixture(language: Language, imported: boolean) {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "easing-preprocessors-"));
  roots.push(root);
  writeFileSync(join(root, "index.html"), '<script type="module" src="/main.js"></script>');
  writeFileSync(join(root, "main.js"), `import "./${imported ? "entry.css" : `entry.${language}`}"; import styles from "./curves.module.${language}"; console.log(styles);`);
  writeFileSync(join(root, "entry.css"), `@import "./entry.${language}";`);
  writeFileSync(join(root, "icon.svg"), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"><path d="M0 0h1v1H0z"/></svg>');
  return root;
}

async function compile(root: string, minify: boolean, teacss: boolean) {
  await build({
    configFile: false,
    root,
    logLevel: "silent",
    css: { transformer: "lightningcss" },
    build: { cssMinify: minify ? "lightningcss" : false, minify: false, assetsInlineLimit: 0 },
    plugins: teacss ? pluginTeacss({ presets: [], content: { filesystem: [] } }) : [],
  });
  const directory = join(root, "dist/assets");
  const files = readdirSync(directory);
  const read = (extension: string) =>
    files
      .filter((file) => file.endsWith(extension))
      .map((file) => readFileSync(join(directory, file), "utf8"))
      .join("\n");
  return { css: read(".css"), js: read(".js"), files };
}

for (const language of ["scss", "sass", "less"] as const) {
  for (const imported of [false, true]) {
    for (const minify of [false, true]) {
      it(`preserves compiler-emitted ${language} easing, native modules and assets (${imported ? "native import" : "direct"}, minify ${minify})`, async () => {
        const root = fixture(language, imported);
        function write(curve: string) {
          writeFileSync(join(root, `entry.${language}`), source(language, curve, ".authored"));
          writeFileSync(join(root, `curves.module.${language}`), source(language, curve, ".curve"));
        }
        write(expected);
        const reference = await compile(root, minify, false);
        write(calculated);
        const actual = await compile(root, minify, true);
        const compact = actual.css.replaceAll(/\s+/g, "");
        expect(compact).toContain(expected);
        expect(compact).not.toContain("cubic-bezier(-1,-2,-1,3)");
        expect(compact).toContain(invalid);
        // The native host must retain the same module names, exports and asset
        // provenance as a literal reference compiled at the original filenames.
        expect(actual.css).toBe(reference.css);
        expect(actual.js).toBe(reference.js);
        const asset = actual.files.find((file) => file.endsWith(".svg"));
        expect(asset).toBeDefined();
        expect(actual.css).toContain(`/assets/${asset}`);
      });
    }
  }
}

it("guards Less user-postprocessor output and retains imported dependencies and source maps", async () => {
  const root = fixture("less", true);
  const entry = '@import "./entry.less";';
  const authored = '@import "./values.less"; .authored { animation-timing-function: tea-test-curve; opacity: tea-sentinel(); color: @ink }';
  writeFileSync(join(root, "values.less"), "@ink: red;");
  writeFileSync(join(root, "entry.less"), authored);
  let calls = 0;
  let additionalDataCalls = 0;
  let functionCalls = 0;
  const config = await resolveConfig(
    {
      configFile: false,
      root,
      logLevel: "silent",
      css: {
        transformer: "lightningcss",
        devSourcemap: true,
        preprocessorOptions: {
          less: {
            additionalData(source: string) {
              additionalDataCalls++;
              return source;
            },
            plugins: [
              {
                install(less: { tree: { Dimension: new (value: number) => unknown } }, manager: { addPostProcessor(processor: { process(css: string): string }, priority: number): void }, functions: { add(name: string, fn: () => unknown): void }) {
                  functions.add("tea-sentinel", () => {
                    functionCalls++;
                    return new less.tree.Dimension(0.25);
                  });
                  manager.addPostProcessor(
                    {
                      process(css) {
                        calls++;
                        return css.replaceAll("tea-test-curve", calculated);
                      },
                    },
                    Number.POSITIVE_INFINITY,
                  );
                },
              },
            ],
          },
        },
      },
      plugins: pluginTeacss({ presets: [], content: { filesystem: [] } }),
    },
    "serve",
  );
  const result = await preprocessCSS(entry, join(root, "entry.css"), config);
  expect(calls).toBe(1);
  expect(additionalDataCalls).toBe(1);
  expect(functionCalls).toBe(1);
  expect(result.code.replaceAll(/\s+/g, "")).toContain(expected);
  expect([...(result.deps ?? [])]).toContain(join(root, "entry.less"));
  expect([...(result.deps ?? [])]).toContain(join(root, "values.less"));
  const map = typeof result.map === "string" ? JSON.parse(result.map) : result.map;
  expect(map?.sources.some((path: string) => path.endsWith("entry.less"))).toBe(true);
  expect(map?.mappings.length).toBeGreaterThan(0);
});

it("retains direct Less source positions after guarding a compressed declaration", async () => {
  const root = fixture("less", false);
  const authored = `@curve: ~"${calculated}";\n.authored { animation-timing-function: @curve; }\n.after { opacity: .4; }\n.tail { opacity: .6; }`;
  writeFileSync(join(root, "entry.less"), authored);
  const config = await resolveConfig(
    {
      configFile: false,
      root,
      logLevel: "silent",
      css: { transformer: "lightningcss", devSourcemap: true, preprocessorOptions: { less: { compress: true } } },
      plugins: pluginTeacss({ presets: [], content: { filesystem: [] } }),
    },
    "serve",
  );
  const result = await preprocessCSS(authored, join(root, "entry.less"), config);
  expect(result.code.replaceAll(/\s+/g, "")).toContain(expected);
  const map = typeof result.map === "string" ? JSON.parse(result.map) : result.map;
  const baselineConfig = await resolveConfig({ configFile: false, root, logLevel: "silent", css: { transformer: "lightningcss", devSourcemap: true, preprocessorOptions: { less: { compress: true } } } }, "serve");
  const baseline = await preprocessCSS(authored, join(root, "entry.less"), baselineConfig);
  const baselineMap = typeof baseline.map === "string" ? JSON.parse(baseline.map) : baseline.map;
  expect(map?.sources).toEqual(baselineMap?.sources);
  expect(map?.sourcesContent).toEqual(baselineMap?.sourcesContent);
  const decoded = remapping(map!, () => null, { decodedMappings: true });
  const line = result.code.slice(0, result.code.indexOf(".after")).split("\n").length - 1;
  expect(decoded.mappings[line]).toContainEqual([0, 0, 2, 0]);
});

it("captures native Sass compiler output once while preserving hooks, dependencies and rebuilds", async () => {
  const root = fixture("scss", true);
  const entry = '@import "./entry.scss";';
  const authored = '@use "./values"; @use "virtual:tokens"; .authored { animation-timing-function: tea-curve(); color: values.$ink; opacity: tokens.$opacity; }';
  writeFileSync(join(root, "entry.scss"), authored);
  writeFileSync(join(root, "_values.scss"), "$ink: red;");
  let additionalDataCalls = 0;
  let functionCalls = 0;
  let canonicalizeCalls = 0;
  let loadCalls = 0;
  let curve = calculated;
  const config = await resolveConfig(
    {
      configFile: false,
      root,
      logLevel: "silent",
      css: {
        transformer: "lightningcss",
        devSourcemap: true,
        preprocessorOptions: {
          scss: {
            additionalData(source: string) {
              additionalDataCalls++;
              return source;
            },
            functions: {
              "tea-curve()"() {
                functionCalls++;
                return new SassString(curve, { quotes: false });
              },
            },
            importers: [
              {
                canonicalize(url: string) {
                  if (url !== "virtual:tokens") return null;
                  canonicalizeCalls++;
                  return new URL("virtual:tokens");
                },
                load() {
                  loadCalls++;
                  return { contents: "$opacity: .25;", syntax: "scss" };
                },
              },
            ],
          },
        },
      },
      plugins: pluginTeacss({ presets: [], content: { filesystem: [] } }),
    },
    "serve",
  );
  for (const [index, output] of [expected, "cubic-bezier(1,-2,1,3)"].entries()) {
    if (index === 1) {
      curve = "cubic-bezier(calc(2),-2,calc(2),3)";
      writeFileSync(join(root, "_values.scss"), "$ink: blue;");
    }
    const result = await preprocessCSS(entry, join(root, "entry.css"), config);
    expect(result.code.replaceAll(/\s+/g, "")).toContain(output);
    expect(result.code).toContain(index === 0 ? "color: red" : "color: #00f");
    expect(result.code).toContain("opacity: .25");
    expect(additionalDataCalls).toBe(index + 1);
    expect(functionCalls).toBe(index + 1);
    expect(canonicalizeCalls).toBe(index + 1);
    expect(loadCalls).toBe(index + 1);
    expect([...(result.deps ?? [])]).toEqual(expect.arrayContaining([join(root, "entry.scss"), join(root, "_values.scss")]));
  }
});

it("retains direct Sass source positions after a compressed compiler-emitted calculation", async () => {
  const root = fixture("scss", false);
  const authored = `@use "sass:string";\n$curve: string.unquote("${calculated}");\n.authored { animation-timing-function: #{$curve}; }\n.after { opacity: .4; }\n.tail { opacity: .6; }`;
  const filename = join(root, "entry.scss");
  writeFileSync(filename, authored);
  const options = {
    configFile: false as const,
    root,
    logLevel: "silent" as const,
    css: { transformer: "lightningcss" as const, devSourcemap: true, preprocessorOptions: { scss: { style: "compressed" as const, sourceMapIncludeSources: true } } },
  };
  const baselineConfig = await resolveConfig(options, "serve");
  const baseline = await preprocessCSS(authored, filename, baselineConfig);
  const config = await resolveConfig({ ...options, plugins: pluginTeacss({ presets: [], content: { filesystem: [] } }) }, "serve");
  const result = await preprocessCSS(authored, filename, config);
  expect(result.code.replaceAll(/\s+/g, "")).toContain(expected);
  const map = typeof result.map === "string" ? JSON.parse(result.map) : result.map;
  const baselineMap = typeof baseline.map === "string" ? JSON.parse(baseline.map) : baseline.map;
  expect(map).toEqual(baselineMap);
  expect(map?.sourcesContent).toContain(authored);
  const decoded = remapping(map!, () => null, { decodedMappings: true });
  const line = result.code.slice(0, result.code.indexOf(".after")).split("\n").length - 1;
  expect(decoded.mappings[line]).toContainEqual([0, 0, 3, 0]);
});
