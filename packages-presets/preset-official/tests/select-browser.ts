// Run with Bun to inspect native picker, rich labels and form behavior.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";

const markup = `<main class="stack-column gap:4 p:4 w:100% max-w:[28rem]">
  <h1>Native select enhancement</h1>
  <form id="form" class="stack-column gap:3">
    <label for="rich">Tea</label>
    <select id="rich" name="tea" class="select select--customizable">
      <button><selectedcontent></selectedcontent></button>
      <optgroup label="Green teas"><option value="sencha" selected>Sencha</option><option value="matcha">Matcha</option></optgroup>
      <option value="long">A very long tea name that must wrap in the picker and text-truncate in the selected content</option>
      <optgroup label="Unavailable" disabled><option value="disabled-group">Unavailable blend</option></optgroup>
      <option value="disabled" disabled>Sold out</option>
    </select>
    <button type="reset" class="btn">Reset</button>
    <button type="submit" class="btn">Inspect form value</button>
    <output id="value" aria-live="polite"></output>
  </form>
  <label for="rtl">RTL tea</label>
  <select id="rtl" dir="rtl" class="select select--customizable"><option value="green">الشاي الأخضر</option><option value="black">الشاي الأسود</option></select>
  <label for="disabled">Disabled select</label><select id="disabled" class="select select--customizable" disabled><option>Locked</option></select>
  <label for="multiple">Multiple stays native</label><select id="multiple" class="select select--customizable" multiple><option selected>First</option><option>Second</option></select>
  <label for="size">Size stays native</label><select id="size" class="select select--customizable" size="2"><option>First</option><option>Second</option></select>
  <pre id="results" class="white-space:pre-wrap overflow-wrap:anywhere"></pre>
</main>`;

function inspect() {
  const select = document.querySelector<HTMLSelectElement>("#rich")!;
  const content = select.querySelector("selectedcontent")!;
  document.querySelector("#results")!.textContent = JSON.stringify(
    {
      supported: CSS.supports("appearance", "base-select"),
      appearance: getComputedStyle(select).appearance,
      pickerAppearance: getComputedStyle(select, "::picker(select)").appearance,
      multipleAppearance: getComputedStyle(document.querySelector("#multiple")!).appearance,
      sizeAppearance: getComputedStyle(document.querySelector("#size")!).appearance,
      value: select.value,
      clonedText: content.textContent,
      noOverflow: document.documentElement.scrollWidth === innerWidth,
    },
    null,
    2,
  );
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    if (new URL(request.url).pathname === "/platform") {
      return new Response(
        `<!doctype html><meta charset="utf-8"><style>select,select::picker(select){appearance:base-select}</style><form><label>Platform only<select name="tea"><button><selectedcontent></selectedcontent></button><option value="sencha" selected>Sencha</option><option value="matcha">Matcha</option></select></label><button type="reset">Reset platform</button></form>`,
        { headers: { "content-type": "text/html" } },
      );
    }
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}html{font-size:16px}body{margin:0;background:white;color:#222}*,::before,::after{border-color:#999}</style>${markup}<script>
      addEventListener("load",${inspect.toString()});addEventListener("resize",${inspect.toString()});
      document.querySelector("#form").addEventListener("change",${inspect.toString()});
      document.querySelector("#form").addEventListener("reset",()=>requestAnimationFrame(${inspect.toString()}));
      document.querySelector("#form").addEventListener("submit",event=>{event.preventDefault();document.querySelector("#value").textContent=new FormData(event.currentTarget).get("tea");});
    </script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(server.url.href);
