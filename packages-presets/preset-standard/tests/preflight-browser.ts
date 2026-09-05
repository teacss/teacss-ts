// Run with Bun and open the printed URL. Repeat with forced-colors emulation;
// native controls and keyboard focus must remain usable after the global reset.
import { createGenerator } from "@teacss/core";
import { presetArticles } from "@teacss/preset-articles";
import { presetShortcuts } from "@teacss/preset-shortcuts";
import { presetStandard } from "../src";

const markup = `
<main>
  <h1 id="heading">Standard reset</h1>
  <h2 id="styled-heading" class="font-size:32px font-weight:700">Utilities still win</h2>
  <p><small id="small">Small print</small> H<sub id="sub">2</sub>O x<sup id="sup">2</sup> <abbr id="abbr" title="Hypertext Markup Language">HTML</abbr></p>
  <p><small id="styled-small" class="font-size:24px">Explicit small size</small> <progress id="progress" aria-label="Completion" value="1" max="2"></progress></p>
  <section><dialog id="modal-dialog" aria-label="Centered dialog">Native modal centering</dialog></section>
  <section>
    <div id="native-popover" popover="manual">Native popover centering</div>
    <div id="styled-popover" popover="manual" class="m:0">Explicit popover margins</div>
  </section>
  <p><a id="link" href="#controls">Inherited link</a> · <code id="code">const baseline = true;</code></p>
  <ul id="list" role="list"><li>Unstyled list with explicit semantics</li></ul>
  <ul id="styled-list" class="list-style-type:disc p-s:6"><li>Explicit list marker</li></ul>
  <hr id="rule">
  <div style="width:160px"><img id="image" width="320" height="160" alt="Proportional placeholder" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3Crect width='320' height='160' fill='silver'/%3E%3C/svg%3E"></div>
  <svg id="icon" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="currentColor"/></svg>
  <svg id="inline-icon" class="d:inline" width="20" height="20" aria-hidden="true"></svg>
  <audio id="silent-audio"></audio>
  <canvas id="hidden-canvas" hidden>Hidden canvas</canvas>
  <canvas id="explicit-hidden-display" hidden class="d:block" width="1" height="1">Explicit display override</canvas>
  <video id="hidden-video" hidden="hidden"></video>
  <summary id="hidden-summary" hidden="invalid">Hidden summary</summary>
  <section id="until-found" hidden="until-found"><p>Searchable hidden content</p></section>
  <section id="until-found-uppercase" hidden="UNTIL-FOUND"><p>Case-insensitive hidden content</p></section>
  <table id="table"><tr><th>Header</th><td>Cell</td></tr></table>
  <section id="controls">
    <div style="width:160px"><fieldset id="fieldset"><legend>Details</legend><label>Wide input <input style="width:320px"></label></fieldset></div>
    <fieldset disabled><legend>Disabled group</legend><input id="fieldset-disabled" aria-label="Disabled group input"></fieldset>
    <label>File <input id="file" type="file" style="letter-spacing:2px"></label>
    <label>Styled file <input id="styled-file" type="file" class="font-size:24px@::file-selector-button"></label>
    <label>Name <input id="input" placeholder="Native text input"></label>
    <label>Choice <select id="select"><option>Native select</option></select></label>
    <label>Grouped choices <select multiple size="4"><optgroup label="Group"><option id="grouped-option">Indented option</option><option id="styled-grouped-option" class="p-s:8px">Custom indentation</option></optgroup><option id="ungrouped-option">Ungrouped option</option></select></label>
    <label>RTL choices <select dir="rtl" size="3"><optgroup label="Group"><option id="rtl-grouped-option">Indented from the right</option></optgroup></select></label>
    <label>Notes <textarea id="textarea">Editable</textarea></label>
    <label>Checked <input id="checkbox" type="checkbox" checked></label>
    <label>Unchecked <input type="checkbox"></label>
    <label>Radio <input id="radio" type="radio" checked></label>
    <label>Disabled <input id="disabled" disabled value="Disabled"></label>
    <button id="button" type="button">Native button</button>
  </section>
  <details><summary id="summary">Native disclosure</summary><p>Disclosure content</p></details>
  <dialog id="closed-dialog">Closed dialog</dialog>
  <span id="pseudo" class="content:empty@::before border-width:1@::before">Pseudo border baseline</span>
  <article class="article:base"><h2 id="article-heading">Article typography</h2><ul id="article-list"><li>Article list marker</li></ul></article>
  <h2 id="reset-heading" class="reset-heading">Local reset remains compatible</h2>
  <pre id="results" role="status">Checking…</pre>
</main>`;

function checkBrowser() {
  const element = (id: string) => document.getElementById(id)!;
  const style = (id: string, pseudo?: string) => getComputedStyle(element(id), pseudo);
  const results: { name: string; passed: boolean }[] = [];
  const check = (name: string, passed: boolean) => results.push({ name, passed });
  check("headings inherit type", style("heading").fontSize === "20px" && style("heading").fontWeight === "400");
  check("heading utilities win", style("styled-heading").fontSize === "32px" && style("styled-heading").fontWeight === "700");
  check("small text is proportional and overridable", style("small").fontSize === "16px" && style("styled-small").fontSize === "24px");
  check("annotations do not expand line sizing", style("sub").fontSize === "15px" && style("sup").fontSize === "15px" && style("sub").lineHeight === "0px" && style("sup").lineHeight === "0px");
  check("abbreviations keep a dotted underline", style("abbr").textDecorationLine === "underline" && style("abbr").textDecorationStyle === "dotted");
  check("progress aligns with the text baseline", style("progress").verticalAlign === "baseline");
  const modal = element("modal-dialog") as HTMLDialogElement;
  modal.showModal();
  const rect = modal.getBoundingClientRect();
  check("native modal stays centered", Math.abs(rect.left + rect.width / 2 - innerWidth / 2) < 1 && Math.abs(rect.top + rect.height / 2 - innerHeight / 2) < 1);
  modal.close();
  const popover = element("native-popover");
  check("closed popover stays hidden", style("native-popover").display === "none");
  popover.showPopover();
  const popoverRect = popover.getBoundingClientRect();
  check("native popover stays centered", Math.abs(popoverRect.left + popoverRect.width / 2 - innerWidth / 2) < 1 && Math.abs(popoverRect.top + popoverRect.height / 2 - innerHeight / 2) < 1);
  popover.hidePopover();
  check("popover hides after closing", style("native-popover").display === "none");
  const styledPopover = element("styled-popover");
  styledPopover.showPopover();
  check("popover margin utilities win", styledPopover.getBoundingClientRect().left === 0 && styledPopover.getBoundingClientRect().top === 0);
  styledPopover.hidePopover();
  check("link inherits decoration", style("link").textDecorationLine === "none");
  check("lists are unstyled", style("list").listStyleType === "none");
  check("list utilities win", style("styled-list").listStyleType === "disc");
  check("media is block and proportional", style("image").display === "block" && element("image").getBoundingClientRect().width === 160 && element("image").getBoundingClientRect().height === 80);
  check("SVG display is overridable", style("icon").display === "block" && style("inline-icon").display === "inline");
  check("audio without controls stays hidden", style("silent-audio").display === "none");
  check("hidden media stays hidden", style("hidden-canvas").display === "none" && style("hidden-video").display === "none");
  check("hidden baseline remains explicitly overridable", style("explicit-hidden-display").display === "block");
  check("invalid hidden values also hide normalized elements", style("hidden-summary").display === "none");
  check("until-found retains native discoverability", style("until-found").display !== "none" && style("until-found").contentVisibility === "hidden");
  check("until-found keywords are case-insensitive", style("until-found-uppercase").display !== "none" && style("until-found-uppercase").contentVisibility === "hidden");
  check("hr has one border", style("rule").borderTopWidth === "1px" && style("rule").borderBottomWidth === "0px");
  check("table borders collapse", style("table").borderCollapse === "collapse");
  check("code uses theme mono without shrinking", style("code").fontFamily === "monospace" && style("code").fontSize === "20px");
  check("input inherits font", style("input").fontSize === "20px" && style("input").fontFamily === "Arial");
  check("fieldset can shrink below its content width", element("fieldset").getBoundingClientRect().width === 160 && style("fieldset").minInlineSize === "0px");
  check("fieldset keeps native disabled behavior", element("fieldset-disabled").matches(":disabled"));
  check("file button inherits typography", style("file", "::file-selector-button").fontSize === "20px" && style("file", "::file-selector-button").fontFamily === "Arial" && style("file", "::file-selector-button").letterSpacing === "2px");
  check("file button keeps native appearance", style("file", "::file-selector-button").appearance !== "none");
  check("file button utilities win", style("styled-file", "::file-selector-button").fontSize === "24px");
  check("select inherits font", style("select").fontSize === "20px");
  check("grouped options retain visual hierarchy", style("grouped-option").paddingInlineStart === "20px" && style("ungrouped-option").paddingInlineStart === "0px");
  check("group indentation follows RTL", style("rtl-grouped-option").paddingRight === "20px" && style("rtl-grouped-option").paddingLeft === "0px");
  check("group indentation utilities win", style("styled-grouped-option").paddingInlineStart === "8px");
  check("textarea inherits font", style("textarea").fontSize === "20px");
  check("button inherits font", style("button").fontSize === "20px");
  check("native checkable appearances survive", style("checkbox").appearance !== "none" && style("radio").appearance !== "none");
  check("disabled state survives", element("disabled").matches(":disabled"));
  check("summary remains a list item", style("summary").display === "list-item");
  check("closed dialog stays hidden", style("closed-dialog").display === "none");
  check("pseudo border utilities work", style("pseudo", "::before").borderTopWidth === "1px" && style("pseudo", "::before").borderTopStyle === "solid");
  check("article headings override reset", Number.parseFloat(style("article-heading").fontSize) > 20);
  check("article lists override reset", style("article-list").listStyleType === "disc");
  check("local reset-heading stays usable", style("reset-heading").fontSize === "20px");
  element("results").textContent = JSON.stringify({ forcedColors: matchMedia("(forced-colors: active)").matches, passed: results.every((result) => result.passed), results }, null, 2);
}

const generator = await createGenerator({
  presets: [presetStandard(), presetShortcuts(), presetArticles()],
  theme: { fontFamily: { sans: "Arial", mono: "monospace" } },
} as never);
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><title>Standard reset regressions</title>
      <style>${css} main{padding:24px;font-size:20px;font-weight:400} main>*{margin-block:16px} #controls{display:flex;flex-wrap:wrap;gap:16px} #results{font-size:12px}</style>
      ${markup}<script>addEventListener('load', ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(`Standard reset regressions: ${server.url}`);
