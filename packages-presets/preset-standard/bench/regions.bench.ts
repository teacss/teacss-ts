/**
 * bun packages-presets/preset-standard/bench/regions.bench.ts [--serve]
 * --serve exposes an interactive browser benchmark; run it in each target engine.
 * Results include mutation and computed-style flushes, not paint or presentation.
 */
import { cpus } from "node:os";
import { gzipSync } from "node:zlib";
import { createGenerator } from "@teacss/core";
import { presetStandard, type Theme } from "../src";
import { COLOR_STEPS } from "../src/role-palettes";

const serve = Bun.argv.includes("--serve");
const fixture = { palettes: 4, modes: ["light", "dark", "contrast"], variables: 24, elements: 1_000, regions: 20, warmup: 5, samples: 30 };

function color(theme: number, mode: number, variable: number): string {
  return `rgb(${(theme * 47 + mode * 31 + variable * 7) % 256}, ${(theme * 29 + mode * 59 + variable * 11) % 256}, ${(theme * 71 + mode * 17 + variable * 13) % 256})`;
}

const physical = (mode: number) => Object.fromEntries(Array.from({ length: fixture.palettes }, (_, index) => [`t${index}`, Object.fromEntries(COLOR_STEPS.map((step, i) => [step, color(index + 1, mode, i)]))]));
const theme: Theme = {
  defaultMode: "light",
  colors: { ...physical(0), primary: Object.fromEntries(COLOR_STEPS.map((step) => [step, `var(--color-t0-${step})`])) },
  semanticColors: Object.fromEntries(Array.from({ length: fixture.variables }, (_, index) => [`slot${index}`, `var(--color-primary-${COLOR_STEPS[index % 12]})`])),
  modes: { dark: { colors: physical(1) }, contrast: { colors: physical(2) } },
  rolePalettes: { primary: Array.from({ length: fixture.palettes }, (_, index) => `t${index}`) },
};
const utilities = (index: number) => `text-color:$color-slot${index % fixture.variables} bg-color:$color-slot${(index + 1) % fixture.variables} outline-color:$color-slot${(index + 2) % fixture.variables} opacity:40@dark opacity:80@light`;

function markup(local: boolean): string {
  const perRegion = fixture.elements / fixture.regions;
  return Array.from({ length: fixture.regions }, (_, region) => {
    const start = region * perRegion;
    const themeIndex = region % fixture.palettes;
    const children = Array.from({ length: perRegion - 1 }, (_, child) => {
      const index = start + child + 1;
      return `<span data-probe="${index}" class="${utilities(index)}">${index}</span>`;
    }).join("");
    return `<section data-region="${region}" data-probe="${start}"${local ? ` data-css-primary="t${themeIndex}"` : ""} class="${utilities(start)}">${start}${children}</section>`;
  }).join("");
}

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return (sorted[middle - 1] + sorted[middle]) / 2;
}

const input = markup(true);
const generator = await createGenerator({
  presets: [presetStandard({ preflight: true })],
  configResolved(config) {
    // Isolate this fixture's color dependencies from preset defaults.
    config.theme = theme;
  },
});
const generate = () => generator.generate(input, { minify: true, preflights: true, safelist: false });
for (let index = 0; index < fixture.warmup; index++) (await generate()).css;
const samples: number[] = [];
let css = "";
for (let index = 0; index < fixture.samples; index++) {
  const start = Bun.nanoseconds();
  css = (await generate()).css;
  samples.push((Bun.nanoseconds() - start) / 1e6);
}
const report = {
  fixture,
  environment: { bun: Bun.version, cpu: cpus()[0]?.model, packageVersion: (await Bun.file(new URL("../package.json", import.meta.url)).json()).version },
  css: { bytes: Buffer.byteLength(css), gzipBytes: gzipSync(css).byteLength },
  generation: { medianMs: median(samples), samplesMs: samples },
};
console.log(JSON.stringify(report, null, 2));

function browserBenchmark(config: typeof fixture, expectedColor: typeof color) {
  const fixtureRoot = document.getElementById("fixture")!;
  const output = document.getElementById("results")!;
  const root = document.documentElement;
  const modes = config.modes;
  const medianMs = (samples: number[]) => {
    const sorted = [...samples].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    return (sorted[middle - 1] + sorted[middle]) / 2;
  };
  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const setTheme = (element: Element, index: number) => {
    element.setAttribute("data-css-primary", `t${index}`);
  };
  const setMode = (index: number) => {
    root.setAttribute("data-css-mode", modes[index]);
  };
  const install = (local: boolean) => {
    fixtureRoot.innerHTML = document.getElementById(local ? "local" : "flat")!.innerHTML;
    setTheme(root, 0);
    setMode(0);
    return [...fixtureRoot.querySelectorAll<HTMLElement>("[data-probe]")];
  };
  const flush = (elements: HTMLElement[]) => {
    let size = 0;
    for (const element of elements) {
      const style = getComputedStyle(element);
      size += style.color.length + style.backgroundColor.length + style.outlineColor.length + style.opacity.length;
    }
    return size;
  };
  const validate = (elements: HTMLElement[], local: boolean, mode: number, localTheme = 0) => {
    for (const element of elements) {
      const index = Number(element.dataset.probe);
      const region = Math.floor(index / (config.elements / config.regions));
      const themeIndex = local ? (region === 0 ? localTheme : region % config.palettes) : 0;
      const style = getComputedStyle(element);
      const expected = expectedColor(themeIndex + 1, mode, (index % config.variables) % 12);
      if (style.color !== expected) throw new Error(`Invalid CSS for element ${index}, mode ${modes[mode]}: ${style.color} != ${expected}`);
      const opacity = mode === 0 ? "0.8" : mode === 1 ? "0.4" : "1";
      if (style.opacity !== opacity) throw new Error(`Invalid condition for element ${index}: ${style.opacity} != ${opacity}`);
    }
  };
  async function measure(name: string, local: boolean, localMutation: boolean) {
    const elements = install(local);
    if (elements.length !== config.elements) throw new Error("Unexpected fixture element count");
    validate(elements, local, 0);
    const firstRegion = elements[0];
    const values: number[] = [];
    let sink = 0;
    for (let index = 0; index < config.warmup + config.samples; index++) {
      await frame();
      const value = (index + 1) % (localMutation ? config.palettes : config.modes.length);
      const start = performance.now();
      if (localMutation) setTheme(firstRegion, value);
      else setMode(value);
      sink += flush(elements);
      const elapsed = performance.now() - start;
      if (index >= config.warmup) values.push(elapsed);
      // Keep correctness checks outside the measured interval; every sample
      // must produce the same computed color/mode in baseline and current CSS.
      validate(elements, local, localMutation ? 0 : value, localMutation ? value : 0);
    }
    return { name, medianMs: medianMs(values), samplesMs: values, sink };
  }
  const run = async () => {
    output.textContent = "Running…";
    try {
      const measurements = [];
      measurements.push(await measure("flat/root-mode-update", false, false));
      measurements.push(await measure("local-regions/root-mode-update", true, false));
      measurements.push(await measure("local-regions/local-palette-update", true, true));
      const result = { userAgent: navigator.userAgent, viewport: { width: innerWidth, height: innerHeight, devicePixelRatio }, fixture: config, measured: "marker mutation plus computed color/background/outline/opacity reads for every element; excludes paint", measurements };
      output.textContent = JSON.stringify(result, null, 2);
      return result;
    } catch (error) {
      output.textContent = String(error);
      throw error;
    }
  };
  document.getElementById("run")!.addEventListener("click", () => {
    void run();
  });
  return run;
}

if (serve) {
  const page = `<!doctype html><html><meta charset="utf-8"><title>TeaCSS region benchmark</title><style>${css}#fixture{display:grid;grid-template-columns:repeat(20,minmax(0,1fr))}#fixture span{display:block}#results{white-space:pre-wrap}</style><body><h1>TeaCSS ${report.environment.packageVersion} region benchmark</h1><button id="run">Run browser benchmark</button><pre id="results">Ready</pre><main id="fixture"></main><template id="flat">${markup(false)}</template><template id="local">${markup(true)}</template><script>window.runRegionsBenchmark=(${browserBenchmark.toString()})(${JSON.stringify(fixture)},${color.toString()});</script></body></html>`;
  const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: () => new Response(page, { headers: { "content-type": "text/html" } }) });
  console.log(`Region benchmark browser URL: ${server.url}`);
}
