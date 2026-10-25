// Persistent browser checks for Standard's string, condition and merge boundaries.
import { cn } from "@teacss/classes";
import { createGenerator, type TeacssPluginContext } from "@teacss/core";
import { transform } from "lightningcss";
import MagicString from "magic-string";
import { presetStandard } from "../src";

const important = 'content:["!important"]!@::before';
const invalidContainer = "d:block@container-sm/not";
const validContainer = "d:block@container-sm/sidebar";
const animations = ["animation-composition:add animation:spin animation-play:paused", "animation:spin animation-composition:add animation-play:paused", "animation-composition:accumulate animation:spin animation-play:paused"];
const sources = [String.raw`const classes = ":css: content:[\"hello\"]@::before";`, String.raw`const classes = ":css: content:['\\2192']@::before";`, String.raw`<div className=":css: content:['\2192']@::before" />`];
const escape = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");

interface EasingCase {
  value: string;
  generatedReference?: string;
  support: "required" | "draft" | "invalid";
  samples?: number[];
  times?: number[];
  variables?: Record<string, string>;
  // Firefox 155 parses these counts but fails to clamp them. Keep the
  // spec expectation in observations; do not pin its incorrect output.
  firefoxUnclampedCount?: boolean;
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
  { value: "steps(2)", support: "required", samples: [0, 0, 0.5, 1] },
  { value: "steps(2,start)", support: "required", samples: [0.5, 0.5, 1, 1] },
  { value: "steps(2,end)", support: "required", samples: [0, 0, 0.5, 1] },
  { value: "steps(2,jump-start)", support: "required", samples: [0.5, 0.5, 1, 1] },
  { value: "steps(2,jump-end)", support: "required", samples: [0, 0, 0.5, 1] },
  { value: "steps(2,jump-none)", support: "required", samples: [0, 0, 1, 1] },
  { value: "steps(2,jump-both)", support: "required", samples: [1 / 3, 1 / 3, 2 / 3, 1] },
  { value: "steps(4)", support: "required", times: [0, 249, 250, 251, 999, 1000], samples: [0, 0, 0.25, 0.25, 0.75, 1] },
  { value: String.raw`st\65ps(2)`, support: "required", samples: [0, 0, 0.5, 1] },
  { value: "steps(2/**/,/**/start)", support: "required", samples: [0.5, 0.5, 1, 1] },
  { value: "steps(2,var(--position))", support: "required", variables: { "--position": "jump-none" }, samples: [0, 0, 1, 1] },
  { value: "steps(var(--arguments))", support: "required", variables: { "--arguments": "2,start" }, samples: [0.5, 0.5, 1, 1] },
  { value: "steps(calc(1.5))", support: "required", samples: [0, 0, 0.5, 1] },
  { value: "steps(calc(0))", support: "required", samples: [0, 0, 0, 1], firefoxUnclampedCount: true },
  { value: "steps(calc(-2))", support: "required", samples: [0, 0, 0, 1], firefoxUnclampedCount: true },
  { value: "steps(calc(1),jump-none)", support: "draft", samples: [0, 0, 1, 1] },
  { value: "steps(calc(2px / 1px))", support: "draft", samples: [0, 0, 0.5, 1] },
  { value: "cubic-bezier(0,0,1,1)", support: "required", samples: [0, 0.25, 0.5, 1] },
  { value: String.raw`cubic-b\65zier(0,0,1,1)`, support: "required", samples: [0, 0.25, 0.5, 1] },
  { value: "cubic-bezier(0/**/,0,1,1)", support: "required", samples: [0, 0.25, 0.5, 1] },
  { value: "cubic-bezier(var(--points))", support: "required", variables: { "--points": "0,0,1,1" }, samples: [0, 0.25, 0.5, 1] },
  // x(t) = t³; t = 0, .25, .5, .75, 1 gives exact input/output pairs.
  { value: "cubic-bezier(0,-2,0,3)", support: "required", times: [0, 15.625, 125, 421.875, 1000], samples: [0, -0.40625, 0.5, 1.40625, 1] },
  { value: "cubic-bezier(calc(-1),0,calc(2),1)", generatedReference: "cubic-bezier(0,0,1,1)", support: "draft", samples: [0, 0.25, 0.5, 1] },
  { value: "cubic-bezier(calc(-1),-2,calc(-1),3)", generatedReference: "cubic-bezier(0,-2,0,3)", support: "draft", times: [0, 15.625, 125, 421.875, 1000], samples: [0, -0.40625, 0.5, 1.40625, 1] },
  { value: "cubic-bezier(min(-1,2),0,max(1,2),1)", generatedReference: "cubic-bezier(0,0,1,1)", support: "draft", samples: [0, 0.25, 0.5, 1] },
  { value: "cubic-bezier(calc(0px / 1px),0,1,1)", support: "draft", samples: [0, 0.25, 0.5, 1] },
  { value: "steps(1.0)", support: "invalid" },
  { value: "steps(1e0)", support: "invalid" },
  { value: "steps(0)", support: "invalid" },
  { value: "steps(1,jump-none)", support: "invalid" },
  { value: "steps(2,)", support: "invalid" },
  { value: "steps(2,var(--position,!))", support: "invalid" },
  { value: "cubic-bezier(var(--points,;))", support: "invalid" },
  { value: "steps(calc(2%))", support: "invalid" },
  { value: "steps(2,calc(1))", support: "invalid" },
  { value: "steps(1/**/0)", support: "invalid" },
  { value: String.raw`st\65/**/ps(2)`, support: "invalid" },
  { value: "cubic-bezier(-0.1,0,1,1)", support: "invalid" },
  { value: "cubic-bezier(0,0,1.1,1)", support: "invalid" },
  { value: "cubic-bezier(0%,0,1,1)", support: "invalid" },
  { value: "cubic-bezier(0,0,1)", support: "invalid" },
  { value: "cubic-bezier(0,0,1,1,)", support: "invalid" },
];
const easingTokens = (value: string) => ["animation", "transition"].map((prefix) => `${prefix}-timing:[${value.replaceAll(" ", "_")}]`);

function checkRegressions(rejected: boolean, easingCases: EasingCase[]) {
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  // Lightning CSS shortens jump-start to start; both are specified aliases.
  const canonicalEasing = (value: string) => value.replaceAll(", jump-start)", ", start)").replaceAll(", jump-end)", ")");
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
  const knownDiscrepancies: Record<string, unknown>[] = [];
  for (const [index, entry] of easingCases.entries()) {
    const authored = document.createElement("div");
    document.body.append(authored);
    for (const [name, value] of Object.entries(entry.variables ?? {})) {
      authored.style.setProperty(name, value);
      document.getElementById(`easing-${index}`)!.style.setProperty(name, value);
    }
    const reference = document.createElement("div");
    document.body.append(reference);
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
      // Range guards can make the spec-equivalent curve usable in engines
      // rejecting the original calculation. Keep the original syntax probe;
      // assert generated output against an independently authored reference.
      reference.style.setProperty(property, entry.generatedReference ?? "ease");
      const expected = entry.generatedReference ? getComputedStyle(reference).getPropertyValue(property) : getComputedStyle(authored).getPropertyValue(property);
      check(`${entry.value} generated ${property}`, canonicalEasing(generatedValue), canonicalEasing(expected));
      if (entry.generatedReference) {
        const generatedAnimation = reference.animate([{ transform: "translateX(0px)" }, { transform: "translateX(100px)" }], { duration: 1000, fill: "both", easing: generatedValue });
        try {
          generatedAnimation.pause();
          for (const [sampleIndex, time] of (entry.times ?? [0, 250, 500, 1000]).entries()) {
            generatedAnimation.currentTime = time;
            const actual = new DOMMatrixReadOnly(getComputedStyle(reference).transform).m41 / 100;
            check(`${entry.value} generated ${property} output at ${time}`, Math.abs(actual - entry.samples![sampleIndex]) < 0.00001, true);
          }
        } finally {
          generatedAnimation.cancel();
        }
      }
    }
    check(`${entry.value} animation and transition support agree`, support[0], support[1]);
    let errorName: string | undefined;
    let samples: number[] | undefined;
    let animation: Animation | undefined;
    try {
      // Web Animations does not resolve var(); CSS does. Sample its resolved
      // value for substitution cases and test the authored form separately.
      if (entry.variables) {
        let variableError: string | undefined;
        try {
          const unresolved = authored.animate([], { easing: entry.value });
          unresolved.cancel();
        } catch (error) {
          variableError = error instanceof Error ? error.name : String(error);
        }
        check(`${entry.value} unresolved Web Animations easing`, variableError, "TypeError");
      }
      const easing = entry.variables ? getComputedStyle(authored).animationTimingFunction : entry.value;
      animation = authored.animate([{ transform: "translateX(0px)" }, { transform: "translateX(100px)" }], { duration: 1000, fill: "both", easing });
      animation.pause();
      samples = (entry.times ?? [0, 250, 500, 1000]).map((time) => {
        animation!.currentTime = time;
        return new DOMMatrixReadOnly(getComputedStyle(authored).transform).m41 / 100;
      });
    } catch (error) {
      errorName = error instanceof Error ? error.name : String(error);
    } finally {
      animation?.cancel();
      authored.remove();
      reference.remove();
    }
    check(`${entry.value} Web Animations acceptance agrees with CSS`, errorName, support[0] ? undefined : "TypeError");
    // Matrix serialization differs in precision between engines. The tolerance
    // is 0.001px on the 100px animation and still detects clamping/step errors.
    const conforms = samples != null && samples.length === entry.samples?.length && samples.every((sample, index) => Math.abs(sample - entry.samples![index]) < 0.00001);
    if (support[0]) {
      if (entry.firefoxUnclampedCount && navigator.userAgent.includes("Firefox/") && !conforms) {
        knownDiscrepancies.push({ value: entry.value, issue: "Firefox does not clamp calculated step count", samples, expected: entry.samples });
      } else check(`${entry.value} sampled output`, conforms, true);
    }
    // Record current support without treating a future implementation of the
    // draft as a regression. Its specified output must still pass.
    observations.push({ value: entry.value, support, computed, samples, expectedSamples: entry.samples, conforms: support[0] ? conforms : undefined, errorName });
  }
  const report = { passed: results.every((result) => result.passed), count: results.length, results, observations, knownDiscrepancies };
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
    // The preset's own transformer: on the Rust engine it is the engine's compile-class transform,
    // so the browser checks the path users run. A standalone TS transformer would write into a
    // TypeScript generator's shortcuts, which the Rust engine's config view does not keep.
    const transformer = generator.config.transformers!.find((entry) => entry.name === "@teacss/transformer-compile-class")!;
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
