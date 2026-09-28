// Run with Bun; visit every printed route and inspect window.dividerResult.
// Hover #hover and call window.runDividerHoverChecks(true); move the pointer
// away and call window.runDividerHoverChecks(false) to verify restoration.
// Each route checks actual computed styles, including synchronous condition
// changes. The server chooses its own port so parallel browser suites can run.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

const modes = [
  ["horizontal-tb", "ltr", "right", "bottom"],
  ["horizontal-tb", "rtl", "left", "bottom"],
  ["vertical-rl", "ltr", "bottom", "left"],
  ["vertical-rl", "rtl", "top", "left"],
  ["vertical-lr", "ltr", "bottom", "right"],
  ["vertical-lr", "rtl", "top", "right"],
] as const;
type Mode = (typeof modes)[number];
const axes = ["x", "y", "inline", "block"] as const;
const fixture = (id: string, tokens: string, childStyle = "", tail = "") => `<section id="${id}" class="${tokens}"><div id="${id}-first" style="${childStyle}">${id}</div><div id="${id}-last" ${tail}>Last</div></section>`;
const configuration = "divide-color:[red] divide-style:dashed divide-inline-color:[blue] divide-inline-style:dotted divide-block-color:[lime] divide-block-style:double";
const markup = `<main>
${modes.flatMap(([mode, direction], index) => axes.map((axis) => fixture(`axis-${index}-${axis}`, `divide-${axis}-width:3`, `writing-mode:${mode};direction:${direction};color:rgb(13, 71, 29)`))).join("\n")}
${modes.map(([mode, direction], index) => fixture(`mixed-${index}`, "divide-y-width:3 divide-inline-width:4 divide-x-width:2 divide-block-width:5", `writing-mode:${mode};direction:${direction}`)).join("\n")}
${fixture("mixed-reordered", "divide-block-width:5 divide-x-width:2 divide-inline-width:4 divide-y-width:3")}
${fixture("mixed-zero", "divide-inline-width:4 divide-x-width:0")}
${fixture("mixed-important", "divide-inline-width:4! divide-x-width:2")}
${fixture("mixed-both-important", "divide-inline-width:4! divide-x-width:2!")}
${fixture("fallback", "divide-inline-width:2 divide-block-width:3 divide-color:[red] divide-style:dashed")}
${fixture("configured", `divide-inline-width:2 divide-block-width:3 ${configuration}`)}
${fixture("explicit-values", "divide-inline-width:2 divide-block-width:3 divide-color:[red] divide-style:dashed divide-inline-color:transparent divide-block-style:none")}
${fixture("shared-important", "divide-inline-width:2 divide-block-width:3 divide-color:[red]! divide-style:dashed! divide-inline-color:[blue] divide-inline-style:dotted")}
${fixture("config-only", `${configuration} divide-color:[purple]! divide-style:double!`, "border-inline-end:7px solid cyan;border-block-end:8px dotted purple")}
${fixture("config-important", "divide-inline-width:2 divide-color:[red]! divide-style:dashed! divide-inline-color:[blue]! divide-inline-style:dotted!", "border-inline-end:6px solid purple")}
${fixture("width-important", "divide-inline-width:2! divide-inline-color:[blue] divide-inline-style:dotted", "border-inline-end:6px solid purple;border-block-end:8px dashed cyan")}
${fixture("child-important", "divide-inline-width:2! divide-inline-color:[blue] divide-inline-style:dotted", "border-inline-end:9px double cyan!important")}
${fixture("conditional-base", "divide-inline-width:2 divide-color:[red] divide-style:double divide-inline-color:[blue] divide-inline-style:dotted divide-inline-color:[aqua]@data-active divide-inline-style:dashed@data-active")}
${fixture("conditional-axis", "divide-inline-width:2 divide-color:[red] divide-style:double divide-inline-color:[aqua]@data-active divide-inline-style:dashed@data-active")}
${fixture("conditional-shared-base", "divide-inline-width:2 divide-color:[red] divide-style:solid divide-color:[aqua]@data-active divide-style:dashed@data-active")}
${fixture("conditional-shared", "divide-inline-width:2 divide-color:[purple]@data-active divide-style:double@data-active")}
${fixture("conditional-width", "divide-block-width:2 divide-block-width:0@data-active divide-inline-width:3@data-active divide-color:[red] divide-style:dashed")}
${fixture("conditional-zero", "divide-inline-width:2 divide-block-width:3 divide-inline-width:0@data-active")}
${fixture("shortcut", "divider-shortcut@data-active")}
${fixture("shortcut-composed", "divider-conditional@data-active")}
${fixture("last-border", "divide-inline-width:2", "", 'style="border-inline-end:7px solid cyan"')}
${fixture("hidden-last", "divide-inline-width:2", "", 'style="display:none"')}
<section id="outer" class="divide-inline-width:4 divide-block-width:5 ${configuration}">
  <section id="inner" class="divide-inline-width:2 divide-block-width:3">
    <div id="inner-first" style="color:rgb(13,71,29)"><span id="grandchild">No inherited divider state</span></div>
    <div id="inner-last">Inner last</div>
  </section>
  <div>Outer last</div>
</section>
<section id="hover" class="divide-inline-width:2 divide-color:[red] divide-style:double divide-inline-color:[blue] divide-inline-style:dotted divide-inline-color:[aqua]@hover divide-inline-style:dashed@hover">
  <div id="hover-first">Hover to change configuration</div><div>Last</div>
</section>
<pre id="results">Checking…</pre>
</main>`;

function checkBrowser(modes: readonly Mode[], prefix: string) {
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const hoverStates: boolean[] = [];
  const element = (id: string) => document.getElementById(id)!;
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const properties = (id: string, expected: Record<string, string>) => {
    const style = getComputedStyle(element(id));
    for (const [property, value] of Object.entries(expected)) check(`${id}: ${property}`, style.getPropertyValue(property).trim(), value);
  };
  const border = (id: string, edge: string, width: string, style = "solid", color = "rgb(13, 71, 29)") => properties(id, { [`border-${edge}-width`]: width, [`border-${edge}-style`]: style, [`border-${edge}-color`]: color });
  const widths = (id: string, expected: Record<string, string>) => {
    for (const edge of ["top", "right", "bottom", "left"]) properties(id, { [`border-${edge}-width`]: expected[edge] ?? "0px" });
  };
  const slot = (id: string, name: string, expected: string) => properties(id, { [`--${prefix}divide-${name}`]: expected });
  check("non-inheriting property registrations are supported", "registerProperty" in CSS, true);
  for (const [index, [mode, direction, inlineEdge, blockEdge]] of modes.entries()) {
    for (const [axis, edge] of Object.entries({ x: "right", y: "bottom", inline: inlineEdge, block: blockEdge })) {
      const id = `axis-${index}-${axis}`;
      properties(`${id}-first`, { "writing-mode": mode, direction });
      border(`${id}-first`, edge, "3px");
      widths(`${id}-first`, { [edge]: "3px" });
      widths(`${id}-last`, {});
    }
    // The generated width rules sort block, inline, x, y, independently of
    // class text order. Physical right/bottom declarations win colliding edges.
    widths(`mixed-${index}-first`, { [blockEdge]: "5px", [inlineEdge]: "4px", right: "2px", bottom: "3px" });
  }
  widths("mixed-reordered-first", { right: "2px", bottom: "3px" });
  widths("mixed-zero-first", {});
  widths("mixed-important-first", { right: "4px" });
  widths("mixed-both-important-first", { right: "2px" });
  border("fallback-first", "right", "2px", "dashed", "rgb(255, 0, 0)");
  border("fallback-first", "bottom", "3px", "dashed", "rgb(255, 0, 0)");
  border("configured-first", "right", "2px", "dotted", "rgb(0, 0, 255)");
  border("configured-first", "bottom", "3px", "double", "rgb(0, 255, 0)");
  border("explicit-values-first", "right", "2px", "dashed", "rgba(0, 0, 0, 0)");
  border("explicit-values-first", "bottom", "0px", "none", "rgb(255, 0, 0)");
  border("shared-important-first", "right", "2px", "dotted", "rgb(0, 0, 255)");
  border("shared-important-first", "bottom", "3px", "dashed", "rgb(255, 0, 0)");
  border("config-only-first", "right", "7px", "solid", "rgb(0, 255, 255)");
  border("config-only-first", "bottom", "8px", "dotted", "rgb(128, 0, 128)");
  border("config-important-first", "right", "6px", "solid", "rgb(128, 0, 128)");
  border("width-important-first", "right", "2px", "dotted", "rgb(0, 0, 255)");
  border("width-important-first", "bottom", "8px", "dashed", "rgb(0, 255, 255)");
  border("child-important-first", "right", "9px", "double", "rgb(0, 255, 255)");
  border("last-border-first", "right", "2px");
  border("last-border-last", "right", "7px", "solid", "rgb(0, 255, 255)");
  border("hidden-last-first", "right", "2px");
  properties("hidden-last-last", { display: "none" });
  widths("hidden-last-last", {});

  // The inner container is a selected outer child. Its own children must not
  // inherit any outer slot; currentColor still resolves on each bordered child.
  border("inner", "right", "4px", "dotted", "rgb(0, 0, 255)");
  border("inner", "bottom", "5px", "double", "rgb(0, 255, 0)");
  border("inner-first", "right", "2px");
  border("inner-first", "bottom", "3px");
  for (const id of ["inner-first", "inner-last", "grandchild"]) {
    for (const name of ["color", "inline-color", "block-color", "inline-style", "block-style"]) slot(id, name, "");
    slot(id, "style", "solid");
  }
  for (const id of ["inner-last", "grandchild"]) {
    for (const axis of ["x", "y", "inline", "block"]) slot(id, `${axis}-width`, "0px");
    widths(id, {});
  }

  for (const active of [false, true, false]) {
    for (const id of ["conditional-base", "conditional-axis", "conditional-shared-base", "conditional-shared", "conditional-width", "conditional-zero"]) element(id).toggleAttribute("data-active", active);
    border("conditional-base-first", "right", "2px", active ? "dashed" : "dotted", active ? "rgb(0, 255, 255)" : "rgb(0, 0, 255)");
    border("conditional-axis-first", "right", "2px", active ? "dashed" : "double", active ? "rgb(0, 255, 255)" : "rgb(255, 0, 0)");
    border("conditional-shared-base-first", "right", "2px", active ? "dashed" : "solid", active ? "rgb(0, 255, 255)" : "rgb(255, 0, 0)");
    border("conditional-shared-first", "right", "2px", active ? "double" : "solid", active ? "rgb(128, 0, 128)" : "rgb(13, 71, 29)");
    border("conditional-width-first", "bottom", active ? "0px" : "2px", "dashed", "rgb(255, 0, 0)");
    widths("conditional-width-first", active ? { right: "3px" } : { bottom: "2px" });
    if (active) border("conditional-width-first", "right", "3px", "dashed", "rgb(255, 0, 0)");
    border("conditional-zero-first", "right", active ? "0px" : "2px");
    border("conditional-zero-first", "bottom", "3px");
    if (!active) for (const name of ["inline-color", "inline-style"]) slot("conditional-axis-first", name, "");
  }
  element("conditional-axis-first").setAttribute("data-active", "");
  border("conditional-axis-first", "right", "2px", "double", "rgb(255, 0, 0)");
  element("conditional-axis-first").removeAttribute("data-active");

  for (const active of [false, true, false]) {
    element("shortcut").toggleAttribute("data-active", active);
    widths("shortcut-first", active ? { right: "2px" } : {});
  }
  element("shortcut-first").setAttribute("data-active", "");
  widths("shortcut-first", {});
  element("shortcut-first").removeAttribute("data-active");
  for (const [active, leaf] of [
    [false, false],
    [true, false],
    [false, true],
    [true, true],
    [false, false],
  ]) {
    element("shortcut-composed").toggleAttribute("data-active", active);
    element("shortcut-composed").toggleAttribute("data-leaf", leaf);
    widths("shortcut-composed-first", active && leaf ? { right: "3px" } : {});
    if (active && leaf) border("shortcut-composed-first", "right", "3px", "solid", "rgb(0, 0, 255)");
  }
  element("shortcut-composed").setAttribute("data-active", "");
  element("shortcut-composed-first").setAttribute("data-leaf", "");
  widths("shortcut-composed-first", {});
  element("shortcut-composed").removeAttribute("data-active");
  element("shortcut-composed-first").removeAttribute("data-leaf");

  const browser = window as typeof window & { dividerResult?: unknown; runDividerHoverChecks?: (hovered: boolean) => unknown };
  const publish = () => {
    const report = { passed: results.every((result) => result.passed), count: results.length, hoverStates, results };
    browser.dividerResult = report;
    element("results").textContent = JSON.stringify(report, null, 2);
    return report;
  };
  browser.runDividerHoverChecks = (hovered) => {
    hoverStates.push(hovered);
    check(`real hover matches ${hovered}`, element("hover").matches(":hover"), hovered);
    border("hover-first", "right", "2px", hovered ? "dashed" : "dotted", hovered ? "rgb(0, 255, 255)" : "rgb(0, 0, 255)");
    return publish();
  };
  return publish();
}

const pages = new Map<string, string>();
const variants = [
  ...[true, false].flatMap((preflight) =>
    [false, true].flatMap((layers) =>
      [false, true].map((optimized) => ({
        path: `/${[!preflight && "no-preflight", layers && "layers", optimized && "optimized"].filter(Boolean).join("-")}`,
        preflight,
        layers,
        optimized,
        prefix: "T-",
        generationPreflights: true,
      })),
    ),
  ),
  { path: "/on-demand", preflight: "on-demand" as const, layers: false, optimized: false, prefix: "T-", generationPreflights: true },
  { path: "/generation-no-preflight", preflight: true, layers: false, optimized: true, prefix: "T-", generationPreflights: false },
  { path: "/custom-prefix", preflight: false, layers: true, optimized: true, prefix: "app-", generationPreflights: true },
];
for (const { path, preflight, layers, optimized, prefix, generationPreflights } of variants) {
  const generator = await createGenerator({
    presets: [presetStandard({ preflight, variablePrefix: prefix })],
    shortcuts: { "divider-shortcut": "divide-inline-width:2", "divider-conditional": "divide-inline-width:3@data-leaf divide-inline-color:[blue]@data-leaf" },
    outputToCssLayers: layers,
  });
  let css = (await generator.generate(markup, { preflights: generationPreflights })).css;
  if (optimized) css = transform({ filename: "dividers.css", code: Buffer.from(css), minify: true }).code.toString();
  pages.set(
    path,
    `<!doctype html><html lang="en"><meta charset="utf-8"><title>TeaCSS divider assertions</title><style>${css}html{color:rgb(13,71,29)}main{padding:24px}#hover{padding:16px;min-height:32px}#results{white-space:pre-wrap}</style>${markup}<script>(${checkBrowser.toString()})(${JSON.stringify(modes)},${JSON.stringify(prefix)});</script></html>`,
  );
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(new URL(request.url).pathname) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(`Divider assertions: ${server.url} (routes: ${[...pages.keys()].join(", ")})`);
