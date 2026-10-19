// Run with Bun, then open the printed URL. Query parameters: preflight=0|on-demand,
// layers=1 and minify=1. The page reports computed CSS checks in #results.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { transform } from "lightningcss";
import { presetOfficial } from "../src";

const cases = [
  ["media-cover", "object-fit:contain", "object-fit"],
  ["stack-row-inline", "d:flex", "display"],
  ["center-flex-inline", "d:flex", "display"],
  ["material-surface", "rd:2x", "border-top-left-radius"],
  ["material-menu", "border-width:3", "border-top-width"],
  ["material-dialog", "shadow:none", "box-shadow"],
  ["content-inline-bounds", "min-inline-size:2", "min-inline-size"],
  ["content-inline-bounds", "max-inline-size:50%", "max-inline-size"],
  ["label-3x", "font-size:5x", "font-size"],
  ["label-3x", "line-height:1.6", "line-height"],
  ["label-3x", "letter-spacing:0.12em", "letter-spacing"],
  ["heading-2x", "font-size:5x", "font-size"],
  ["heading-2x", "line-height:1.6", "line-height"],
  ["heading-2x", "letter-spacing:0.12em", "letter-spacing"],
];
const overrideMarkup = cases
  .map(([shortcut, utility, property], index) => {
    // Relative tracking and leading must share the shortcut's font-size before
    // comparing computed pixel values with the utility-only reference.
    const referenceSize = /^(?:label|prose|heading)-[1-9]x(?:-mono)?$/u.test(shortcut!) && (property === "line-height" || property === "letter-spacing") ? ` font-size:${shortcut!.split("-")[1]}` : "";
    const reference = `<div id="shortcut-${index}" class="${shortcut}"></div><div id="utility-${index}" class="${utility}${referenceSize}"></div>`;
    const combinations = [false, true].flatMap((shortcutImportant) =>
      [false, true].flatMap((utilityImportant) =>
        [false, true].flatMap((reverse) =>
          ["", "@md"].map((condition) => {
            const classes = [`${shortcut}${shortcutImportant ? "!" : ""}${condition}`, `${utility}${utilityImportant ? "!" : ""}${condition}`];
            if (reverse) classes.reverse();
            return `<div data-override="${index}" data-condition="${condition}" data-shortcut-important="${shortcutImportant}" data-utility-important="${utilityImportant}" class="${classes.join(" ")}"></div>`;
          }),
        ),
      ),
    );
    return reference + combinations.join("");
  })
  .join("");

const typographyMarkup = `<section id="typography-scale" style="max-inline-size:100%;display:grid;gap:1rem">${["label", "prose", "heading"]
  .flatMap((role) =>
    Array.from({ length: 9 }, (_, index) =>
      [false, true]
        .map((mono) => {
          const step = index + 1;
          const name = `${role}-${step}x${mono ? "-mono" : ""}`;
          return `<p data-typography="${role}" data-step="${step}" class="${name}">Readable / 清晰文字 <strong>Strong</strong></p>`;
        })
        .join(""),
    ),
  )
  .join("")}${["label", "prose", "heading"].map((role) => `<p id="${role}-responsive" class="${role}-2x ${role}-5x@sm">Responsive / 响应式</p>`).join("")}</section>`;

const flows = ["horizontal-tb", "vertical-rl", "vertical-lr"];
const flowMarkup = flows
  .flatMap((flow) =>
    ["ltr", "rtl"].map(
      (direction) => `<section data-flow="${flow}/${direction}" dir="${direction}" style="writing-mode:${flow}">
  <div class="stack-row" data-stack="row"><i></i><i></i></div>
  <div class="stack-column" data-stack="column"><i></i><i></i></div>
  <div class="stack-row-inline" data-inline></div><div class="center-flex-inline" data-inline></div>
  <div style="inline-size:120px;block-size:80px"><div class="media-cover" data-media="cover"></div><div class="media-contain" data-media="contain"></div></div>
  <div style="inline-size:160px"><img class="media-fluid" data-fluid alt="" width="240" height="120" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='120'%3E%3C/svg%3E"></div>
  <div style="inline-size:100px;display:flex"><div class="content-wrap content-inline-bounds" data-content>averylongunbrokenwordthatmustshrinkwithoutforcingitsparentwider</div></div>
  <div style="inline-size:100px"><div class="content-inline-bounds" data-bounds style="inline-size:200px;padding:10px;border:1px solid;box-sizing:content-box"></div><div class="content-inline-bounds" data-bounds-border style="inline-size:200px;padding:10px;border:1px solid;box-sizing:border-box"></div></div>
  <div class="scroll-x" data-scroll="x"></div><div class="scroll-y" data-scroll="y"></div><div class="scroll-inline" data-scroll="inline"></div><div class="scroll-block" data-scroll="block"></div>
  <div style="writing-mode:horizontal-tb"><div class="stack-row" data-nested-stack><i></i><i></i></div></div>
</section>`,
    ),
  )
  .join("");
const markup = `<main><h1>Official commons computed CSS</h1>${overrideMarkup}${flowMarkup}${typographyMarkup}<div class="material-dialog" id="overlay-radius" style="border-radius:13px"></div><div class="material-surface" id="card-shadow" style="box-shadow:1px 2px 3px red"></div><div class="material-surface" id="panel-shadow" style="box-shadow:1px 2px 3px red"></div><pre id="results"></pre></main>`;

function checkBrowser(matrix: string[][], layers: boolean) {
  const results: { name: string; passed: boolean; actual?: unknown }[] = [];
  const check = (name: string, passed: boolean, actual?: unknown) => results.push({ name, passed, actual });
  const style = (element: Element) => getComputedStyle(element);
  const near = (a: number, b: number) => Math.abs(a - b) < 1;
  for (const element of document.querySelectorAll<HTMLElement>("[data-override]")) {
    if (element.dataset.condition === "@md" && !matchMedia("(min-width: 1024px)").matches) continue;
    const index = Number(element.dataset.override);
    const property = matrix[index]![2]!;
    const shortcutWins = element.dataset.shortcutImportant === "true" && (element.dataset.utilityImportant !== "true" || layers);
    const expected = style(document.getElementById(`${shortcutWins ? "shortcut" : "utility"}-${index}`)!).getPropertyValue(property);
    const actual = style(element).getPropertyValue(property);
    check(`${element.className}: ${property}`, actual === expected, { actual, expected });
  }
  for (const scope of document.querySelectorAll<HTMLElement>("[data-flow]")) {
    const vertical = style(scope).writingMode !== "horizontal-tb";
    const checkFlow = (name: string, passed: boolean, actual?: unknown) => check(`${scope.dataset.flow}: ${name}`, passed, actual);
    for (const node of scope.querySelectorAll("[data-inline]")) checkFlow("inline display", style(node).display === "inline-flex");
    for (const node of scope.querySelectorAll<HTMLElement>("[data-stack]")) {
      const [first, second] = [...node.children].map((child) => child.getBoundingClientRect());
      const physicalRow = (node.dataset.stack === "row") !== vertical;
      checkFlow(`stack ${node.dataset.stack}`, physicalRow ? near(first!.top, second!.top) && !near(first!.left, second!.left) : near(first!.left, second!.left) && !near(first!.top, second!.top));
    }
    for (const node of scope.querySelectorAll<HTMLElement>("[data-media]")) {
      checkFlow(`media ${node.dataset.media}`, style(node).inlineSize === "120px" && style(node).blockSize === "80px" && style(node).objectFit === node.dataset.media);
    }
    const fluid = scope.querySelector("[data-fluid]")!;
    checkFlow("fluid intrinsic ratio", style(fluid).inlineSize === "160px" && near(fluid.getBoundingClientRect().width / fluid.getBoundingClientRect().height, 2));
    const content = scope.querySelector("[data-content]")!;
    checkFlow("content wraps and shrinks", style(content).minInlineSize === "0px" && Number.parseFloat(style(content).inlineSize) <= 100 && style(content).overflowWrap === "anywhere");
    const bounds = scope.querySelector("[data-bounds]")!;
    const borderBounds = scope.querySelector("[data-bounds-border]")!;
    checkFlow("content-box permits padding beyond the percentage limit", near(vertical ? bounds.getBoundingClientRect().height : bounds.getBoundingClientRect().width, 122));
    checkFlow("border-box includes padding in the percentage limit", near(vertical ? borderBounds.getBoundingClientRect().height : borderBounds.getBoundingClientRect().width, 100));
    for (const node of scope.querySelectorAll<HTMLElement>("[data-scroll]")) {
      const axis = node.dataset.scroll!;
      const minimum = { x: "min-width", y: "min-height", inline: "min-inline-size", block: "min-block-size" }[axis]!;
      checkFlow(`scroll-${axis} minimum`, style(node).getPropertyValue(minimum) === "0px");
      if (CSS.supports(`overflow-${axis}`, "auto")) checkFlow(`scroll-${axis} overflow`, style(node).getPropertyValue(`overflow-${axis}`) === "auto");
      if (CSS.supports(`overscroll-behavior-${axis}`, "contain")) checkFlow(`scroll-${axis} containment`, style(node).getPropertyValue(`overscroll-behavior-${axis}`) === "contain");
    }
    const [first, second] = [...scope.querySelector("[data-nested-stack]")!.children].map((node) => node.getBoundingClientRect());
    checkFlow("nested writing mode", near(first!.top, second!.top) && !near(first!.left, second!.left));
  }
  check("overlay leaves its radius", style(document.getElementById("overlay-radius")!).borderTopLeftRadius === "13px");
  for (const id of ["card-shadow", "panel-shadow"]) check(`${id} preserved`, style(document.getElementById(id)!).boxShadow.includes("1px 2px 3px"));
  const root = document.documentElement;
  const originalStyle = root.style.cssText;
  const fontSizes = [12, 14, 16, 18, 20, 24, 28, 36, 60];
  const roleLines: Record<string, number[]> = {
    label: [16, 20, 24, 26, 28, 30, 36, 40, 60],
    prose: [20, 22, 26, 28, 30, 32, 36, 44, 68],
    heading: [16, 20, 24, 24, 28, 30, 36, 40, 60],
  };
  const tracking = [0.0025, 0, 0, -0.0025, -0.005, -0.00625, -0.0075, -0.01, -0.025];
  for (const rootSize of [16, 32]) {
    root.style.fontSize = `${rootSize}px`;
    for (const scaling of [1, 0.5]) {
      root.style.setProperty("--spacing", `${(rootSize / 4) * scaling}px`);
      for (const node of document.querySelectorAll<HTMLElement>("[data-typography]")) {
        const index = Number(node.dataset.step) - 1;
        const heading = node.dataset.typography === "heading";
        const value = style(node);
        const size = fontSizes[index]! * (rootSize / 16);
        const line = roleLines[node.dataset.typography!]![index]! * (rootSize / 16);
        const letter = value.letterSpacing === "normal" ? 0 : Number.parseFloat(value.letterSpacing);
        const label = `${node.className}/${rootSize}px/spacing-scale-${scaling}`;
        check(`${label}: font-size`, Math.abs(Number.parseFloat(value.fontSize) - size) < 0.01, value.fontSize);
        check(`${label}: line-height`, Math.abs(Number.parseFloat(value.lineHeight) - line) < 0.01, value.lineHeight);
        check(`${label}: role weight`, value.fontWeight === (heading ? "600" : "400"), value.fontWeight);
        check(`${label}: strong weight`, style(node.querySelector("strong")!).fontWeight === (heading ? "700" : "600"));
        check(`${label}: letter-spacing`, Math.abs(letter - tracking[index]! * size) < 0.01, value.letterSpacing);
      }
      for (const family of ["label", "prose", "heading"]) {
        const value = style(document.getElementById(`${family}-responsive`)!);
        const index = matchMedia("(min-width: 768px)").matches ? 4 : 1;
        const expected = roleLines[family]![index]! * (rootSize / 16);
        check(`${family} responsive pair/${rootSize}/${scaling}`, Number.parseFloat(value.fontSize) === fontSizes[index]! * (rootSize / 16) && Math.abs(Number.parseFloat(value.lineHeight) - expected) < 0.01);
      }
    }
  }
  root.style.cssText = originalStyle;
  document.getElementById("results")!.textContent = JSON.stringify({ passed: results.every((result) => result.passed), count: results.length, failures: results.filter((result) => !result.passed), logicalOverflowSupported: CSS.supports("overflow-inline", "auto") });
}

const pages = new Map<string, string>();
for (const preflight of [true, "on-demand", false] as const) {
  for (const layers of [false, true]) {
    const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight }) as unknown as Preset<Theme>, presetOfficial()], outputToCssLayers: layers });
    const { css } = await generator.generate(markup);
    for (const minify of [false, true]) pages.set(`${preflight}/${layers}/${minify}`, minify ? transform({ filename: "commons.css", code: Buffer.from(css), minify: true }).code.toString() : css);
  }
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const params = new URL(request.url).searchParams;
    const preflight = params.get("preflight") === "0" ? false : params.get("preflight") === "on-demand" ? "on-demand" : true;
    const layers = params.get("layers") === "1";
    const css = pages.get(`${preflight}/${layers}/${params.get("minify") === "1"}`)!;
    // Without preflight the application supplies the public typography tokens.
    const typographyVariables =
      preflight === false
        ? Object.entries({ "font-size": [12, 14, 16, 18, 20, 24, 28, 36, 60].map((value) => `${value / 16}rem`), "line-height": [16, 20, 24, 26, 28, 30, 36, 40, 60].map((value) => `${value / 16}rem`), "letter-spacing": [0.0025, 0, 0, -0.0025, -0.005, -0.00625, -0.0075, -0.01, -0.025].map((value) => `${value}em`) })
            .flatMap(([property, values]) => values.map((value, index) => `--${property}-${index + 1}x:${value};`))
            .join("")
        : "";
    const baseline = `html{${typographyVariables}--font-weight-4x:400;--font-weight-6x:600;--font-weight-7x:700;--spacing:.25rem;--radius-2x:8px;--radius-4x:16px;--radius-5x:20px;--radius-6x:24px;font:16px sans-serif}*{border-style:solid}body{margin:0}main{padding:8px}[data-flow]{margin:8px;inline-size:400px;block-size:600px}[data-flow] i{display:block;width:10px;height:10px;flex:none}[data-stack],[data-nested-stack]{gap:5px}`;
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><style>${css}${baseline}</style>${markup}<script>addEventListener("load",()=>(${checkBrowser.toString()})(${JSON.stringify(cases)},${layers}));</script></html>`, { headers: { "content-type": "text/html" } });
  },
});
console.log(`Official commons regressions: ${server.url}`);
