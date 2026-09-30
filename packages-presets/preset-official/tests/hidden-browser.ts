// Run with Bun and inspect #results. Routes: /, /?preflight=on-demand,
// /?preflight=0, /?preflight=0&reset=app; add &minify=1 or &layers=1.
// With reset enabled, use real Tab between #tab-before and #tab-after;
// #find-target supports native page-find and fragment-navigation verification.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { transform } from "lightningcss";
import { presetOfficial } from "../src";

const markup = `
<h1>Official native hidden regressions</h1>
<button id="focus-anchor">Focus anchor</button>
<section>
  <div data-hidden-fixture="Card" class="card" hidden><button>Card action</button></div>
  <button data-hidden-fixture="Button" class="btn" hidden>Button</button>
  <span class="avatar-group avatar-group--ring"><span data-hidden-fixture="Avatar ring" class="avatar" hidden><button>Avatar</button></span></span>
  <select data-hidden-fixture="Select" class="select" hidden><option>Choice</option></select>
  <input data-hidden-fixture="Checkbox" class="checkbox" type="checkbox" hidden>
  <input data-hidden-fixture="Radio" class="radio" type="radio" hidden>
  <input data-hidden-fixture="Toggle" class="toggle" type="checkbox" hidden>
  <input data-hidden-fixture="Color input" class="color-input" type="color" hidden>
  <div data-hidden-fixture="Tabs" class="tab-list" hidden><button class="tab">Tab</button></div>
  <ul data-hidden-fixture="Menu" class="menu" hidden><li class="menu-item"><button>Menu action</button></li></ul>
  <div data-hidden-fixture="Listbox" class="listbox-group" hidden><button class="listbox-option">Listbox option</button></div>
  <div data-hidden-fixture="Dropdown" class="dropdown-content" hidden><button>Dropdown action</button></div>
  <dialog data-hidden-fixture="Modal motion" class="modal modal--motion" open hidden><button>Modal action</button></dialog>
  <dialog data-hidden-fixture="Sheet motion" class="sheet sheet--inline-end" open hidden><button>Sheet action</button></dialog>
  <div class="stack-row@>span"><span data-hidden-fixture="Outer child target" hidden><button>Child target</button></span></div>
  <div class="mockup-code-body"><pre data-hidden-fixture="Authored child target" hidden><button>Pre target</button></pre></div>
  <div data-hidden-fixture="Popover" id="native-popover" popover class="popover-content" hidden><button>Popover action</button></div>
</section>
<section>
  <div data-native-tag="div" class="card" hidden="until-found">Until-found Card</div><div data-native-control="div" hidden="until-found">Native div</div>
  <button data-native-tag="button" class="btn" hidden="UnTiL-FoUnD">Until-found button</button><button data-native-control="button" hidden="UnTiL-FoUnD">Native button</button>
  <select data-native-tag="select" class="select" hidden="until-found"><option>Until-found select</option></select><select data-native-control="select" hidden="until-found"><option>Native select</option></select>
  <table><tbody data-native-tag="tbody" class="stack-row" hidden="false"><tr><td>Hidden table group</td></tr></tbody><tbody data-native-control="tbody" hidden="false"><tr><td>Native table group</td></tr></tbody></table>
  <embed data-native-tag="embed" class="stack-row" hidden><embed data-native-control="embed" hidden>
</section>
<section>
  <select id="custom-select" class="select select--customizable">
    <button id="custom-button" hidden><selectedcontent></selectedcontent></button>
    <option id="custom-option" hidden>Hidden option</option><option>Visible option</option>
    <optgroup label="Nested"><option id="custom-group-option" hidden>Hidden grouped option</option></optgroup>
  </select>
  <dialog id="closed-modal" class="modal" hidden><button>Closed modal</button></dialog>
  <dialog id="closed-sheet" class="sheet sheet--inline-end" hidden><button>Closed sheet</button></dialog>
  <div id="closed-popover" class="popover-content" popover hidden><button>Closed popover</button></div>
  <div id="override" class="card d:block" hidden>Ordinary application display</div>
  <div id="utility-only" class="d:flex" hidden>Standard utility</div>
  <div id="third-party" class="external-component" hidden>Third-party display</div>
  <div id="inline-style" style="display:flex" hidden>Inline display</div>
  <svg id="hidden-svg" class="d:block" hidden><circle r="8" /></svg>
  <div id="until-found-none" class="d:none" hidden="until-found">Hidden until found with display none</div>
  <div id="until-found-inline" style="display:none" hidden="UnTiL-FoUnD">Hidden until found with inline display</div>
</section>
<section id="tab-order">
  <button id="tab-before">Before hidden content</button><div class="card" hidden><button id="tab-hidden">Hidden tab stop</button></div><button id="tab-after">After hidden content</button>
</section>
<div class="card" id="find-container" hidden="until-found"><span id="find-target">TeaCSS until found search target</span></div>
<pre id="results">Checking…</pre>`;

async function checkBrowser(protectedDisplay: boolean) {
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const anchor = document.getElementById("focus-anchor")!;
  const fixtures = document.querySelectorAll<HTMLElement>("[data-hidden-fixture]");
  const display = (id: string) => getComputedStyle(document.getElementById(id)!).display;

  if (!protectedDisplay) {
    check("without reset, Official display remains an ordinary declaration", getComputedStyle(fixtures[0]!).display === "flex");
    check("without reset, application display can override hidden", display("override") === "block");
    check("without reset, Standard display can override hidden", display("utility-only") === "flex");
    check("without reset, third-party display can override hidden", display("third-party") === "grid");
    check("without reset, inline display can override hidden", display("inline-style") === "flex");
    check("without reset, until-found display is application-owned", display("until-found-none") === "none" && display("until-found-inline") === "none");
    document.getElementById("tab-hidden")!.focus();
    check("without reset, application must protect focus in hidden content", document.activeElement?.id === "tab-hidden");
    document.getElementById("results")!.textContent = JSON.stringify({ passed: results.every((result) => result.passed), results }, null, 2);
    return;
  }

  for (const fixture of fixtures) {
    const name = fixture.dataset.hiddenFixture!;
    check(`${name}: initially hidden`, fixture.getClientRects().length === 0);
    fixture.removeAttribute("hidden");
    if (fixture.hasAttribute("popover") && "showPopover" in fixture) fixture.showPopover();
    await frame();
    check(`${name}: removing hidden restores its layout`, fixture.getClientRects().length > 0);
    const motion = name.endsWith(" motion");
    if (motion && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const animated = getComputedStyle(fixture);
      check(`${name}: enables its real display transition`, animated.transitionProperty.includes("display"));
      check(
        `${name}: entrance animation is running`,
        fixture.getAnimations().some((animation) => animation.playState === "running"),
      );
      check(`${name}: entrance pose has not reached full opacity`, Number.parseFloat(animated.opacity) < 1);
    }
    const focusable = fixture.matches("button,input,select") ? fixture : fixture.querySelector<HTMLElement>("button,input,select")!;
    for (const value of ["", "hidden", "false", "unknown"]) {
      anchor.focus();
      fixture.setAttribute("hidden", value);
      check(`${name}: hidden=${JSON.stringify(value)} hides in the same frame`, fixture.getClientRects().length === 0);
      if (motion) check(`${name}: hidden=${JSON.stringify(value)} cancels the transition`, getComputedStyle(fixture).transitionProperty === "none" && fixture.getAnimations().length === 0);
      focusable.focus();
      check(`${name}: hidden=${JSON.stringify(value)} rejects focus()`, document.activeElement === anchor);
      await frame();
      check(`${name}: hidden=${JSON.stringify(value)} stays hidden next frame`, fixture.getClientRects().length === 0);
      fixture.removeAttribute("hidden");
      if (fixture.hasAttribute("popover") && "showPopover" in fixture && !fixture.matches(":popover-open")) fixture.showPopover();
      await frame();
    }
    if (motion) {
      const native = document.createElement("dialog");
      native.open = true;
      native.setAttribute("hidden", "until-found");
      document.body.append(native);
      fixture.setAttribute("hidden", "until-found");
      const actual = getComputedStyle(fixture);
      const control = getComputedStyle(native);
      check(`${name}: until-found immediately restores native display`, actual.display === control.display);
      check(`${name}: until-found immediately restores native content-visibility`, actual.contentVisibility === control.contentVisibility);
      check(`${name}: until-found cancels the transition`, actual.transitionProperty === "none" && fixture.getAnimations().length === 0);
      await frame();
      check(`${name}: until-found remains native next frame`, getComputedStyle(fixture).display === getComputedStyle(native).display);
      native.remove();
    }
    fixture.setAttribute("hidden", "");
    if (fixture.hasAttribute("popover") && "hidePopover" in fixture && fixture.matches(":popover-open")) fixture.hidePopover();
  }

  for (const target of document.querySelectorAll<HTMLElement>("[data-native-tag]")) {
    const tag = target.dataset.nativeTag!;
    const control = document.querySelector<HTMLElement>(`[data-native-control="${tag}"]`)!;
    const actual = getComputedStyle(target);
    const native = getComputedStyle(control);
    check(`${tag}: hidden keeps native display`, actual.display === native.display);
    check(`${tag}: hidden keeps native content-visibility`, actual.contentVisibility === native.contentVisibility);
    check(`${tag}: hidden keeps native visibility`, actual.visibility === native.visibility);
  }

  if (CSS.supports("appearance", "base-select")) {
    for (const id of ["custom-button", "custom-option", "custom-group-option"]) {
      const target = document.getElementById(id)!;
      check(`${id}: hidden target retains no layout`, getComputedStyle(target).display === "none" && target.getClientRects().length === 0);
    }
  }
  for (const id of ["closed-modal", "closed-sheet", "closed-popover"]) {
    const target = document.getElementById(id)!;
    target.removeAttribute("hidden");
    check(`${id}: removing hidden does not open native overlay`, target.getClientRects().length === 0);
  }
  for (const [id, restored] of [
    ["override", "block"],
    ["utility-only", "flex"],
    ["third-party", "grid"],
    ["inline-style", "flex"],
    ["hidden-svg", "block"],
  ]) {
    const target = document.getElementById(id!)!;
    check(`${id}: reset overrides ordinary display`, getComputedStyle(target).display === "none" && target.getClientRects().length === 0);
    target.removeAttribute("hidden");
    check(`${id}: removing hidden restores authored display`, getComputedStyle(target).display === restored);
    target.setAttribute("hidden", "");
  }
  const nativeUntilFound = document.querySelector<HTMLElement>('[data-native-control="div"]')!;
  for (const id of ["until-found-none", "until-found-inline"]) {
    const target = document.getElementById(id)!;
    check(`${id}: reset restores native display`, getComputedStyle(target).display === getComputedStyle(nativeUntilFound).display);
    check(`${id}: reset preserves native content visibility`, getComputedStyle(target).contentVisibility === getComputedStyle(nativeUntilFound).contentVisibility);
    target.removeAttribute("hidden");
    check(`${id}: removing hidden restores authored display none`, getComputedStyle(target).display === "none");
  }
  const find = document.getElementById("find-container")!;
  find.addEventListener("beforematch", () => {
    find.dataset.beforematch = "true";
  });
  for (const id of ["closed-modal", "closed-sheet"]) {
    const dialog = document.getElementById(id) as HTMLDialogElement;
    const outside = document.getElementById("tab-after")!;
    // Mirrors the local Modal/Sheet story callbacks: a queued close restores
    // lost focus while preserving native restoration and later user movement.
    const restore = () => {
      if (!dialog.open && (document.activeElement === document.body || dialog.contains(document.activeElement))) anchor.focus();
    };
    dialog.addEventListener("close", restore);
    for (const destination of ["native", "outside", "body", "reopened"]) {
      anchor.focus();
      dialog.showModal();
      const closed = new Promise<void>((resolve) => dialog.addEventListener("close", () => resolve(), { once: true }));
      dialog.close();
      if (destination === "outside") outside.focus();
      if (destination === "body") (document.activeElement as HTMLElement).blur();
      if (destination === "reopened") dialog.showModal();
      await closed;
      check(`${id}: queued close preserves ${destination} focus contract`, destination === "reopened" ? dialog.open && dialog.contains(document.activeElement) : document.activeElement === (destination === "outside" ? outside : anchor));
      if (dialog.open) {
        const closedAgain = new Promise<void>((resolve) => dialog.addEventListener("close", () => resolve(), { once: true }));
        dialog.close();
        await closedAgain;
      }
    }
    dialog.removeEventListener("close", restore);
  }
  document.getElementById("results")!.textContent = JSON.stringify({ passed: results.every((result) => result.passed), results }, null, 2);
}

const applicationReset = ':where([hidden]:not([hidden="until-found" i])){display:none!important}:where([hidden="until-found" i]){display:revert!important}';
const pages = new Map<string, string>();
for (const mode of ["full", "on-demand", "off", "app"]) {
  for (const layers of [true, false]) {
    const generator = await createGenerator<Theme>({
      presets: [presetStandard({ preflight: mode === "on-demand" ? "on-demand" : mode === "full" }) as unknown as Preset<Theme>, presetOfficial()],
      outputToCssLayers: layers,
    });
    const generated = await generator.generate(markup);
    const css = generated.css + (mode === "app" ? applicationReset : "");
    for (const minify of [true, false]) {
      const output = minify ? transform({ filename: "hidden.css", code: Buffer.from(css), minify: true }).code.toString() : css;
      pages.set(`${mode}/${layers}/${minify}`, output);
    }
  }
}
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch(request) {
    const params = new URL(request.url).searchParams;
    const mode = params.get("preflight") === "0" ? (params.get("reset") === "app" ? "app" : "off") : params.get("preflight") === "on-demand" ? "on-demand" : "full";
    const css = pages.get(`${mode}/${params.get("layers") === "1"}/${params.get("minify") === "1"}`)!;
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Official native hidden regressions</title><style>${css}html{--spacing:0.25rem;font:16px system-ui}body{padding:24px}section{margin:24px 0}pre{white-space:pre-wrap}.external-component{display:grid}</style>${markup}<script>addEventListener("load",()=>(${checkBrowser.toString()})(${mode !== "off"}));</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Official hidden regressions: ${server.url}`);
