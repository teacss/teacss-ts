// Persistent browser checks for Standard's string, condition and merge boundaries.
import { cn } from "@teacss/classes";
import { createGenerator, type TeacssPluginContext } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { presetStandard, transformerCompileClass } from "../src";

const important = 'content:["!important"]!@::before';
const invalidContainer = "d:block@container-sm/not";
const validContainer = "d:block@container-sm/sidebar";
const animations = ["animation-composition:add animation:spin animation-play:paused", "animation:spin animation-composition:add animation-play:paused", "animation-composition:accumulate animation:spin animation-play:paused"];
const sources = [String.raw`const classes = ":css: content:[\"hello\"]@::before";`, String.raw`const classes = ":css: content:['\\2192']@::before";`, String.raw`<div className=":css: content:['\2192']@::before" />`];
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

interface EasingCase {
  value: string;
  support: "required" | "draft" | "invalid";
  samples?: number[];
}
const easings: EasingCase[] = [
  { value: "linear", support: "required", samples: [0, 0.25, 0.5, 1] },
  { value: "linear(0)", support: "draft", samples: [0, 0, 0, 0] },
  { value: "linear(0.5)", support: "draft", samples: [0.5, 0.5, 0.5, 0.5] },
  { value: "linear(0 50%)", support: "draft", samples: [0, 0, 0, 0] },
  { value: "linear(0 0% 100%)", support: "draft", samples: [0, 0, 0, 0] },
  { value: "linear(0, 0)", support: "required", samples: [0, 0, 0, 0] },
  { value: "linear(0.5, 0.5)", support: "required", samples: [0.5, 0.5, 0.5, 0.5] },
  { value: "linear(0, 1)", support: "required", samples: [0, 0.25, 0.5, 1] },
  { value: "linear()", support: "invalid" },
  { value: "linear(0,)", support: "invalid" },
  { value: "linear(0%)", support: "invalid" },
];
const easingTokens = (value: string) => ["animation", "transition"].map((prefix) => `${prefix}-timing:[${value.replaceAll(" ", "_")}]`);

function checkRegressions(rejected: boolean, easingCases: EasingCase[]) {
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const style = (id: string, pseudo?: string) => getComputedStyle(document.getElementById(id)!, pseudo);
  check("important string beats ordinary content", style("important", "::before").content, '"!important"');
  check("reserved container name rejected", rejected, true);
  check("invalid named query cannot activate anonymous container", style("invalid").display, "inline");
  check("valid named query activates", style("valid").display, "block");
  for (const [index, expected] of ["hello", "→", "→"].entries()) check(`compiled source ${index}`, style(`compiled-${index}`, "::before").content, `"${expected}"`);
  for (const [index, expected] of ["add", "add", "accumulate"].entries()) {
    check(`animation ${index} retains composition`, style(`animation-${index}`).animationComposition, expected);
    check(`animation ${index} keeps underlying transform`, new DOMMatrixReadOnly(style(`animation-${index}`).transform).m41, 40);
  }
  const observations: Record<string, unknown>[] = [];
  for (const [index, entry] of easingCases.entries()) {
    const authored = document.createElement("div");
    document.body.append(authored);
    const support: boolean[] = [];
    const computed: string[] = [];
    for (const property of ["animation-timing-function", "transition-timing-function"]) {
      const supported = CSS.supports(property, entry.value);
      support.push(supported);
      if (entry.support !== "draft") check(`${entry.value} ${property} support`, supported, entry.support === "required");
      authored.style.setProperty(property, "ease-in");
      authored.style.setProperty(property, entry.value);
      check(`${entry.value} ${property} assignment agrees with supports`, authored.style.getPropertyValue(property) !== "ease-in", supported);
      // Compare generated CSS with a native declaration, including the initial
      // value when unsupported. No dependency on browser serialization spelling.
      if (!supported) authored.style.removeProperty(property);
      const generatedValue = style(`easing-${index}`).getPropertyValue(property);
      computed.push(generatedValue);
      check(`${entry.value} generated ${property}`, generatedValue, getComputedStyle(authored).getPropertyValue(property));
    }
    check(`${entry.value} animation and transition support agree`, support[0], support[1]);
    let errorName: string | undefined;
    let samples: number[] | undefined;
    let animation: Animation | undefined;
    try {
      animation = authored.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1000, fill: "both", easing: entry.value });
      animation.pause();
      samples = [0, 250, 500, 1000].map((time) => {
        animation!.currentTime = time;
        return Number(getComputedStyle(authored).opacity);
      });
    } catch (error) {
      errorName = error instanceof Error ? error.name : String(error);
    } finally {
      animation?.cancel();
      authored.remove();
    }
    check(`${entry.value} Web Animations acceptance agrees with CSS`, errorName, support[0] ? undefined : "TypeError");
    if (support[0]) check(`${entry.value} sampled output`, JSON.stringify(samples), JSON.stringify(entry.samples));
    // Record current support without treating a future implementation of the
    // draft as a regression. Its constant-output semantics must still pass.
    observations.push({ value: entry.value, support, computed, samples, errorName });
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results, observations };
  (window as typeof window & { regressionResult: unknown }).regressionResult = report;
  document.getElementById("results")!.textContent = JSON.stringify(report, null, 2);
}

const pages = new Map<string, string>();
for (const outputToCssLayers of [false, true]) {
  for (const optimized of [false, true]) {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })], outputToCssLayers });
    const timingTokens = easings.filter((entry) => entry.support !== "invalid").flatMap((entry) => easingTokens(entry.value));
    const tokens = new Set([important, invalidContainer, validContainer, ...animations.flatMap((input) => cn(input).split(" ")), ...timingTokens]);
    const compiled: string[] = [];
    const transformer = transformerCompileClass();
    for (const [index, source] of sources.entries()) {
      const text = new MagicString(source);
      await transformer.transform(text, `/src/repro-${index}.tsx`, { generator, tokens, invalidate() {} } as unknown as TeacssPluginContext);
      compiled.push(text.toString().match(/css-[\w-]+/)![0]);
    }
    const generated = await generator.generate(tokens);
    for (const token of timingTokens) if (!generated.matched.has(token)) throw new Error(`Missing easing utility: ${token}`);
    const css = optimized ? transform({ filename: "regressions.css", code: Buffer.from(generated.css), minify: true }).code.toString() : generated.css;
    const route = `/?layers=${Number(outputToCssLayers)}&optimized=${Number(optimized)}`;
    pages.set(
      route,
      `<!doctype html><html><meta charset="utf-8"><title>Standard boundary regressions</title><style>${css}
html{font-size:16px}#important::before{content:"fallback"}.anonymous{container-type:inline-size;width:200px}.named{container:sidebar/inline-size;width:600px}.animation{transform:translateX(40px)}
</style><div id="important" class="${escape(important)}"></div><div class="anonymous"><span id="invalid" class="${invalidContainer}">Invalid</span></div><div class="named"><span id="valid" class="${validContainer}">Valid</span></div>
${compiled.map((name, index) => `<div id="compiled-${index}" class="${name}"></div>`).join("")}
${animations.map((input, index) => `<div id="animation-${index}" class="animation ${cn(input)}"></div>`).join("")}
${easings.map((entry, index) => `<div id="easing-${index}" class="${escape(easingTokens(entry.value).join(" "))}"></div>`).join("")}
<pre id="results"></pre><script>(${checkRegressions.toString()})(${!generated.matched.has(invalidContainer)}, ${JSON.stringify(easings)});</script></html>`,
    );
  }
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(`${new URL(request.url).pathname}${new URL(request.url).search}`) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(JSON.stringify({ teacssBrowserFixture: "regressions", url: server.url.href, routes: [...pages.keys()] }));
