// Independent CSS references exercise the public shortcuts, never their source
// definitions. The runner compares actual pixels in the same engine and route.
import { cn } from "@teacss/classes";
import { browserStyles } from "./browser-styles";

const definitions: Record<string, { image: string; size?: string }> = {
  checkerboard: { image: "conic-gradient(P 25%, transparent 0 50%, P 0 75%, transparent 0)", size: "64px 64px" },
  "checkerboard-grid": {
    image: "linear-gradient(to right, transparent 50%, P 50% calc(50% + 1px), transparent calc(50% + 1px)), linear-gradient(to bottom, transparent 50%, P 50% calc(50% + 1px), transparent calc(50% + 1px)), conic-gradient(N 25%, transparent 0 50%, N 0 75%, transparent 0)",
    size: "32px 32px, 32px 32px, 64px 64px",
  },
  "crosshatch-art": {
    image:
      "repeating-linear-gradient(22.5deg, transparent 0 2px, P 2px 3px, transparent 3px 8px), repeating-linear-gradient(67.5deg, transparent 0 2px, P 2px 3px, transparent 3px 8px), repeating-linear-gradient(112.5deg, transparent 0 2px, P 2px 3px, transparent 3px 8px), repeating-linear-gradient(157.5deg, transparent 0 2px, P 2px 3px, transparent 3px 8px)",
  },
  "diagonal-stripes": { image: "repeating-linear-gradient(45deg, transparent 0 2px, P 2px 4px)" },
  "dense-hatch": { image: "repeating-linear-gradient(135deg, P 0 1px, transparent 1px 5px)" },
  diagonal: { image: "repeating-linear-gradient(45deg, P 0 1px, transparent 1px 12px)" },
  "dot-grid": { image: "radial-gradient(circle, P 0 1px, transparent 1.5px)", size: "16px 16px" },
  "fine-grain": { image: "radial-gradient(circle at 25% 25%, P 0 0.75px, transparent 1.2px), radial-gradient(circle at 75% 75%, N 0 0.75px, transparent 1.2px)", size: "6px 6px, 6px 6px" },
  "graph-paper": { image: "linear-gradient(to right, transparent 50%, P 50% calc(50% + 1px), transparent calc(50% + 1px)), linear-gradient(to bottom, transparent 50%, P 50% calc(50% + 1px), transparent calc(50% + 1px))", size: "20px 20px" },
  "line-grid": { image: "repeating-linear-gradient(to bottom, transparent 0 12px, P 12px 13px, transparent 13px 24px)", size: "100% 24px" },
  "sparse-grain": { image: "radial-gradient(circle at 28% 24%, P 0 1px, transparent 1.5px), radial-gradient(circle at 72% 68%, N 0 0.85px, transparent 1.3px)", size: "72px 72px, 96px 96px" },
  "reverse-diagonal": { image: "repeating-linear-gradient(-45deg, P 0 1px, transparent 1px 12px)" },
};
const primary = "rgb(24, 53, 45)";
const neutral = "rgb(151, 66, 32)";
const referenceCss = Object.entries(definitions)
  .map(([name, { image, size }]) => `[data-reference="${name}"]{background-image:${image.replaceAll("P", primary).replaceAll("N", neutral)};${size ? `background-size:${size}` : ""}}`)
  .join("\n");
const gallery = Object.keys(definitions)
  .map((name) => `<section class="pair"><h2>${name}</h2><div class="swatch bg-pattern-${name}" data-pattern="${name}"></div><div class="swatch" data-reference="${name}"></div></section>`)
  .join("");
const paints = [
  ["missing", "", "", primary, primary],
  ["primary", "", "--bg-pattern-primary-color:blue", "blue", "blue"],
  ["neutral", "", "--bg-pattern-neutral-color:red", primary, "red"],
  ["both", "", "--bg-pattern-primary-color:blue;--bg-pattern-neutral-color:red", "blue", "red"],
  ["transparent-primary", "", "--bg-pattern-primary-color:transparent;--bg-pattern-neutral-color:red", "transparent", "red"],
  ["transparent-neutral", "", "--bg-pattern-primary-color:blue;--bg-pattern-neutral-color:transparent", "blue", "transparent"],
  ["invalid-primary", "", "--bg-pattern-primary-color:12px", "invalid", "invalid"],
  ["empty-primary", "", "--bg-pattern-primary-color: ", "invalid", "invalid"],
  ["invalid-neutral", "", "--bg-pattern-neutral-color:12px", "invalid", "invalid"],
  ["empty-neutral", "", "--bg-pattern-neutral-color: ", "invalid", "invalid"],
  ["guaranteed-invalid", "", "--bg-pattern-primary-color:initial", primary, primary],
  ["cyclic", "", "--bg-pattern-primary-color:var(--bg-pattern-primary-color)", primary, primary],
  ["inherited", "--bg-pattern-primary-color:blue;--bg-pattern-neutral-color:red", "", "blue", "red"],
  ["nested-primary", "--bg-pattern-primary-color:blue;--bg-pattern-neutral-color:red", "--bg-pattern-primary-color:green", "green", "red"],
  ["nested-follow", "--bg-pattern-primary-color:blue;--bg-pattern-neutral-color:red", "--bg-pattern-primary-color:green;--bg-pattern-neutral-color:var(--bg-pattern-primary-color,currentColor)", "green", "green"],
  ["local-current-color", "color:blue", "color:green", "green", "green"],
];
const paintMarkup = paints.map(([id, parent, style, p, n]) => `<div style="${parent}"><div id="paint-${id}" class="paint bg-pattern-checkerboard-grid" style="${style}" data-paint-primary="${p}" data-paint-neutral="${n}"></div></div>`).join("");
const overrides = [false, true]
  .flatMap((shortcutImportant) =>
    [false, true].flatMap((utilityImportant) =>
      [false, true].flatMap((reverse) =>
        ["", "@md"].map((condition) => {
          const tokens = [`bg-pattern-graph-paper${shortcutImportant ? "!" : ""}${condition}`, `bg-image:none${utilityImportant ? "!" : ""}${condition}`, `bg-size:auto${utilityImportant ? "!" : ""}${condition}`];
          if (reverse) tokens.reverse();
          return `<div data-override data-shortcut-important="${shortcutImportant}" data-utility-important="${utilityImportant}" data-condition="${condition}" class="${tokens.join(" ")}"></div>`;
        }),
      ),
    ),
  )
  .join("");
const oldAtoms = "bg-image:[linear-gradient(to_right,currentColor_1px,transparent_1px),linear-gradient(to_bottom,currentColor_1px,transparent_1px)] bg-size:[20px_20px]";
const revert = "bg-image:revert-layer bg-size:revert-layer";
const markup = `<h1>Official background patterns</h1><main id="geometry">${gallery}</main>
<section id="paints">${paintMarkup}<div id="unused-neutral" class="bg-pattern-graph-paper" style="--bg-pattern-neutral-color:12px"></div>
<div id="role-paints" class="bg-pattern-checkerboard-grid $bg-pattern-primary-color:$color-neutral-700 $bg-pattern-neutral-color:$color-primary-800"></div>
<div id="role-reference"></div></section>
<section id="cascade">
<div id="responsive" class="bg-pattern-graph-paper bg-pattern-dot-grid@md"></div>
<div id="retained-size" class="bg-pattern-graph-paper bg-pattern-diagonal@md"></div>
<div id="reset-size" class="bg-pattern-graph-paper bg-pattern-diagonal@md bg-size:auto@md"></div>
<div id="disabled-pattern" class="bg-pattern-graph-paper bg-image:none@md bg-size:auto@md"></div>
<div id="dynamic-pattern" class="bg-pattern-graph-paper bg-pattern-dot-grid@md"></div>
<div id="size-override" class="bg-pattern-graph-paper bg-size:[24px_24px]"></div>
<div id="revert-old" class="${cn(oldAtoms, revert)}"></div><div id="revert-new" class="${cn("bg-pattern-graph-paper", revert)}"></div>${overrides}</section>
<section id="hosts"><button id="before-host">Before</button><article id="host" class="bg-pattern-graph-paper"><span id="select-text">Selectable</span> <a id="host-link" href="#hosts" tabindex="0">Pattern link</a><button id="host-button">Pattern button</button></article><button id="after-host">After</button>
<article id="host-control"><span>Selectable</span> <a href="#hosts" tabindex="-1">Pattern link</a><button tabindex="-1">Pattern button</button></article>
<div id="hidden-pattern" class="bg-pattern-graph-paper" hidden>Hidden pattern</div><div id="hidden-control" hidden>Hidden control</div>
<div id="until-pattern" class="bg-pattern-graph-paper" hidden="until-found">Until found pattern</div><div id="until-control" hidden="until-found">Until found control</div></section>`;

function checkPatterns(patterns: typeof definitions, layers: boolean) {
  const results: { name: string; passed: boolean; actual?: unknown }[] = [];
  const check = (name: string, passed: boolean, actual?: unknown) => results.push({ name, passed, actual });
  const node = (id: string) => document.getElementById(id)!;
  const style = (id: string) => getComputedStyle(node(id));
  const list = (value: string) => {
    let depth = 0;
    return value
      .replaceAll(/\(|\)|,/g, (part) => {
        if (part === "(") depth++;
        if (part === ")") depth--;
        return part === "," && depth === 0 ? "|" : part;
      })
      .split("|")
      .map((part) => part.trim());
  };
  const sizes = (value: string, count: number) => {
    const entries = list(value);
    return Array.from({ length: count }, (_, index) => entries[index % entries.length]).join("|");
  };
  for (const name of Object.keys(patterns)) {
    const actual = getComputedStyle(document.querySelector(`[data-pattern="${name}"]`)!);
    const reference = getComputedStyle(document.querySelector(`[data-reference="${name}"]`)!);
    const count = list(reference.backgroundImage).length;
    check(`${name}: complete image layers`, actual.backgroundImage !== "none" && list(actual.backgroundImage).length === count, actual.backgroundImage);
    check(`${name}: used size per layer`, sizes(actual.backgroundSize, count) === sizes(reference.backgroundSize, count), { actual: actual.backgroundSize, expected: reference.backgroundSize });
    check(`${name}: transparent surface and independent paint inputs`, actual.backgroundColor === reference.backgroundColor && actual.color === reference.color);
  }
  const resolvedColor = (value: string) => {
    const sample = document.createElement("i");
    sample.style.color = value;
    document.body.append(sample);
    const color = getComputedStyle(sample).color;
    sample.remove();
    return color;
  };
  for (const paint of document.querySelectorAll<HTMLElement>("[data-paint-primary]")) {
    const actual = getComputedStyle(paint);
    const p = paint.dataset.paintPrimary!;
    const n = paint.dataset.paintNeutral!;
    if (p === "invalid") {
      check(`${paint.id}: invalid color invalidates image without resetting size`, actual.backgroundImage === "none" && actual.backgroundSize !== "auto", { image: actual.backgroundImage, size: actual.backgroundSize });
      continue;
    }
    const images = list(actual.backgroundImage);
    const colors = [resolvedColor(p), resolvedColor(p), resolvedColor(n)];
    const transparent = resolvedColor("transparent");
    check(
      `${paint.id}: primary and neutral layers resolve independently`,
      images.length === 3 &&
        images.every((image, index) => {
          const actualColors: string[] = image.replaceAll(/currentcolor/gi, actual.color).match(/rgba?\([^)]*\)/g) ?? [];
          return actualColors.includes(colors[index]!) && actualColors.every((color) => color === colors[index] || color === transparent);
        }),
      { image: actual.backgroundImage, colors },
    );
  }
  check("unused invalid neutral does not invalidate a single-ink image", style("unused-neutral").backgroundImage !== "none");
  const roleReference = node("role-reference");
  roleReference.style.backgroundImage = patterns["checkerboard-grid"]!.image.replaceAll("P", "var(--color-neutral-700)").replaceAll("N", "var(--color-primary-800)");
  check("role dependencies resolve in the active appearance", style("role-paints").backgroundImage !== "none" && style("role-paints").backgroundImage === style("role-reference").backgroundImage, { actual: style("role-paints").backgroundImage, reference: style("role-reference").backgroundImage });
  const graph = getComputedStyle(document.querySelector('[data-pattern="graph-paper"]')!);
  const dot = getComputedStyle(document.querySelector('[data-pattern="dot-grid"]')!);
  const diagonal = getComputedStyle(document.querySelector('[data-pattern="diagonal"]')!);
  const md = matchMedia("(min-width:1024px)").matches;
  const sameImage = (a: string, b: string) => a.replaceAll(/rgb\(24, 53, 45\)|currentcolor/gi, "INK") === b.replaceAll(/rgb\(24, 53, 45\)|currentcolor/gi, "INK");
  check("responsive image and size restore at md", sameImage(style("responsive").backgroundImage, (md ? dot : graph).backgroundImage) && style("responsive").backgroundSize === (md ? dot : graph).backgroundSize);
  check("image-only replacement retains old size without an explicit reset", sameImage(style("retained-size").backgroundImage, (md ? diagonal : graph).backgroundImage) && sizes(style("retained-size").backgroundSize, 1) === sizes(graph.backgroundSize, 1));
  check("image-only replacement honors explicit size reset", sameImage(style("reset-size").backgroundImage, (md ? diagonal : graph).backgroundImage) && style("reset-size").backgroundSize === (md ? "auto" : graph.backgroundSize));
  check("explicit none/auto disables both properties", md ? style("disabled-pattern").backgroundImage === "none" && style("disabled-pattern").backgroundSize === "auto" : sameImage(style("disabled-pattern").backgroundImage, graph.backgroundImage));
  check("24px utility overrides shortcut size", sizes(style("size-override").backgroundSize, 2) === "24px 24px|24px 24px");
  for (const item of document.querySelectorAll<HTMLElement>("[data-override]")) {
    const active = item.dataset.condition !== "@md" || md;
    const shortcutWins = active && item.dataset.shortcutImportant === "true" && (item.dataset.utilityImportant !== "true" || layers);
    const actual = getComputedStyle(item);
    check(`${item.className}: importance and layer precedence`, shortcutWins ? sameImage(actual.backgroundImage, graph.backgroundImage) && actual.backgroundSize === graph.backgroundSize : actual.backgroundImage === "none" && actual.backgroundSize === "auto", {
      image: actual.backgroundImage,
      size: actual.backgroundSize,
      shortcutWins,
    });
  }
  check("cn removes legacy atoms before revert-layer", style("revert-old").backgroundImage === "none" && style("revert-old").backgroundSize === "auto");
  check("revert-layer may expose the surviving shortcut", layers ? sameImage(style("revert-new").backgroundImage, graph.backgroundImage) && style("revert-new").backgroundSize === graph.backgroundSize : style("revert-new").backgroundImage === "none" && style("revert-new").backgroundSize === "auto");
  const dynamic = node("dynamic-pattern");
  dynamic.classList.remove("bg-pattern-dot-grid@md");
  check("removing the conditional class restores the base immediately", sameImage(style("dynamic-pattern").backgroundImage, graph.backgroundImage) && style("dynamic-pattern").backgroundSize === graph.backgroundSize);
  dynamic.classList.add("bg-pattern-dot-grid@md");
  for (const property of ["display", "position", "isolation", "z-index", "overflow", "opacity", "filter", "mask-image", "color", "background-color", "background-repeat", "background-position", "background-origin", "background-clip", "background-attachment", "pointer-events", "forced-color-adjust"]) {
    const actual = style("host").getPropertyValue(property);
    const expected = style("host-control").getPropertyValue(property);
    const perImage = ["background-repeat", "background-position", "background-origin", "background-clip", "background-attachment"].includes(property);
    check(`host preserves ${property}`, perImage ? sizes(actual, 2) === sizes(expected, 2) : actual === expected, { actual, expected });
  }
  for (const pseudo of ["::before", "::after"]) check(`host does not create ${pseudo}`, getComputedStyle(node("host"), pseudo).content === getComputedStyle(node("host-control"), pseudo).content);
  for (const prefix of ["hidden", "until"]) {
    check(`${prefix}: native hidden behavior matches the control`, style(`${prefix}-pattern`).display === style(`${prefix}-control`).display && style(`${prefix}-pattern`).contentVisibility === style(`${prefix}-control`).contentVisibility);
  }
  const host = node("host").getBoundingClientRect();
  const control = node("host-control").getBoundingClientRect();
  check("background does not change host layout", host.width === control.width && host.height === control.height, { host: host.toJSON(), control: control.toJSON() });
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    const consumerColors = query.get("preflight") === "false" ? 'html{--color-neutral-700:#789;--color-primary-800:#456}html[data-css-appearance="dark"]{--color-neutral-700:#abc;--color-primary-800:#cde}' : "";
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Background pattern fixture</title>
<style>${pages.css(query)}${pages.baseline(query)}${consumerColors}
*{box-sizing:border-box}body{margin:0;padding:16px;font:14px/1.5 system-ui;color:${primary};background:white}h1{font-size:22px;margin:0 0 16px}h2{font-size:14px;margin:0;grid-column:1/-1}
#geometry{display:flex;flex-wrap:wrap;gap:16px}.pair{display:grid;grid-template-columns:160px 160px;gap:8px}.swatch{width:160px;height:128px;background-color:rgb(249,246,235);--bg-pattern-primary-color:${primary};--bg-pattern-neutral-color:${neutral}}
@media(max-width:400px){.pair{grid-template-columns:160px}}
.paint{width:48px;height:48px}#paints,#cascade{display:flex;flex-wrap:wrap;gap:4px}#cascade>div{width:48px;height:48px}#hosts{margin-top:16px}#host,#host-control{width:280px;padding:8px;background-color:#eee;background-position:3px 5px;background-repeat:no-repeat;background-origin:content-box;background-clip:padding-box;background-attachment:local}#select-text{display:inline-block}#host a,#host-control a{margin:0 8px}button,a{font:inherit}a:focus-visible,button:focus-visible{outline:2px solid currentColor;outline-offset:2px}
${referenceCss}</style>${markup}<script>window.checkPatterns=()=>(${checkPatterns.toString()})(${JSON.stringify(definitions)},${query.get("layers") === "1"});
for(const id of ['host-link','host-button'])document.getElementById(id).addEventListener('click',event=>{event.preventDefault();event.currentTarget.dataset.clicked='true'});</script></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "background-pattern", url: server.url.href, routes: pages.routes, patterns: Object.keys(definitions) }));
