// Run with Bun; visit each manifest route and inspect window.spacingResult.
// Hover #hover, call runSpacingHoverChecks(true), then move away and call it
// with false. Conditions must belong to the owner even inside shortcuts.
import { createGenerator } from "@teacss/core";
import { transform } from "lightningcss";
import { presetStandard } from "../src";

const axes = ["x", "y", "inline", "block"] as const;
const modes = [
  ["horizontal-tb", "ltr", "left", "right", "top", "bottom"],
  ["horizontal-tb", "rtl", "right", "left", "top", "bottom"],
  ["vertical-rl", "ltr", "top", "bottom", "right", "left"],
  ["vertical-rl", "rtl", "bottom", "top", "right", "left"],
  ["vertical-lr", "ltr", "top", "bottom", "left", "right"],
  ["vertical-lr", "rtl", "bottom", "top", "left", "right"],
] as const;
type Mode = (typeof modes)[number];
const shortcuts = Object.fromEntries(
  axes.flatMap((axis) => [
    [`spaced-${axis}`, `space-${axis}:4`],
    [`nested-${axis}`, `space-${axis}:2@data-active space-${axis}:8`],
    [`outer-${axis}`, `nested-${axis}`],
    [`reverse-${axis}`, `space-${axis}-reverse:on`],
    [`reverse-leaf-${axis}`, `space-${axis}:4 space-${axis}-reverse:on@data-reversed`],
  ]),
);
const fixture = (id: string, className: string, childClass = "", flow = "") => `<section id="${id}" class="${className}" style="${flow}"><div id="${id}-first" class="${childClass}">First</div><div id="${id}-last">Last</div></section>`;
const markup = `<main>
${modes.flatMap(([mode, direction], index) => axes.map((axis) => fixture(`axis-${index}-${axis}`, `space-${axis}:8 space-${axis}:2@data-active space-${axis}-reverse:on@data-reversed`, "", `writing-mode:${mode};direction:${direction}`))).join("\n")}
${axes.flatMap((axis) => [fixture(`shortcut-${axis}`, `spaced-${axis}@data-active`), fixture(`nested-${axis}`, `outer-${axis}@data-enabled`), fixture(`reverse-${axis}`, `space-${axis}:4 reverse-${axis}!@data-reversed`), fixture(`reverse-leaf-${axis}`, `reverse-leaf-${axis}@data-enabled`), fixture(`important-${axis}`, `space-${axis}:8! space-${axis}:2!@data-active`), fixture(`base-important-${axis}`, `space-${axis}:8! space-${axis}:2@data-active`)]).join("\n")}
${fixture("child-local", "spaced-inline@data-active", "m-e:3")}
${fixture("child-important", "space-inline:4!@data-active", "m-e:3!")}
<section id="hover" class="spaced-x@hover space-y:8 space-y:2@hover"><div id="hover-first">Hover the container's padding</div><div id="hover-last">Last</div></section>
<pre id="results"></pre></main>`;

function checkSpacing(modes: readonly Mode[], axes: readonly string[]) {
  const results: { name: string; passed: boolean; actual: unknown; expected: unknown }[] = [];
  const element = (id: string) => document.getElementById(id)!;
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: actual === expected, actual, expected });
  const margin = (id: string, start: string, end: string, first: number, second: number) => {
    const style = getComputedStyle(element(id));
    check(`${id} ${start}`, style.getPropertyValue(`margin-${start}`), `${first}px`);
    check(`${id} ${end}`, style.getPropertyValue(`margin-${end}`), `${second}px`);
  };
  const sides = (axis: string): [string, string] => (axis === "x" ? ["left", "right"] : axis === "y" ? ["top", "bottom"] : [`${axis}-start`, `${axis}-end`]);
  for (const [index, [, , inlineStart, inlineEnd, blockStart, blockEnd]] of modes.entries()) {
    for (const axis of axes) {
      const id = `axis-${index}-${axis}`;
      const [start, end] = axis === "inline" ? [inlineStart, inlineEnd] : axis === "block" ? [blockStart, blockEnd] : sides(axis);
      for (const [active, reversed] of [
        [false, false],
        [true, false],
        [true, true],
        [false, true],
        [false, false],
      ]) {
        element(id).toggleAttribute("data-active", active);
        element(id).toggleAttribute("data-reversed", reversed);
        const value = active ? 8 : 32;
        margin(`${id}-first`, start, end, reversed ? value : 0, reversed ? 0 : value);
        margin(`${id}-last`, start, end, 0, 0);
      }
    }
  }
  for (const axis of axes) {
    const [start, end] = sides(axis);
    for (const active of [false, true, false]) {
      for (const prefix of ["shortcut", "important", "base-important"]) element(`${prefix}-${axis}`).toggleAttribute("data-active", active);
      margin(`shortcut-${axis}-first`, start, end, 0, active ? 16 : 0);
      margin(`important-${axis}-first`, start, end, 0, active ? 8 : 32);
      margin(`base-important-${axis}-first`, start, end, 0, 32);
    }
    // A descendant attribute must never activate the owner's condition.
    element(`shortcut-${axis}-first`).setAttribute("data-active", "");
    margin(`shortcut-${axis}-first`, start, end, 0, 0);
    element(`shortcut-${axis}-first`).removeAttribute("data-active");
    for (const enabled of [false, true, false]) {
      for (const active of [false, true]) {
        element(`nested-${axis}`).toggleAttribute("data-enabled", enabled);
        element(`nested-${axis}`).toggleAttribute("data-active", active);
        margin(`nested-${axis}-first`, start, end, 0, enabled ? (active ? 8 : 32) : 0);
        element(`reverse-leaf-${axis}`).toggleAttribute("data-enabled", enabled);
        element(`reverse-leaf-${axis}`).toggleAttribute("data-reversed", active);
        margin(`reverse-leaf-${axis}-first`, start, end, enabled && active ? 16 : 0, enabled && !active ? 16 : 0);
      }
    }
    for (const reversed of [false, true, false]) {
      element(`reverse-${axis}`).toggleAttribute("data-reversed", reversed);
      margin(`reverse-${axis}-first`, start, end, reversed ? 16 : 0, reversed ? 0 : 16);
    }
    element(`reverse-${axis}-first`).setAttribute("data-reversed", "");
    margin(`reverse-${axis}-first`, start, end, 0, 16);
  }
  for (const active of [false, true, false]) {
    for (const id of ["child-local", "child-important"]) {
      element(id).toggleAttribute("data-active", active);
      margin(`${id}-first`, "inline-start", "inline-end", 0, 12);
    }
  }
  const browser = window as typeof window & { spacingResult?: unknown; runSpacingHoverChecks?: (hovered: boolean) => unknown };
  const publish = () => {
    const report = { passed: results.every((result) => result.passed), count: results.length, results };
    browser.spacingResult = report;
    element("results").textContent = JSON.stringify(report);
    return report;
  };
  browser.runSpacingHoverChecks = (hovered) => {
    check(`owner hover ${hovered}`, element("hover").matches(":hover"), hovered);
    margin("hover-first", "left", "right", 0, hovered ? 16 : 0);
    margin("hover-first", "top", "bottom", 0, hovered ? 8 : 32);
    margin("hover-last", "left", "right", 0, 0);
    return publish();
  };
  return browser.runSpacingHoverChecks(false);
}

const pages = new Map<string, string>();
for (const preflight of [true, "on-demand", false] as const) {
  for (const outputToCssLayers of [false, true]) {
    const generator = await createGenerator({ presets: [presetStandard({ preflight })], shortcuts, outputToCssLayers });
    const { css } = await generator.generate(markup);
    for (const optimized of [false, true]) {
      const output = optimized ? transform({ filename: "spacing.css", code: Buffer.from(css), minify: true }).code.toString() : css;
      const route = `/?preflight=${preflight}&layers=${Number(outputToCssLayers)}&optimized=${Number(optimized)}`;
      pages.set(
        route,
        `<!doctype html><html><meta charset="utf-8"><title>Conditional child spacing</title><style>${output}html{font-size:16px;--spacing:4px}body{margin:0;font-family:system-ui}section{display:flex;margin:12px;padding:8px}#hover{padding:40px}#results{white-space:pre-wrap}</style>${markup}<script>(${checkSpacing.toString()})(${JSON.stringify(modes)},${JSON.stringify(axes)});</script></html>`,
      );
    }
  }
}
const server = Bun.serve({ hostname: "127.0.0.1", port: 0, fetch: (request) => new Response(pages.get(`${new URL(request.url).pathname}${new URL(request.url).search}`) ?? "Not found", { headers: { "content-type": "text/html" } }) });
console.log(JSON.stringify({ teacssBrowserFixture: "spacing", url: server.url.href, routes: [...pages.keys()] }));
