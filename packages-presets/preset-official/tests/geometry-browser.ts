// Run with Bun. Each specimen centres one rotated mark in a fixed square; the
// runner screenshots it and compares the painted ink bounds with the square's
// centre. Large `--scaling` exaggerates any off-centre V to many pixels.
import { browserStyles } from "./browser-styles";

const BOX = "d:flex justify-content:center align-items:center w:[160px] h:[160px] bg-color:white text-color:black";
const specimens = [
  { id: "chevron-up", markup: `<span data-geometry class="chevron-up ${BOX}"></span>` },
  { id: "chevron-down", markup: `<span data-geometry class="chevron-down ${BOX}"></span>` },
  { id: "chevron-left", markup: `<span data-geometry class="chevron-left ${BOX}"></span>` },
  { id: "chevron-right", markup: `<span data-geometry class="chevron-right ${BOX}"></span>` },
  { id: "chevron-open", markup: `<span data-geometry class="chevron-down rotate:225@::after ${BOX}"></span>` },
  // A following visible item keeps the separator; it sits outside the measured square.
  { id: "breadcrumb-ltr", markup: `<ol class="breadcrumb-list" dir="ltr"><li data-geometry class="breadcrumb-item ${BOX}"></li><li class="breadcrumb-item pos:absolute i-l:[-9999px]">Next</li></ol>` },
  { id: "breadcrumb-rtl", markup: `<ol class="breadcrumb-list" dir="rtl"><li data-geometry class="breadcrumb-item ${BOX}"></li><li class="breadcrumb-item pos:absolute i-l:[-9999px]">Next</li></ol>` },
];
const markup = specimens.map(({ id, markup }) => `<section id="${id}">${markup.replace("data-geometry", `data-geometry="${id}"`)}</section>`).join("\n");

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Rotated mark geometry fixture</title><style>${pages.css(query)}${pages.baseline(query)}
html{--scaling:6}body{margin:0;display:flex;flex-wrap:wrap;gap:16px;padding:16px;background:white}section{display:contents}ol{margin:0;padding:0}
</style>${markup}`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "geometry", url: server.url.href, routes: pages.routes, specimens: specimens.map(({ id }) => id) }));
