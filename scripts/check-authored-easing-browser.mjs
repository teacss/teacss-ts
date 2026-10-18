#!/usr/bin/env node
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, firefox, webkit } from "playwright";
import { build } from "vite";
import { pluginTeacss as rsbuildTeacss } from "../packages-integrations/rsbuild/dist/index.js";
import { pluginTeacss as viteTeacss } from "../packages-integrations/vite/dist/index.js";
import { launchOptions } from "./lib/browser-launch.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, ".cache/browser-checks");
await mkdir(output, { recursive: true });
const directory = await mkdtemp(join(output, "authored-easing-"));
const rsbuildRequire = createRequire(new URL("../packages-integrations/rsbuild/package.json", import.meta.url));
const { createRsbuild } = await import(rsbuildRequire.resolve("@rsbuild/core"));
const curve = "cubic-bezier(calc(-1),-2,calc(-1),3)";
const identity = "cubic-bezier(calc(-1),0,calc(2),1)";
const invalid = "cubic-bezier(-1,-2,2,3)";
const authored = `#authored{animation-timing-function:${curve};transition:opacity 1s ${curve}}#identity{animation-timing-function:${identity}}#invalid{animation-timing-function:${invalid};transition-timing-function:${invalid}}`;
const report = { passed: false, builds: [], engines: [] };

async function cssFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (await Promise.all(entries.map(async (entry) => (entry.isDirectory() ? cssFiles(join(directory, entry.name)) : entry.name.endsWith(".css") ? [await readFile(join(directory, entry.name), "utf8")] : [])))).flat();
}

function preprocessorSource(css, language) {
  if (language === "scss") {
    return `@use "sass:string";$curve:string.unquote("${curve}");$identity:string.unquote("${identity}");${css.replaceAll(curve, "#{$curve}").replaceAll(identity, "#{$identity}")}`;
  }
  if (language === "less") {
    return `@curve:~"${curve}";@identity:~"${identity}";${css.replaceAll(curve, "@curve").replaceAll(identity, "@identity")}`;
  }
  return css;
}

async function fixture({ name, host, transformer, imported = false, minify, nativeLoader = true, language = "css" }) {
  const project = join(directory, name);
  await mkdir(project);
  await writeFile(join(project, "index.html"), '<script type="module" src="/main.js"></script>');
  const entry = imported ? "entry.css" : `entry.${language}`;
  await writeFile(join(project, "main.js"), `import "./${entry}";import styles from "./curves.module.${language}";console.log(styles);`);
  await writeFile(join(project, entry), imported ? `@import "./child.${language}";` : preprocessorSource(authored, language));
  await writeFile(join(project, `child.${language}`), preprocessorSource(authored, language));
  await writeFile(join(project, `curves.module.${language}`), preprocessorSource(`.moduleCurve{animation-timing-function:${curve}}`, language));
  if (host === "vite") {
    await build({
      configFile: false,
      root: project,
      logLevel: "silent",
      css: { transformer, lightningcss: { cssModules: { pattern: "tea_[local]" } }, modules: { generateScopedName: "tea_[local]" } },
      build: { cssMinify: minify ? "lightningcss" : false, minify: false },
      plugins: viteTeacss({ presets: [], content: { filesystem: [] } }),
    });
  } else {
    const rsbuild = await createRsbuild({
      cwd: project,
      rsbuildConfig: {
        mode: "production",
        source: { entry: { main: join(project, "main.js") } },
        output: { distPath: { root: join(project, "dist") }, minify, cssModules: { localIdentName: "tea_[local]" } },
        tools: { lightningcssLoader: nativeLoader ? {} : false },
        plugins: [rsbuildTeacss({ apply: false, optimize: false })],
        logLevel: "silent",
      },
    });
    await rsbuild.build();
  }
  return { name, css: (await cssFiles(join(project, "dist"))).join("\n") };
}

try {
  const fixtures = [];
  const configurations = [
    ...[false, true].map((minify) => ({ name: `vite-native-direct-${minify}`, host: "vite", transformer: "lightningcss", minify })),
    { name: "vite-postcss-import-minified", host: "vite", transformer: "postcss", imported: true, minify: true },
    // These assert the same correct semantics as every other path. A host
    // limitation must remain a failing regression, never an accepted result.
    ...[false, true].map((minify) => ({ name: `vite-native-import-${minify}`, host: "vite", transformer: "lightningcss", imported: true, minify })),
    ...["scss", "less"].flatMap((language) =>
      [false, true].flatMap((imported) =>
        [false, true].map((minify) => ({
          name: `vite-native-${language}-${imported ? "import" : "direct"}-${minify}`,
          host: "vite",
          transformer: "lightningcss",
          language,
          imported,
          minify,
        })),
      ),
    ),
    ...[false, true].map((minify) => ({ name: `rsbuild-native-import-${minify}`, host: "rsbuild", imported: true, minify })),
    { name: "rsbuild-minifier-import", host: "rsbuild", imported: true, minify: true, nativeLoader: false },
  ];
  for (const configuration of configurations) {
    try {
      const built = await fixture(configuration);
      fixtures.push(built);
      report.builds.push({ ...configuration, passed: true });
      console.log(`authored easing: built ${configuration.name}`);
    } catch (error) {
      report.builds.push({ ...configuration, passed: false, error: error.stack ?? String(error) });
      console.error(`authored easing: ${configuration.name}: ${error.message}`);
    }
  }

  for (const engine of [chromium, firefox, webkit]) {
    const result = { name: engine.name(), passed: false, fixtures: [] };
    report.engines.push(result);
    let browser;
    try {
      browser = await engine.launch(launchOptions(engine, { headless: true }));
      result.version = browser.version();
      const page = await browser.newPage();
      for (const built of fixtures) {
        try {
          await page.setContent('<div id="authored"></div><div id="identity"></div><div id="invalid"></div><div id="module" class="tea_moduleCurve"></div>');
          await page.addStyleTag({ content: built.css });
          const assertions = await page.evaluate(async () => {
            const results = [];
            const check = (name, passed, actual, expected) => results.push({ name, passed, actual, expected });
            const times = [0, 15.625, 125, 421.875, 1000];
            const expected = [0, -0.40625, 0.5, 1.40625, 1];
            async function samples(id, property, times, expected) {
              const element = document.getElementById(id);
              const easing = getComputedStyle(element)[property];
              const animation = element.animate([{ transform: "translateX(0px)" }, { transform: "translateX(100px)" }], { duration: 1000, easing, fill: "both" });
              animation.pause();
              await animation.ready;
              for (let index = 0; index < times.length; index++) {
                animation.currentTime = times[index];
                const actual = new DOMMatrixReadOnly(getComputedStyle(element).transform).m41 / 100;
                check(`${id} ${property} at ${times[index]}ms (${easing})`, Math.abs(actual - expected[index]) < 0.00001, actual, expected[index]);
              }
              animation.cancel();
            }
            await samples("authored", "animationTimingFunction", times, expected);
            await samples("authored", "transitionTimingFunction", times, expected);
            await samples("module", "animationTimingFunction", times, expected);
            await samples("identity", "animationTimingFunction", [0, 250, 500, 1000], [0, 0.25, 0.5, 1]);
            for (const property of ["animationTimingFunction", "transitionTimingFunction"]) {
              const actual = getComputedStyle(document.getElementById("invalid"))[property];
              check(`invalid literal ${property}`, actual === "ease", actual, "ease");
            }
            return results;
          });
          const failures = assertions.filter((assertion) => !assertion.passed);
          result.fixtures.push({ name: built.name, passed: failures.length === 0, assertions });
          console.log(`authored easing: ${result.name} ${result.version}: ${built.name}: ${assertions.length - failures.length}/${assertions.length} passed`);
        } catch (error) {
          result.fixtures.push({ name: built.name, passed: false, error: error.stack ?? String(error) });
          console.error(`authored easing: ${result.name} ${built.name}: ${error.message}`);
        }
      }
      result.passed = result.fixtures.length === configurations.length && result.fixtures.every((fixture) => fixture.passed);
      result.assertions = result.fixtures.reduce((count, fixture) => count + (fixture.assertions?.length ?? 0), 0);
      result.failures = result.fixtures.reduce((count, fixture) => count + (fixture.assertions?.filter((assertion) => !assertion.passed).length ?? 1), 0);
    } catch (error) {
      result.error = error.stack ?? String(error);
      console.error(`authored easing: ${result.name}: ${error.message}`);
    } finally {
      try {
        await browser?.close();
      } catch (error) {
        result.passed = false;
        result.closeError = error.stack ?? String(error);
      }
    }
  }
  report.passed = report.builds.every((build) => build.passed) && report.engines.length === 3 && report.engines.every((engine) => engine.passed);
} finally {
  await writeFile(join(output, "authored-easing-report.json"), `${JSON.stringify(report, null, 2)}\n`);
  await rm(directory, { recursive: true, force: true });
}
if (!report.passed) process.exitCode = 1;
