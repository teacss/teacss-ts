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

function checkRegressions(rejected: boolean) {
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
  const report = { passed: results.every((result) => result.passed), count: results.length, results };
  (window as typeof window & { regressionResult: unknown }).regressionResult = report;
  document.getElementById("results")!.textContent = JSON.stringify(report, null, 2);
}

const pages = new Map<string, string>();
for (const outputToCssLayers of [false, true]) {
  for (const optimized of [false, true]) {
    const generator = await createGenerator({ presets: [presetStandard({ preflight: false })], outputToCssLayers });
    const tokens = new Set([important, invalidContainer, validContainer, ...animations.flatMap((input) => cn(input).split(" "))]);
    const compiled: string[] = [];
    const transformer = transformerCompileClass();
    for (const [index, source] of sources.entries()) {
      const text = new MagicString(source);
      await transformer.transform(text, `/src/repro-${index}.tsx`, { generator, tokens, invalidate() {} } as unknown as TeacssPluginContext);
      compiled.push(text.toString().match(/css-[\w-]+/)![0]);
    }
    const generated = await generator.generate(tokens);
    const css = optimized ? transform({ filename: "regressions.css", code: Buffer.from(generated.css), minify: true }).code.toString() : generated.css;
    const route = `/?layers=${Number(outputToCssLayers)}&optimized=${Number(optimized)}`;
    pages.set(
      route,
      `<!doctype html><html><meta charset="utf-8"><title>Standard boundary regressions</title><style>${css}
html{font-size:16px}#important::before{content:"fallback"}.anonymous{container-type:inline-size;width:200px}.named{container:sidebar/inline-size;width:600px}.animation{transform:translateX(40px)}
</style><div id="important" class="${escape(important)}"></div><div class="anonymous"><span id="invalid" class="${invalidContainer}">Invalid</span></div><div class="named"><span id="valid" class="${validContainer}">Valid</span></div>
${compiled.map((name, index) => `<div id="compiled-${index}" class="${name}"></div>`).join("")}
${animations.map((input, index) => `<div id="animation-${index}" class="animation ${cn(input)}"></div>`).join("")}
<pre id="results"></pre><script>(${checkRegressions.toString()})(${!generated.matched.has(invalidContainer)});</script></html>`,
    );
  }
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(`${new URL(request.url).pathname}${new URL(request.url).search}`) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(JSON.stringify({ teacssBrowserFixture: "regressions", url: server.url.href, routes: [...pages.keys()] }));
