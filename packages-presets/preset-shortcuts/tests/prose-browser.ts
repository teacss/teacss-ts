// Run with Bun, then open the printed URL in Chromium and WebKit at desktop
// and narrow widths. This checks computed CSS, not generator strings alone.
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const content = `<h1>A readable heading 可读标题</h1><p>中文与 TeaCSS 2026 混排。<ruby>字<rt>zì</rt></ruby></p>
<h2 class="font-size:20px">Consumer override</h2><ul><li>First<ul><li>Nested</li></ul></li></ul>
<dl><dt>Measure</dt><dd>A reading dimension</dd></dl><p><code>inline()</code></p>
<pre><code>const deliberatelyLongLine = "abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz0123456789abcdefghijklmnopqrstuvwxyz0123456789";</code></pre>
<figure><img width="960" height="480" alt="Local proportional specimen" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 960 480'%3E%3Crect width='960' height='480' fill='silver'/%3E%3C/svg%3E"><figcaption>Figure caption</figcaption></figure>
<table><caption>Table caption</caption><thead><tr><th>Stage</th><th>Owner</th></tr></thead><tbody><tr><td>Review</td><td>Editor</td></tr></tbody></table>
<section data-teacss-article-exclude><p>Excluded paragraph</p><div class="prose"><h3>Cannot reopen descendants inside an exclusion</h3></div></section>`;

const markup = `<main>
<section class="sample"><article id="base" class="prose">${content}</article></section>
<section class="sample"><article id="hans" lang="zh-Hans" class="prose-hans">${content}</article></section>
<section class="sample"><article id="hant" lang="zh-Hant" class="prose prose-hant">${content}</article></section>
<section class="sample turned"><article id="vertical" lang="zh-Hant" class="prose-hant writing-mode:vertical-rl">${content}</article></section>
<section class="sample" dir="rtl"><article id="rtl" class="prose"><blockquote>Inline start follows the reader</blockquote></article></section>
<pre id="results" role="status">Checking…</pre>
</main>`;

function checkBrowser() {
  const node = (selector: string) => document.querySelector<HTMLElement>(selector)!;
  const style = (selector: string) => getComputedStyle(node(selector));
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  check("root typography stays at 16px / 26px", style("#base").fontSize === "16px" && style("#base").lineHeight === "26px");
  check("root stays inside its frame", node("#base").getBoundingClientRect().width <= node("#base").parentElement!.clientWidth);
  check("semantic descendant utility overrides win", style("#base h2").fontSize === "20px" && style("#hans h2").fontSize === "20px");
  check("nested lists retain markers", style("#base ul ul").listStyleType === "disc");
  check("inline code shrinks once", style("#base p code").fontSize === "14px" && style("#base pre code").fontSize === "14px");
  check("code scrolls within its measure", style("#base pre").overflowX === "auto" && node("#base pre").scrollWidth > node("#base pre").clientWidth);
  check("media scales proportionally", Math.abs(node("#base img").getBoundingClientRect().width / node("#base img").getBoundingClientRect().height - 2) < 0.01);
  check("tables preserve cell geometry", style("#base td").paddingInlineStart === "12px" && style("#base td").borderBottomWidth === "1px");
  check("prose owns no code fill", style("#base pre").backgroundColor === "rgba(0, 0, 0, 0)");
  check("excluded descendants keep the reset", style("#base [data-teacss-article-exclude] p").marginBlockStart === "0px");
  check("an exclusion cannot reopen prose descendants", style("#base [data-teacss-article-exclude] h3").fontSize === "16px");
  check("simplified glyphs and measure", style("#hans").fontVariantEastAsian === "simplified" && style("#hans").maxInlineSize === "576px");
  check("traditional refinements win even with the base class", style("#hant").fontVariantEastAsian === "traditional" && style("#hant").maxInlineSize === "576px" && Math.abs(Number.parseFloat(style("#hant p").lineHeight) - 28.8) < 0.01);
  check("Han line breaking and justification", style("#hans p").lineBreak === "strict" && style("#hans p").textAlign === "justify");
  check("ruby remains over the text", style("#hant ruby").rubyPosition === "over");
  check("vertical flow and measure compose", style("#vertical").writingMode === "vertical-rl" && node("#vertical").getBoundingClientRect().height <= 576);
  check("vertical code stays horizontal and separated", style("#vertical pre").writingMode === "horizontal-tb" && style("#vertical pre").marginLeft === "21px" && style("#vertical pre").marginRight === "21px");
  check("RTL quotation borders use inline start", style("#rtl blockquote").borderRightWidth === "4px" && style("#rtl blockquote").borderLeftWidth === "0px");
  check("horizontal specimens do not overflow the page", document.documentElement.scrollWidth <= innerWidth);
  node("#results").textContent = JSON.stringify({ passed: results.every((result) => result.passed), width: innerWidth, results }, null, 2);
}

const generator = await createGenerator({ presets: [presetStandard(), presetShortcuts()] } as never);
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>Prose regressions</title>
      <style>${css} main{padding:16px} .sample{max-width:720px;margin:0 auto 32px;padding:16px;border:1px solid silver}.turned{overflow-x:auto} #results{white-space:pre-wrap;font:12px monospace}</style>
      ${markup}<script>addEventListener('load', ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Prose regressions: ${server.url}`);
