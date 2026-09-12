// Run with Bun and open the printed URLs to check computed theme inheritance.
import { createGenerator } from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard, type Theme } from "../src";

const markup = `
<main>
  <h1>Theme scope regressions</h1>
  <div class="theme-warm"><span id="light" class="bg-color:$color-ring">Light alias</span></div>
  <div class="dark"><div class="theme-warm"><span id="above" class="bg-color:$color-ring">Mode above</span></div></div>
  <div class="dark theme-warm"><span id="same" class="bg-color:$color-ring">Mode on variant</span></div>
  <div class="theme-warm"><div class="dark"><span id="below" class="bg-color:$color-ring text-color:$color-foreground">Mode below</span></div></div>
  <div class="theme-ocean"><div class="dark"><span id="variant-dark-below" class="bg-color:$color-ring">Variant dark below</span></div></div>
  <div class="dark"><div class="theme-ocean"><span id="variant-dark-above" class="bg-color:$color-ring">Variant dark above</span></div></div>
  <div class="theme-ocean dark"><span id="variant-dark-same" class="bg-color:$color-ring">Variant dark same element</span></div>
  <div class="theme-warm"><div data-theme="dark"><span id="custom" class="bg-color:$color-ring">Custom selector</span></div></div>
  <div class="theme-warm"><div class="theme-forest"><div class="dark"><span id="nested-earlier" class="bg-color:$color-ring">Inner variant declared earlier</span></div></div></div>
  <div class="theme-forest"><div class="theme-warm"><div class="dark"><span id="nested-later" class="bg-color:$color-ring">Inner variant declared later</span></div></div></div>
  <div class="theme-warm"><div class="theme-metric"><div class="dark"><span id="nested-partial" class="bg-color:$color-ring">Partial variant inherits outer color</span></div></div></div>
  <div class="theme-warm"><div class="theme-forest"><div class="theme-warm"><div class="dark"><span id="nested-repeat" class="bg-color:$color-ring">Repeated variant</span></div></div></div></div>
  <div class="theme-warm"><div class="theme-forest dark"><span id="nested-mode-root" class="bg-color:$color-ring">Mode on nested root</span></div></div>
  <div class="theme-palette"><span id="palette-light" class="bg-color:$color-palette">Palette dependency</span><div class="dark"><span id="palette-dark" class="bg-color:$color-palette">Explicit mode alias</span></div></div>
  <div class="dark"><div class="theme-palette"><span id="palette-dark-above" class="bg-color:$color-palette">Explicit mode alias above</span></div></div>
  <div class="theme-ocean"><div class="solar"><span id="custom-mode" class="bg-color:$color-ring">Variant-only mode</span></div></div>
  <div class="theme-ocean"><div class="theme-forest solar"><span id="custom-mode-nested" class="bg-color:$color-ring">Nested variant in another variant's mode</span></div></div>
  <div class="theme-brand"><span id="brand-light" class="bg-color:$color-ring">Light palette alias</span><div class="dark"><span id="brand-dark" class="bg-color:$color-ring">Dark palette alias</span></div></div>
  <div class="dark"><div class="theme-brand"><span id="brand-dark-above" class="bg-color:$color-ring">Dark palette alias above</span></div></div>
  <div class="dark"><span id="unscoped-native" class="bg-color:$color-linked">Mode-local application variable without an active variant</span></div>
  <div class="theme-cleared"><div class="dark"><span id="cleared-below" class="bg-color:$color-primary">Initial value in nested dark</span><span id="cleared-fallback" class="bg-color:$color-primary|red">Initial value keeps consumer fallback</span></div></div>
  <div class="theme-cleared dark"><span id="cleared-same" class="bg-color:$color-primary">Initial value on mode root</span></div>
  <div class="dark"><div class="theme-cleared"><span id="cleared-above" class="bg-color:$color-primary">Initial value below mode root</span></div></div>
  <pre id="results" role="status">Checking…</pre>
</main>`;

function checkBrowser() {
  const style = (id: string) => getComputedStyle(document.getElementById(id)!);
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  check("alias follows light variant", style("light").backgroundColor === "rgb(255, 0, 0)");
  check("mode above preserves variant", style("above").backgroundColor === "rgb(255, 0, 0)");
  check("mode on variant preserves variant", style("same").backgroundColor === "rgb(255, 0, 0)");
  check("mode below preserves variant", style("below").backgroundColor === "rgb(255, 0, 0)");
  check("unrelated dark role stays dark", style("below").color === "rgb(255, 255, 255)");
  check("variant dark below overrides base", style("variant-dark-below").backgroundColor === "rgb(255, 255, 0)");
  check("variant dark above overrides base", style("variant-dark-above").backgroundColor === "rgb(255, 255, 0)");
  check("variant dark on same element overrides base", style("variant-dark-same").backgroundColor === "rgb(255, 255, 0)");
  check("selector list includes custom mode selector", style("custom").backgroundColor === "rgb(255, 0, 0)");
  check("nearer variant wins despite earlier declaration", style("nested-earlier").backgroundColor === "rgb(0, 128, 0)");
  check("nearer variant wins with later declaration", style("nested-later").backgroundColor === "rgb(255, 0, 0)");
  check("partial nested variant inherits outer override", style("nested-partial").backgroundColor === "rgb(255, 0, 0)");
  check("repeated variant keeps nearest values", style("nested-repeat").backgroundColor === "rgb(255, 0, 0)");
  check("mode on nested variant keeps nearest values", style("nested-mode-root").backgroundColor === "rgb(0, 128, 0)");
  check("palette override rebinds alias", style("palette-light").backgroundColor === "rgb(255, 165, 0)");
  check("palette override preserves explicit global dark alias", style("palette-dark").backgroundColor === "rgb(102, 51, 153)");
  check("global dark alias survives mode above variant", style("palette-dark-above").backgroundColor === "rgb(102, 51, 153)");
  check("variant-only mode rebinds aliases", style("custom-mode").backgroundColor === "rgb(255, 192, 203)");
  check("variant-only mode respects nested overrides", style("custom-mode-nested").backgroundColor === "rgb(0, 128, 0)");
  check("variant alias uses light palette", style("brand-light").backgroundColor === "rgb(0, 0, 0)");
  check("variant alias does not freeze light palette in nested dark", style("brand-dark").backgroundColor === "rgb(0, 0, 255)");
  check("variant alias uses dark palette from ancestor", style("brand-dark-above").backgroundColor === "rgb(0, 0, 255)");
  check("inactive variants preserve mode-local application references", style("unscoped-native").backgroundColor === "rgb(0, 0, 255)");
  check("initial variant stays invalid below mode", style("cleared-below").backgroundColor === "rgba(0, 0, 0, 0)");
  check("initial variant preserves consumer fallback", style("cleared-fallback").backgroundColor === "rgb(255, 0, 0)");
  check("initial variant stays invalid on mode root", style("cleared-same").backgroundColor === "rgba(0, 0, 0, 0)");
  check("initial variant stays invalid under mode ancestor", style("cleared-above").backgroundColor === "rgba(0, 0, 0, 0)");
  document.getElementById("results")!.textContent = JSON.stringify({ passed: results.every((result) => result.passed), results }, null, 2);
}

const theme: Theme = {
  colors: { brand: { "500": "black" } },
  semanticColors: { foreground: "black", palette: "var(--color-brand-500)", linked: "var(--app-tone)" },
  modes: { dark: { colors: { brand: { "500": "blue" } }, semanticColors: { foreground: "white", palette: "rebeccapurple" } } },
  themes: {
    forest: { semanticColors: { primary: "green" } },
    warm: { semanticColors: { primary: "red" } },
    ocean: { semanticColors: { primary: "blue" }, modes: { dark: { semanticColors: { primary: "yellow" } }, solar: { semanticColors: { primary: "pink" } } } },
    metric: { radius: { "1x": "1rem" } },
    palette: { colors: { brand: { "500": "orange" } } },
    brand: { semanticColors: { primary: "var(--color-brand-500)" } },
    linked: { semanticColors: { linked: "orange" } },
    cleared: { semanticColors: { primary: "initial" } },
  },
};
const full = await createGenerator({ presets: [presetStandard({ variablePrefix: "qa-", modeSelectors: { dark: ".dark,[data-theme=dark]" } }), presetOfficial()], theme } as never);
const demand = await createGenerator({ presets: [presetStandard({ variablePrefix: "qa-", preflight: "on-demand", modeSelectors: { dark: ".dark,[data-theme=dark]" } }), presetOfficial()], theme } as never);
const fullCSS = (await full.generate(markup)).getLayers();
const demandCSS = (await demand.generate(markup)).getLayers();
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const css = new URL(request.url).pathname === "/on-demand" ? demandCSS : fullCSS;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><title>Theme scope regressions</title><style>${css}:root{--app-tone:red}.dark{--app-tone:blue}main{padding:24px}span{display:block;padding:4px}#results{font-size:12px}</style>${markup}<script>addEventListener('load', ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Theme scope regressions: ${server.url} and ${server.url}on-demand`);
