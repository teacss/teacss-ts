// Run with Bun. Each control renders by default, with `compact` on itself and
// inside a `compact` container; the runner measures border-box heights below
// and above `sm` (docs/specs/official-looks-modifiers-density.md §5).
import { browserStyles } from "./browser-styles";

const controls = {
  btn: `<button class="btn" type="button">Save</button>`,
  input: `<input class="input" aria-label="City" value="Lisbon">`,
  "input-shell": `<span class="input-shell"><span class="input-affix">$</span><input aria-label="Amount" value="12"></span>`,
  select: `<select class="select" aria-label="Status"><option>All</option></select>`,
  tab: `<button class="tab" role="tab" type="button">Overview</button>`,
  "pagination-link": `<a class="pagination-link" href="#p1">1</a>`,
};

const specimens = Object.entries(controls).flatMap(([name, html]) => {
  const self = html.replace(`class="${name}"`, `class="${name} compact"`);
  return [
    { id: `${name}-default`, compact: false, markup: html },
    { id: `${name}-self`, compact: true, markup: self },
    { id: `${name}-container`, compact: true, markup: `<div class="compact">${html}</div>` },
  ];
});
const markup = specimens.map(({ id, markup }) => `<section data-density="${id}">${markup}</section>`).join("\n");

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Control density fixture</title><style>${pages.css(query)}${pages.baseline(query)}
body{margin:0;display:flex;flex-wrap:wrap;gap:16px;padding:16px;background:white;align-items:flex-start}section{display:block}
</style>${markup}`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "density", url: server.url.href, routes: pages.routes, specimens: specimens.map(({ id, compact }) => ({ id, compact })), controls: Object.keys(controls) }));
