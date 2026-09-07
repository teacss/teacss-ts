// Run with Bun. Open each placement at narrow/desktop widths, activate the
// native trigger, inspect containment, then use Escape to check focus return.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetShortcuts } from "../src";

const placements = ["block-start", "block-start-inline-start", "block-start-inline-end", "inline-end", "inline-end-block-start", "inline-end-block-end", "block-end", "block-end-inline-start", "block-end-inline-end", "inline-start", "inline-start-block-start", "inline-start-block-end"];
const markup = (placement: string) => `<button id="trigger" popovertarget="panel">Open</button>
<div id="panel" popover="auto" role="dialog" aria-labelledby="title" class="popover-content popover-content--${placement}">
<h2 id="title" class="popover-title">Workspace details</h2>
<p class="popover-description">This tall content must remain readable when neither the requested side nor its opposite has enough room. The viewport fallback preserves the complete surface.</p>
<button popovertarget="panel" popovertargetaction="hide">Close</button></div>`;
const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetShortcuts()] });
const { css } = await generator.generate(placements.map(markup).join("\n"));
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const query = new URL(request.url).searchParams;
    const requested = query.get("placement") ?? "block-end";
    const placement = placements.includes(requested) ? requested : "block-end";
    const direction = query.get("dir") === "rtl" ? "rtl" : "ltr";
    const large = query.get("large") === "1";
    const compact = query.get("compact") === "1";
    return new Response(
      `<!doctype html><html lang="en" dir="${direction}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Popover collision fixture</title><style>${css}
html{font-size:${large ? 32 : 16}px}body{margin:0;font-family:system-ui}
#trigger{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%)}
button{font:inherit;padding:.25em .5em;border:1px solid;border-radius:.25em}
#panel{background:white;color:#171717;border-color:#737373}
#panel p{min-height:${compact ? 0 : 45}vh}#panel>*{flex-shrink:0}
</style>${markup(placement)}
<script>const panel=document.getElementById('panel');panel.addEventListener('toggle',event=>{if(event.newState==='open')panel.querySelector('button').focus()});</script></html>`,
      { headers: { "content-type": "text/html; charset=utf-8" } },
    );
  },
});
console.log(server.url.href);
