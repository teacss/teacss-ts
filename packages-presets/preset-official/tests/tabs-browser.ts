// Run with Bun. Each route exercises the same bounded tab strip with different
// preflight, native-layer and minification settings.
import { browserStyles } from "./browser-styles";

const tabs = '<button class="tab">First tab</button><button class="tab">Second tab</button><button class="tab">Third tab</button>';
const markup = `<section id="horizontal" class="tab-group"><div class="tab-list">${tabs}</div><div class="tab-content">Panel content</div></section>
<section id="conditional" class="tab-group@sm"><div class="tab-list">${tabs}</div><div class="tab-content">Conditional panel</div></section>
<section id="vertical" class="tab-group"><div class="tab-list tab-list--vertical@sm">${tabs}</div><div class="tab-content">Vertical panel</div></section>`;

async function checkTabs() {
  const results: { name: string; passed: boolean; actual?: unknown }[] = [];
  const check = (name: string, passed: boolean, actual?: unknown) => results.push({ name, passed, actual });
  for (const id of ["horizontal", "conditional", "vertical"]) {
    const group = document.getElementById(id)!;
    const list = group.querySelector<HTMLElement>(".tab-list")!;
    const panel = group.querySelector<HTMLElement>(".tab-content")!;
    const bounds = group.getBoundingClientRect();
    for (const [part, element] of [
      ["strip", list],
      ["panel", panel],
    ] as const) {
      const rect = element.getBoundingClientRect();
      check(`${id} ${part} fits its group`, rect.left >= bounds.left - 1 && rect.right <= bounds.right + 1, { group: bounds.width, part: rect.width });
    }
    const vertical = id === "vertical" && matchMedia("(min-width:768px)").matches;
    check(`${id} preserves direction`, getComputedStyle(list).flexDirection === (vertical ? "column" : "row"));
    if (!vertical) {
      check(`${id} overflow stays inside its strip`, list.scrollWidth > list.clientWidth, { scroll: list.scrollWidth, client: list.clientWidth });
      const last = list.lastElementChild as HTMLButtonElement;
      last.focus();
      await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const rect = last.getBoundingClientRect();
      const viewport = list.getBoundingClientRect();
      check(`${id} focused last tab remains reachable`, document.activeElement === last && rect.left >= viewport.left - 1 && rect.right <= viewport.right + 1, { tab: rect.toJSON(), viewport: viewport.toJSON() });
    }
  }
  return { passed: results.every((result) => result.passed), count: results.length, results };
}

const pages = await browserStyles(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Tab group sizing fixture</title>
<style>${pages.css(query)}${pages.baseline(query)}
*{box-sizing:border-box}body{margin:0;font-family:system-ui}section{width:160px;margin:16px}button{font:inherit}
</style>${markup}<script>window.checkTabs=${checkTabs.toString()};</script></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(JSON.stringify({ teacssBrowserFixture: "tabs", url: server.url.href, routes: pages.routes }));
