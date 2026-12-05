import { resolveEntryConfig } from "@teacss/config";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { transform } from "lightningcss";
import { BUILTIN_ROLE_PALETTES } from "../../preset-standard/src/role-palettes";
import { presetOfficial } from "../src";

const materials = ["panel", "sunken", "tooltip", "menu", "dialog", "fullscreen"];
const sheetSides = ["block-start", "block-end", "inline-start", "inline-end", "top", "bottom", "left", "right"];
const variants = ["primary", "outline", "neutral", "minimal", "general", "success", "warning", "failure"];
const radiusSteps = ["none", "small", "medium", "large"];
const tip = (id: string, place: string, text: string, trigger = "btn") => `<span id="page-${id}" class="tooltip"><button class="${trigger}" type="button">${id}</button><span class="tooltip-content tooltip-content--${place}" role="tooltip">${text}</span></span>`;
const tips = `<main class="p:4 d:grid gap:16">
<div class="stack-row juc:space-between">${tip("start", "inline-start", "Starts here and is long enough")}${tip("end", "inline-end", "Ends here and is long enough")}</div>
<div class="stack-row juc:space-between">${tip("top", "top", "A top tip near the edge that is fairly long")}${tip("bottom", "bottom", "A bottom tip near the edge, fairly long")}</div>
<div class="toolbar w:[18rem] max-w:100%">${tip("toolbar", "top", "Bold (Ctrl+B)", "btn btn--minimal")}</div></main>`;
const bar = (id: string, classes: string) => `<div id="${id}" class="toolbar ${classes}"><button class="btn btn--minimal" type="button">Bold</button></div>`;
const markup = `
<div id="materials">${materials.map((name) => `<div id="surface-${name}" class="surface-${name} p:4 m:4">${name}</div>`).join("")}</div>
<div id="buttons">${variants.map((name) => `<button id="btn-${name}" class="btn btn--${name}" type="button"><span>${name}</span></button>`).join("")}</div>
<button id="pending" class="btn btn--primary" type="button"><span>Save changes</span></button>
<button id="loading" class="btn btn--primary" type="button"><span>Save changes</span><span class="btn-spinner" aria-hidden="true">◌</span></button>
<button id="atomic-button" class="btn btn--outline bg-color:neutral-400@active" type="button">Override state</button>
<button id="large" class="btn btn--primary btn--large" type="button">Large</button>
<button id="disabled" class="btn btn--primary" type="button" disabled>Disabled</button>
<button id="aria-disabled" class="btn btn--primary" type="button" aria-disabled="true">Unavailable</button>
<input id="input" class="input" aria-label="Input"><select id="select" class="select" aria-label="Select"><option>Option</option></select><textarea id="textarea" class="textarea" aria-label="Text"></textarea>
<a id="brand" class="navbar-brand" href="#grid">Brand</a><a id="pagination" class="pagination-link" href="#grid">1</a>
<div id="grid" class="site-grid grid-columns:2 grid-rows:2 w:80 h:40"><div id="grid-cell" class="site-cell">First</div><div class="site-cell">Second</div><div class="site-cell">Third</div><div class="site-cell">Fourth</div><span id="cross" class="site-cross i-t:50% i-s:50%" aria-hidden="true"></span></div>
<div id="stat" class="stat-value">123,456</div><span id="crossfade" class="icon-crossfade" aria-hidden="true"></span>
<div style="visibility:hidden;pointer-events:none">${sheetSides.map((side) => `<div id="sheet-${side}" class="sheet sheet--${side}">Sheet</div>`).join("")}</div>
<button id="dock-control" class="dock-item" type="button">Home</button>
<div id="fade" class="faded-down"></div><dialog id="modal" class="modal modal--motion" open>Dialog</dialog>
<div id="role" class="prose-3x-mono"><strong>Strong</strong></div><div id="override" class="heading-4x font-size:5x line-height:6x font-weight:4x">Override</div>
<div id="toolbars"><div id="toolbar" class="toolbar"><button id="toolbar-btn" class="btn btn--minimal" type="button">Bold</button></div>
<div id="edge-block-start" class="toolbar toolbar--block-start"><div class="toolbar-group"><button id="edge-btn" class="btn btn--minimal" type="button">Bold</button></div></div>
${bar("edge-block-end", "toolbar--block-end")}${bar("edge-inline-start", "toolbar--vertical toolbar--inline-start")}${bar("edge-inline-end", "toolbar--vertical toolbar--inline-end")}
<div dir="rtl">${bar("edge-inline-start-rtl", "toolbar--vertical toolbar--inline-start")}${bar("edge-inline-end-rtl", "toolbar--vertical toolbar--inline-end")}</div>
${bar("edge-conditional", "toolbar--block-start@max-md toolbar--vertical@md toolbar--inline-start@md")}${bar("edge-overlap", "toolbar--block-start toolbar--vertical@md toolbar--inline-start@md")}
${bar("edge-no-line", "toolbar--block-start border-n-width:0")}${bar("edge-rounded", "toolbar--block-start rd:2x")}</div>
<div id="own-borders" hidden><i id="primary-border" class="border-width:1 border-color:primary-900"></i>
<div id="dialog-own" class="surface-dialog border-color:primary-900">Dialog</div><div id="dialog-plain" class="surface-dialog">Dialog</div>
<div id="fullscreen-own" class="surface-fullscreen border-color:primary-900">Fullscreen</div><div id="tooltip-surface-own" class="surface-tooltip border-color:primary-900">Tip</div>
<span id="tip-own" class="tooltip-content pos:static border-color:primary-900">Tip</span><dialog id="modal-own" class="modal border-color:primary-900">Modal</dialog>
<dialog id="modal-plain" class="modal">Modal</dialog><dialog id="own-sheet" class="sheet sheet--inline-end border-color:primary-900">Sheet</dialog></div>
<div id="joins"><div class="join join--block@md"><button id="md-first" class="btn" type="button">A</button><button class="btn" type="button">B</button><button id="md-last" class="btn" type="button">C</button></div>
<div dir="rtl"><div class="join join--block@md"><button id="md-rtl-first" class="btn" type="button">A</button><button id="md-rtl-last" class="btn" type="button">B</button></div></div>
<div class="w:[10rem] container-type:inline-size"><div class="join join--block@container-max-[14rem]"><span hidden>Hidden</span><button id="cq-first" class="btn" type="button">A</button><button id="cq-last" class="btn" type="button">B</button></div></div>
<div class="join join--block"><button id="own-first" class="btn rd:2x" type="button">A</button><button id="own-last" class="btn rd:2x" type="button">B</button></div></div>
<header class="navbar"><div class="navbar-start"><a id="brand-long" class="navbar-brand" href="#grid">Northwind Procurement and Contract Operations</a></div><div class="navbar-end"><button class="btn" type="button">Sign out</button></div></header>
<header class="navbar"><div class="navbar-start"><a id="brand-short" class="navbar-brand" href="#grid">Acme</a></div></header>
`;
const { config } = await resolveEntryConfig(`@presets "standard"; @primary "${BUILTIN_ROLE_PALETTES.join(",")}";`, import.meta.dir);
const pages = new Map<string, string>();
for (const preflight of [true, "on-demand"] as const) {
  for (const layers of [false, true]) {
    const generator = await createGenerator({ ...config, presets: [presetStandard({ preflight }), ...config.presets!, presetOfficial()], outputToCssLayers: layers } as never);
    const { css } = await generator.generate(markup + " bg-color:neutral-100 text-color:neutral-950");
    for (const minify of [false, true]) {
      const route = `?preflight=${preflight}&layers=${Number(layers)}&minify=${Number(minify)}`;
      pages.set(route, minify ? transform({ filename: "geist.css", code: Buffer.from(css), minify: true }).code.toString() : css);
    }
  }
}
for (const step of radiusSteps) {
  const { config: stepConfig } = await resolveEntryConfig(`@presets "standard"; @radius ${step};`, import.meta.dir);
  const generator = await createGenerator({ ...stepConfig, presets: [presetStandard(), ...stepConfig.presets!, presetOfficial()] } as never);
  pages.set(`?radius=${step}`, (await generator.generate(markup + " bg-color:neutral-100 text-color:neutral-950")).css);
}
const { config: tipsConfig } = await resolveEntryConfig(`@presets "standard";`, import.meta.dir);
const tipsCss = (await (await createGenerator({ ...tipsConfig, presets: [presetStandard(), ...tipsConfig.presets!, presetOfficial()] } as never)).generate(tips)).css;
const documents = new Map(
  [
    ["ltr", 'lang="en"'],
    ["rtl", 'dir="rtl" lang="ar"'],
  ].map(([direction, attributes]) => [`?tips=${direction}`, `<!doctype html><html ${attributes}><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Placed tips</title><style>${tipsCss}</style><body style="margin:0">${tips}</body></html>`]),
);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const route = new URL(request.url).search;
    return new Response(
      documents.get(route) ??
        `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Geist alignment</title><style>${pages.get(route)}body{padding:24px}#materials{display:flex;flex-wrap:wrap}#buttons{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:20px}#modal{position:static;margin:20px 0}#grid{margin:20px}#materials>div{min-width:120px}</style><body class="bg-color:neutral-100 text-color:neutral-950">${markup}</body></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "geist", url: server.url.href, routes: [...pages.keys()].filter((route) => !route.startsWith("?radius=")), radiusSteps, materials, variants, palettes: BUILTIN_ROLE_PALETTES }));
