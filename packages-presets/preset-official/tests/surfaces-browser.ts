// Run with Bun. Each surface sits on the page color; the runner samples the
// luminance 6px below the surface against the clean page 50px below it, in
// both appearances (teacss-rs notes/specs/v23.1-official-dense-table-form.md §3).
import { browserStyles } from "./browser-styles";

const surfaces = ["material-menu", "material-dialog", "dropdown-panel", "popover-content", "modal"];
const markup = surfaces.map((name) => `<div class="bg-color:neutral-150 p:16 w:[22rem]"><div data-surface="${name}" class="${name} pos:static d:block m:0 w:[12rem] h:16 max-w:none max-h:none bg-color:neutral-100 border-color:neutral-500"></div></div>`).join("\n");

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    const mode = query.get("mode") ?? "light";
    return new Response(
      `<!doctype html><html lang="en" data-css-appearance="${mode}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Surface elevation fixture</title><style>${pages.css(query)}${pages.baseline(query)}
body{margin:0;display:flex;flex-direction:column;gap:16px;padding:16px}
</style><body class="bg-color:neutral-150">${markup}</body></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "surfaces", url: server.url.href, routes: pages.routes, surfaces }));
