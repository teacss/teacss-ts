// Run with Bun and open the printed URL. Add ?large=1 for 200% text sizing.
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const markup = `<main>
<section id="sample" class="mockup-code" dir="rtl">
  <header class="mockup-code-header"><span id="title" class="mockup-code-title">Build output for the shared structural catalogue</span><span class="mockup-code-language">Text</span><span class="mockup-code-actions"><a class="btn font-size:2x max-w:100% white-space:normal h:auto h:auto@sm min-h:8 p-y:1" href="#command">Jump to command</a></span></header>
  <div id="body" class="mockup-code-body" role="region" aria-labelledby="title" tabindex="0">
    <pre data-prefix="1" id="command" tabindex="-1"><code>Reading entry.css</code></pre>
    <pre data-prefix="2"><code>Generating utilities for the application, documentation, and component previews…</code></pre>
    <pre class="highlight"><code>Error: entry.css was not found.</code></pre>
  </div>
</section>
<section id="legacy" class="mockup-code"><pre data-prefix="$"><code>Legacy direct children still work.</code></pre></section>
<section id="empty" class="mockup-code"><div class="mockup-code-body" role="region" aria-label="Empty output" tabindex="0"></div></section>
<section id="numbered" class="mockup-code"><header class="mockup-code-header"><span class="mockup-code-title">install.sh</span><span class="mockup-code-language">typescript-with-an-unusually-long-language-label</span></header><div class="mockup-code-body" role="region" aria-label="Numbered code" tabindex="0"><pre data-prefix="1"><code>bun add @teacss/preset-shortcuts</code></pre><pre data-prefix="2"><code>bun add -d teacss</code></pre><div><pre id="nested" data-prefix="nested">Nested unowned content</pre></div></div></section>
<section class="mockup-code"><div id="override" class="mockup-code-body p-y:2 font-size:20px"><pre><code>Consumer override</code></pre></div></section>
<pre id="results" role="status">Checking…</pre>
</main>`;

function checkBrowser() {
  const node = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  const style = (selector: string) => getComputedStyle(node(selector));
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  const rows = [...document.querySelectorAll<HTMLElement>("#body > pre")];
  const body = node("#body");
  const header = node("#sample header");
  check("code overflows only its body", body.scrollWidth > body.clientWidth && node("#sample").scrollWidth === node("#sample").clientWidth);
  check(
    "all rows cover the scroll canvas",
    rows.every((row) => Math.abs(row.getBoundingClientRect().width - body.scrollWidth) < 1),
  );
  check("missing prefix retains the same code origin", new Set(rows.map((row) => row.querySelector("code")!.getBoundingClientRect().x)).size === 1);
  check("header has no blank outer band", header.getBoundingClientRect().top - node("#sample").getBoundingClientRect().top === 1);
  check("metadata follows RTL while code stays LTR", style("#sample header").direction === "rtl" && style("#body").direction === "ltr");
  check("title is not clipped", node("#title").scrollWidth <= node("#title").clientWidth && style("#title").textOverflow !== "ellipsis");
  check(
    "metadata stays inside its header",
    [...header.querySelectorAll<HTMLElement>("span, a")].every((el) => el.getBoundingClientRect().left >= header.getBoundingClientRect().left && el.getBoundingClientRect().right <= header.getBoundingClientRect().right),
  );
  check("legacy layout retains root scrolling and gutter", style("#legacy").overflowX === "auto" && Number.parseFloat(getComputedStyle(node("#legacy pre"), "::before").width) === Number.parseFloat(style("html").fontSize) * 2);
  check("empty body retains its block padding", node("#empty .mockup-code-body").getBoundingClientRect().height >= 32);
  check("nested pre is not owned by the outer mockup", style("#nested").display === "block" && getComputedStyle(node("#nested"), "::before").content === "none");
  check("file code retains both visible line numbers", getComputedStyle(node('#numbered pre[data-prefix="1"]'), "::before").content === '"1"' && getComputedStyle(node('#numbered pre[data-prefix="2"]'), "::before").content === '"2"');
  check("numbered code aligns across rows", node('#numbered pre[data-prefix="1"] code').getBoundingClientRect().left === node('#numbered pre[data-prefix="2"] code').getBoundingClientRect().left);
  check("long language labels remain inside the header", node("#numbered .mockup-code-language").scrollWidth <= node("#numbered .mockup-code-language").clientWidth && node("#numbered .mockup-code-language").getBoundingClientRect().right <= node("#numbered header").getBoundingClientRect().right);
  check("header padding uses the compact scale", Number.parseFloat(style("#sample header").paddingTop) === Number.parseFloat(style("html").fontSize) * 0.375);
  check("consumer utilities override body metrics", style("#override").fontSize === "20px" && Number.parseFloat(style("#override").paddingTop) === Number.parseFloat(style("#body").paddingTop) / 2);
  const headerX = header.getBoundingClientRect().x;
  body.scrollLeft = body.scrollWidth;
  check("scrolling leaves header stationary", body.scrollLeft > 0 && header.getBoundingClientRect().x === headerX);
  body.scrollLeft = 0;
  body.focus();
  check("code region accepts focus with an inset visible outline", document.activeElement === body && getComputedStyle(body).outlineStyle !== "none" && Number.parseFloat(getComputedStyle(body).outlineOffset) < 0);
  check("no page-wide overflow", document.documentElement.scrollWidth <= innerWidth);
  node("#results").textContent = JSON.stringify({ passed: results.every((result) => result.passed), width: innerWidth, textSize: style("html").fontSize, results }, null, 2);
}

const generator = await createGenerator({ presets: [presetStandard(), presetShortcuts()] } as never);
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const large = new URL(request.url).searchParams.has("large");
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Mockup regressions</title>
      <style>${css} html{font-size:${large ? 200 : 100}%} main{padding:16px} section{max-width:576px;margin:0 auto 24px;border-color:#ccc} .mockup-code-header{background:#eee;border-color:#ccc}.highlight{background:#fee;color:#800} #results{white-space:pre-wrap;font:12px monospace}</style>
      ${markup}<script>addEventListener('load', ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Mockup regressions: ${server.url}`);
