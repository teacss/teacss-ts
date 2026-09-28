// Run with Bun. Check window.ruleResult, then hover #hover and call
// window.runRuleHoverChecks(true); move away and call it again with false.
// Emulate reduced motion and call window.runRuleMotionChecks().
import { cn } from "@teacss/classes";
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

type Probe = readonly [id: string, tokens: string, properties: Record<string, string>];
const probes: Probe[] = [
  ["place-items", "place-items:center align-items:stretch", { "align-items": "stretch", "justify-items": "center" }],
  ["place-content", "place-content:center justify-content:space-between", { "align-content": "center", "justify-content": "space-between" }],
  ["gap", "gap:4 gap-column:normal", { "column-gap": "normal", "row-gap": "16px" }],
  ["gap-reversed", "gap-column:normal gap:4", { "column-gap": "16px", "row-gap": "16px" }],
  ["gap-variable", "gap:$gap gap-column:normal", { "column-gap": "normal", "row-gap": "12px" }],
  ["gap-global", "gap:initial gap-column:[7px]", { "column-gap": "7px", "row-gap": "normal" }],
  ["columns", "columns:3 column-count:auto", { "column-count": "auto" }],
  ["overflow", "overflow:[hidden] overflow-x:scroll", { "overflow-x": "scroll", "overflow-y": "hidden" }],
  ["overscroll", "overscroll-behavior:[none] overscroll-behavior-x:contain", { "overscroll-behavior-x": "contain", "overscroll-behavior-y": "none" }],
  ["white-space", "white-space:[pre-wrap] white-space-collapse:collapse", { "white-space-collapse": "collapse" }],
  ["text-wrap", "text-wrap:[balance] text-wrap-mode:nowrap", { "text-wrap-mode": "nowrap", "text-wrap-style": "balance" }],
  ["text-emphasis", "text-emphasis:[filled_red] text-emphasis-style:open", { "text-emphasis-style": "open", "text-emphasis-color": "rgb(255, 0, 0)" }],
  ["line-clamp", "line-clamp:3 d:block overflow:visible", { display: "block", "overflow-x": "visible", "overflow-y": "visible", "-webkit-line-clamp": "3" }],
  ["root-important", "gap:4! gap-column:normal", { "column-gap": "16px", "row-gap": "16px" }],
  ["child-important", "gap:4 gap-column:normal!", { "column-gap": "normal", "row-gap": "16px" }],
  ["both-important", "gap:4! gap-column:normal!", { "column-gap": "normal", "row-gap": "16px" }],
  ["sentinel", "w:4", { width: "16px" }],
  ["spin", "animation:spin", { "animation-duration": "1s", "animation-timing-function": "linear", "animation-iteration-count": "infinite" }],
  ["spinner", "animation:spinner", { "animation-duration": "0.8s", "animation-timing-function": "linear", "animation-iteration-count": "infinite" }],
  ["override-spin", "animation:spin animation-duration:2000 animation-timing:ease-in animation-iteration:2", { "animation-duration": "2s", "animation-timing-function": "ease-in", "animation-iteration-count": "2" }],
  ["override-spinner", "animation:spinner animation-duration:2000 animation-timing:ease-in animation-iteration:2", { "animation-duration": "2s", "animation-timing-function": "ease-in", "animation-iteration-count": "2" }],
];
const animationNames = ["linear", "ease", "reverse", "paused", "infinite", String.raw`l\69near`, "zero-number", "zero-string"];
const attacks = ["$x:red/*", "$x:0}body{display:none", "$x:[a;b]", "$x:$y|bad;value", "$x:url(a(b);display:none;--y:)", "$x:[url(a/*)*/;display:none;--y:)]", "$x:[x_url(a(b);display:none;--y:)]", String.raw`$x:\75rl(a(b);display:none;--y:)`, "font-palette:[x;display:none]", "font-palette:[x}body{display:none]"];
const hoverTokens = "gap:1 gap-column:2 gap:4!@hover gap-column:normal!@hover";
const escapeHtml = (value: string) => value.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const markup = `<main>
${probes.map(([id, tokens]) => `<div id="${id}" class="${escapeHtml(cn(tokens))}">${id}</div>`).join("\n")}
<div id="emphasis-reference" style="text-emphasis-style:open">Native open emphasis</div>
<div id="hover" class="${escapeHtml(cn(hoverTokens))}">Real pointer hover target</div>
<div class="${cn("space-x:4")}"><div id="space-local" class="${cn("m-r:2")}">Local margin</div><div id="space-default">Container margin</div><div id="space-last">Last</div></div>
<div class="${cn("divide-x-width:4 divide-style:solid divide-color:[red]")}"><div id="divide-local" class="${cn("border-r-width:2 border-r-style:dashed border-r-color:[blue]")}">Local border</div><div id="divide-default">Container border</div><div id="divide-last">Last</div></div>
${animationNames.map((name, index) => `<div id="animation-${index}" class="${escapeHtml(cn(`animation:${name}`))}">Animation ${index}</div>`).join("\n")}
<div id="safe-spin" class="animation:spin@motion-safe">Motion safe spin</div>
<div id="safe-spinner" class="animation:spinner@motion-safe">Motion safe spinner</div>
<div id="reduce-spin" class="animation:spin animation:none@motion-reduce">Reduced motion spin</div>
<div id="reduce-spinner" class="animation:spinner animation:none@motion-reduce">Reduced motion spinner</div>
<pre id="results">Checking…</pre></main>`;

function checkBrowser(probes: Probe[], names: string[], rejectedAttacks: boolean) {
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const unsupported: string[] = [];
  const hoverStates: boolean[] = [];
  const element = (id: string) => document.getElementById(id)!;
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const properties = (id: string, expected: Record<string, string>) => {
    const style = getComputedStyle(element(id));
    for (const [property, value] of Object.entries(expected)) {
      if (!CSS.supports(property, value)) {
        unsupported.push(`${id}: ${property}`);
        continue;
      }
      check(`${id}: ${property}`, style.getPropertyValue(property), value);
    }
  };
  for (const [id, , expected] of probes) {
    // The omitted mark shape is browser-defined; compare the complete computed value.
    const values = id === "text-emphasis" ? { ...expected, "text-emphasis-style": getComputedStyle(element("emphasis-reference")).getPropertyValue("text-emphasis-style") } : expected;
    properties(id, values);
  }
  check("all malformed tokens are rejected", rejectedAttacks, true);
  check("injected declaration cannot hide body", getComputedStyle(document.body).display, "block");
  properties("space-local", { "margin-right": "8px" });
  properties("space-default", { "margin-right": "16px" });
  properties("space-last", { "margin-right": "0px" });
  properties("divide-local", { "border-right-width": "2px", "border-right-style": "dashed", "border-right-color": "rgb(0, 0, 255)" });
  properties("divide-default", { "border-right-width": "4px", "border-right-style": "solid", "border-right-color": "rgb(255, 0, 0)" });
  properties("divide-last", { "border-right-width": "0px" });
  for (const [index, name] of names.entries()) {
    const node = element(`animation-${index}`);
    const style = getComputedStyle(node);
    const expectedName = name.includes("\\") ? "linear" : name;
    check(`${name}: computed animation name`, style.animationName.replace(/^"|"$/g, ""), expectedName);
    check(`${name}: iterations`, style.animationIterationCount, name.startsWith("zero-") ? "0" : "1");
    check(`${name}: play state`, style.animationPlayState, "running");
    if (!name.startsWith("zero-")) check(`${name}: matching keyframes run`, (node.getAnimations()[0] as CSSAnimation | undefined)?.animationName, expectedName);
  }
  const spin = element("spin").getAnimations()[0];
  const spinner = element("spinner").getAnimations()[0];
  spin.pause();
  spinner.pause();
  for (const [time, a, b] of [
    [250, 0, 1],
    [500, -1, 0],
    [750, 0, -1],
    [1250, 0, 1],
  ]) {
    spin.currentTime = time;
    const matrix = new DOMMatrixReadOnly(getComputedStyle(element("spin")).transform);
    check(`spin at ${time}ms: cosine`, Math.round(matrix.a * 1000) / 1000, a);
    check(`spin at ${time}ms: sine`, Math.round(matrix.b * 1000) / 1000, b);
  }
  for (const [time, opacity] of [
    [0, 1],
    [200, 0.8125],
    [400, 0.625],
    [600, 0.4375],
    [799, 0.2509375],
    [1000, 0.8125],
  ]) {
    spinner.currentTime = time;
    check(`spinner at ${time}ms: opacity`, Number(Number(getComputedStyle(element("spinner")).opacity).toFixed(4)), Number(opacity.toFixed(4)));
  }
  const browser = window as typeof window & { ruleResult?: unknown; runRuleHoverChecks?: (hovered: boolean) => unknown; runRuleMotionChecks?: () => unknown };
  const publish = () => {
    const report = { passed: results.every((result) => result.passed), count: results.length, unsupported, hoverStates, results };
    browser.ruleResult = report;
    element("results").textContent = JSON.stringify(report, null, 2);
    return report;
  };
  browser.runRuleMotionChecks = () => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const name of ["spin", "spinner"]) {
      properties(`safe-${name}`, { "animation-name": reduced ? "none" : name });
      properties(`reduce-${name}`, { "animation-name": reduced ? "none" : name });
    }
    return publish();
  };
  browser.runRuleMotionChecks();
  properties("hover", { "column-gap": "8px", "row-gap": "4px" });
  browser.runRuleHoverChecks = (hovered) => {
    hoverStates.push(hovered);
    check(`real hover matches ${hovered}`, element("hover").matches(":hover"), hovered);
    properties("hover", hovered ? { "column-gap": "normal", "row-gap": "16px" } : { "column-gap": "8px", "row-gap": "4px" });
    return publish();
  };
  return publish();
}

const pages = new Map<string, string>();
for (const layers of [false, true]) {
  for (const optimized of [false, true]) {
    const generator = await createGenerator({
      presets: [presetStandard({ preflight: true })],
      outputToCssLayers: layers,
      theme: { animation: { keyframes: Object.fromEntries(animationNames.map((name) => [name, "from{opacity:0.5}to{opacity:1}"])), durations: Object.fromEntries(animationNames.map((name) => [name, "1000s"])), iterations: { "zero-number": 0, "zero-string": "0" } } },
    });
    const tokens = [...new Set([...markup.matchAll(/class="([^"]*)"/g)].flatMap((match) => match[1].replaceAll("&quot;", '"').replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&").split(/\s+/)))];
    const generated = await generator.generate([...attacks, ...tokens, "w:4"]);
    let css = generated.css;
    if (optimized) css = transform({ filename: "standard-rules.css", code: Buffer.from(css), minify: true }).code.toString();
    const path = `/${[layers && "layers", optimized && "optimized"].filter(Boolean).join("-")}`;
    pages.set(
      path,
      `<!doctype html><html lang="en"><meta charset="utf-8"><title>TeaCSS rule assertions</title><style>${css}html{font-size:16px;--gap:12px}main{padding:24px}#hover{height:32px}[id$=spin],[id$=spinner]{width:32px;pointer-events:none}#results{white-space:pre-wrap}</style>${markup}<script>(${checkBrowser.toString()})(${JSON.stringify(probes)},${JSON.stringify(animationNames)},${attacks.every((token) => !generated.matched.has(token))});</script></html>`,
    );
  }
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(`Standard rule assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
