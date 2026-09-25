/**
 * bun packages-presets/preset-standard/bench/language.bench.ts [--serve]
 * Compare /baseline and /language on the same browser and machine. Each page
 * exposes window.runLanguageBenchmark(); measurements exclude paint.
 */
import { cpus } from "node:os";
import { gzipSync } from "node:zlib";
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

const fixture = { elements: 1_000, paddingValues: 64, warmup: 5, samples: 30 };
const generator = await createGenerator({ presets: [presetStandard({ preflight: false })] });
const pages = new Map<string, string>();
const payloads = [];

function browserBenchmark(config: typeof fixture, language: boolean) {
  const elements = [...document.querySelectorAll<HTMLElement>("[data-probe]")];
  const root = document.documentElement;
  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const validate = (selected: boolean) => {
    for (const [index, element] of elements.entries()) {
      const active = language && selected;
      const style = getComputedStyle(element);
      const padding = `${(index % config.paddingValues) + (active ? 2 : 1)}px`;
      const color = active ? "rgb(4, 5, 6)" : "rgb(1, 2, 3)";
      const opacity = active ? "0.4" : "0.8";
      if (style.paddingTop !== padding || style.color !== color || style.opacity !== opacity) throw new Error(`Unexpected styles for element ${index}: ${style.paddingTop}, ${style.color}, ${style.opacity}`);
    }
  };
  const run = async () => {
    if (elements.length !== config.elements) throw new Error("Unexpected element count");
    root.lang = "en";
    validate(false);
    const samples: number[] = [];
    let sink = 0;
    for (let index = 0; index < config.warmup + config.samples; index++) {
      await frame();
      const selected = index % 2 === 0;
      const start = performance.now();
      root.lang = selected ? "zh-HK" : "en";
      for (const element of elements) {
        const style = getComputedStyle(element);
        sink += style.paddingTop.length + style.color.length + style.opacity.length;
      }
      const elapsed = performance.now() - start;
      if (index >= config.warmup) samples.push(elapsed);
      validate(selected);
    }
    const sorted = [...samples].sort((a, b) => a - b);
    const middle = Math.floor(sorted.length / 2);
    const result = {
      userAgent: navigator.userAgent,
      fixture: config,
      language,
      viewport: { width: innerWidth, height: innerHeight, devicePixelRatio },
      measured: "root lang mutation plus computed paddingTop/color/opacity reads for all 1,000 elements; correctness checks outside measured interval; excludes paint",
      medianMs: (sorted[middle - 1] + sorted[middle]) / 2,
      samplesMs: samples,
      sink,
    };
    document.getElementById("results")!.textContent = JSON.stringify(result, null, 2);
    return result;
  };
  document.getElementById("run")!.addEventListener("click", () => void run());
  return run;
}

for (const language of [false, true]) {
  const markup = Array.from({ length: fixture.elements }, (_, index) => {
    const padding = index % fixture.paddingValues;
    const classes = `p:${padding + 1}px opacity:80 text-color:[rgb(1_2_3)]${language ? ` p:${padding + 2}px@lang-zh-HK opacity:40@lang-zh-HK text-color:[rgb(4_5_6)]@lang-zh-HK` : ""}`;
    return `<span data-probe="${index}" class="${classes}">${index}</span>`;
  }).join("");
  const raw = (await generator.generate(markup, { minify: false, preflights: false, safelist: false })).css;
  const optimized = transform({ filename: "language-benchmark.css", code: Buffer.from(raw), minify: true }).code;
  const path = language ? "/language" : "/baseline";
  payloads.push({ path, rawBytes: Buffer.byteLength(raw), rawGzipBytes: gzipSync(raw).byteLength, optimizedBytes: optimized.byteLength, optimizedGzipBytes: gzipSync(optimized).byteLength });
  pages.set(
    path,
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>TeaCSS language benchmark</title><style>${optimized}#fixture{display:grid;grid-template-columns:repeat(20,minmax(0,1fr));font-family:monospace}#fixture span{display:block}#results{white-space:pre-wrap}</style><h1>${path} benchmark</h1><button id="run">Run browser benchmark</button><pre id="results">Ready</pre><main id="fixture">${markup}</main><script>window.runLanguageBenchmark=(${browserBenchmark.toString()})(${JSON.stringify(fixture)},${language});</script></html>`,
  );
}
const report = {
  fixture,
  environment: { bun: Bun.version, cpu: cpus()[0]?.model, packageVersion: (await Bun.file(new URL("../package.json", import.meta.url)).json()).version },
  css: payloads,
  comparison: "baseline has 66 unconditional rules; language adds 66 zh-HK conditions to the same 1,000-element structure; browser timings use LightningCSS-minified CSS",
};
console.log(JSON.stringify(report, null, 2));
if (Bun.argv.includes("--serve")) {
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      return new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } });
    },
  });
  console.log(`Language benchmark: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
}
