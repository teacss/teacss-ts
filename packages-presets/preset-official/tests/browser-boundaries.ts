// Run with Bun and open the printed URL. These nested and self-direction
// cases exercise actual CSS ownership, not string-only selector assertions.
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { presetOfficial } from "../src";
import { checkHoverModifierContracts, checkModifierContracts, modifierContractsMarkup } from "./browser-modifier-contracts";

const markup = `
<h1>Owned shortcut boundaries</h1>
<p id="swap-copy-line">Notifications are <label class="swap"><input id="swap-copy-input" aria-label="Notifications enabled" type="checkbox"><span id="swap-copy-off" class="swap-off" aria-hidden="true">off</span><span id="swap-copy-on" class="swap-on" aria-hidden="true">on</span></label> for this workspace.</p>
<p id="swap-active-copy" class="swap swap--active"><span id="swap-active-on" class="swap-on">Active</span><span id="swap-active-off" class="swap-off">Inactive</span></p>
<p id="swap-mixed-line">Current state: <label id="swap-mixed-copy" class="swap"><input id="swap-mixed-input" aria-label="Mixed fixture" type="checkbox"><span id="swap-mixed-off" class="swap-off" aria-hidden="true">Off</span><span id="swap-mixed-on" class="swap-on" aria-hidden="true">On</span><span id="swap-mixed-face" class="swap-indeterminate" aria-hidden="true">Mixed</span></label> selection.</p>
<div class="fab pos:static"><p id="fab-copy">Draft reference</p></div>
<div class="rating" role="img" aria-label="Rated three"><span id="rating-copy">3</span></div>
<span id="pagination-copy" class="pagination-ellipsis">…</span>
<label>Native file selection <input id="file-selection" type="file" class="file-input"></label>
<ol id="steps-long-content" class="step-group step-group--vertical" style="width:222px"><li class="step"><div class="step-row"><span class="step-marker">1</span><div class="step-content"><strong class="step-title">Review</strong><p>OneVeryLongUnbrokenWordCanWrapWithoutWideningTheWholeStep</p></div></div></li></ol>
<label>Manual textarea <textarea id="textarea-manual" class="textarea" rows="3">Manual resize</textarea></label>
<label>Autosize textarea <textarea id="textarea-auto" class="textarea textarea--autosize" rows="3">Content resize</textarea></label>
<label>Consumer resize override <textarea id="textarea-override" class="textarea textarea--autosize resize:vertical">Manual override</textarea></label>
<div id="carousel-axis-horizontal" class="carousel" style="width:160px;height:80px"><div class="carousel-item" style="width:320px">Horizontal scroll</div></div>
<div id="carousel-axis-vertical" class="carousel carousel--vertical" tabindex="0" role="region" aria-label="Vertical carousel fixture" style="width:160px;height:80px"><div class="carousel-item" style="height:160px">Vertical scroll</div></div>
<div dir="ltr"><div id="carousel-rtl" dir="rtl" class="carousel" style="width:160px;height:80px;scroll-behavior:auto"><div class="carousel-item" style="width:160px">One</div><div class="carousel-item" style="width:160px">Two</div><div class="carousel-item" style="width:160px">Three</div></div></div>
<div id="avatar-square" class="avatar rd:0"><img id="avatar-square-image" class="avatar-image" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3C/svg%3E"><span id="avatar-square-fallback" class="avatar-fallback">A</span></div>
<div id="avatar-rounded" class="avatar rd:4x"><img id="avatar-rounded-image" class="avatar-image" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E%3C/svg%3E"><span id="avatar-rounded-fallback" class="avatar-fallback">B</span></div>
<div class="avatar-group"><span id="avatar-hidden-first" class="avatar" hidden></span><span id="avatar-visible-first" class="avatar"></span><span id="avatar-visible-second" class="avatar"></span></div>
<div class="avatar-group avatar-group--ring"><span class="avatar" hidden></span><span id="avatar-ring-first" class="avatar"></span><span id="avatar-ring-second" class="avatar"></span></div>
<section><select id="select-self" dir="rtl" class="select"><option>RTL</option></select>
<div dir="rtl"><select id="select-nested" dir="ltr" class="select"><option>LTR inside RTL</option></select></div>
<a id="badge-self" dir="rtl" class="badge badge--link" href="#results">RTL</a>
<div dir="rtl"><a id="badge-nested" dir="ltr" class="badge badge--link" href="#results">LTR</a></div></section>
<ol class="breadcrumb-list"><li id="crumb-self" dir="rtl" class="breadcrumb-item">RTL</li><li>End</li></ol>
<ol class="breadcrumb-list" dir="rtl"><li id="crumb-nested" dir="ltr" class="breadcrumb-item">LTR</li><li>End</li></ol>
<ol class="breadcrumb-list"><li id="crumb-before-hidden-tail" class="breadcrumb-item">Visible</li><li id="crumb-hidden-tail" class="breadcrumb-item" hidden>Hidden</li></ol>
<ol class="breadcrumb-list" dir="rtl"><li id="crumb-before-hidden-middle" class="breadcrumb-item">First</li><li id="crumb-hidden-middle" class="breadcrumb-item" hidden>Hidden</li><li id="crumb-visible-last" class="breadcrumb-item">Last</li></ol>
<section><div class="tooltip">Anchor<span id="tooltip-self" dir="rtl" class="tooltip-content tooltip-content--top">RTL</span></div>
<div class="tooltip" dir="rtl">Anchor<span id="tooltip-nested" dir="ltr" class="tooltip-content tooltip-content--top">LTR</span></div></section>
<ol class="step-group step-group--vertical" dir="rtl"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div class="step-row"><span id="connector-self" class="step-connector"></span><span class="step-marker">2</span></div></li></ol>
<div dir="rtl"><ol dir="ltr" class="step-group step-group--vertical"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div class="step-row"><span id="connector-nested" class="step-connector"></span><span class="step-marker">2</span></div></li></ol></div>
<ol class="step-group step-group--vertical"><li class="step"><div class="step-row"><span class="step-marker">1</span><div class="step-content">
  <ol class="step-group"><li class="step"><div id="row-inner" class="step-row"><span class="step-marker">A</span></div></li><li class="step"><div class="step-row"><span id="connector-inner" class="step-connector"></span><span class="step-marker">B</span></div></li></ol>
</div></div></li></ol>
<ol class="timeline timeline--vertical"><li class="timeline-item"><span class="timeline-start">Outer start</span><div class="timeline-end">
  <ol class="timeline"><li class="timeline-item"><span id="timeline-inner-start" class="timeline-start">Inner start</span><span class="timeline-middle">O</span><span id="timeline-inner-end" class="timeline-end">Inner end</span><hr id="timeline-inner-rule"></li></ol>
</div></li></ol>
<div class="chat chat--end"><div class="chat-bubble">Outer<div class="chat chat--start"><div id="chat-inner" class="chat-bubble">Inner</div></div></div></div>
<div class="chat chat--start"><div id="chat-reference" class="chat-bubble">Standalone start</div></div>
<span class="swap swap--active"><span class="swap-on">Outer on<span class="swap"><span id="swap-inner-on" class="swap-on">Inner on</span><span id="swap-inner-off" class="swap-off">Inner off</span></span></span><span class="swap-off">Outer off</span></span>
<div class="card card--side" style="width:400px"><div class="card-body"><div class="card" style="width:100px"><figure class="card-media" style="height:80px"><img id="card-inner-image" width="100" height="50" alt="Fixture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='50'%3E%3C/svg%3E"></figure></div></div></div>
<figure class="card-media" style="width:160px">
  <img id="card-direct-image" width="320" height="160" alt="Direct card media" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3C/svg%3E">
  <picture id="card-direct-picture"><img id="card-picture-image" width="320" height="160" alt="Picture card media" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3C/svg%3E"></picture>
  <video id="card-direct-video" width="320" height="160" aria-label="Direct video media"></video>
  <svg id="card-direct-svg" width="320" height="160" viewBox="0 0 320 160" aria-hidden="true"></svg>
</figure>
<div class="card card--side" style="width:400px;height:200px">
  <figure id="card-side-media" class="card-media" style="width:160px">
    <picture><img id="card-side-picture-image" width="320" height="160" alt="Side picture media" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3C/svg%3E"></picture>
    <figcaption class="card-overlay">
      <svg id="card-overlay-icon" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"></svg>
      <img id="card-overlay-image" width="24" height="12" alt="Overlay media" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='12'%3E%3C/svg%3E">
      <div class="card" style="width:100px;flex-shrink:0"><figure class="card-media" style="height:80px"><img id="card-overlay-nested-image" width="100" height="50" alt="Nested card media" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='50'%3E%3C/svg%3E"></figure></div>
    </figcaption>
  </figure>
  <div class="card-body">Side card with independent overlay content</div>
</div>
<div class="card card--side@md" style="width:400px;height:200px"><figure id="card-responsive-media" class="card-media" style="width:160px"><picture><img id="card-responsive-image" width="320" height="160" alt="Responsive side picture" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='160'%3E%3C/svg%3E"></picture></figure><div class="card-body">Responsive side card</div></div>
<section class="filter" aria-label="Unselected outer filter">
  <button id="filter-outer-option" class="btn" aria-pressed="false">Outer option</button>
  <button id="filter-outer-reset" class="btn filter-reset" type="reset">Clear outer</button>
  <div class="filter" aria-label="Selected inner filter">
    <button class="btn" aria-pressed="true">Inner selected</button>
    <button id="filter-inner-reset" class="btn filter-reset" type="reset">Clear inner</button>
  </div>
</section>
<section class="filter" aria-label="Selected outer filter">
  <button class="btn" aria-pressed="true">Outer selected</button>
  <button id="filter-outer-alternative" class="btn" aria-pressed="false">Outer alternative</button>
  <div class="filter" aria-label="Unselected inner filter">
    <button id="filter-inner-option" class="btn" aria-pressed="false">Inner option</button>
    <button id="filter-empty-reset" class="btn filter-reset" type="reset">Clear inner</button>
  </div>
</section>
<section class="filter" aria-label="Wrapped native options">
  <label><input type="radio" name="wrapped" checked>Wrapped selection</label>
  <button id="filter-wrapped-option" class="btn" aria-pressed="false">Direct option</button>
  <button id="filter-wrapped-reset" class="btn filter-reset" type="reset">Clear direct options</button>
</section>
<section class="filter" data-filter-mode="multiple" data-css-appearance="dark" aria-label="Multiple filter with independent color mode">
  <button class="btn" aria-pressed="true">Selected</button>
  <button id="filter-multiple-option" class="btn" aria-pressed="false">Keep visible</button>
</section>
<section class="filter" data-filter-mode="single" data-css-appearance="multiple" aria-label="Single filter ignores color mode value">
  <button class="btn" aria-pressed="true">Selected</button>
  <button id="filter-single-option" class="btn" aria-pressed="false">Collapse alternative</button>
</section>
<section role="menu" aria-label="Checkable menu">
  <button role="menuitemcheckbox" aria-checked="true" class="menu-action"><span id="menu-checked" class="menu-indicator" aria-hidden="true">✓</span>Checked</button>
  <button role="menuitemcheckbox" aria-checked="false" class="menu-action"><span id="menu-unchecked" class="menu-indicator" aria-hidden="true">✓</span>Unchecked<span aria-checked="true" aria-hidden="true"><span id="menu-unowned" class="menu-indicator">Decorative state</span></span></button>
</section>
<table class="table table--pin-rows table--pin-cols">
  <caption>Nested tables own their pinning and row borders</caption>
  <thead id="table-outer-head"><tr><th scope="col">Outer heading</th><th scope="col">Detail</th></tr></thead>
  <tbody><tr class="table-row"><th id="table-outer-label" scope="row">Outer row</th><td>
    <table class="table"><caption>Independent inner table</caption>
      <thead id="table-inner-head"><tr><th scope="col">Inner heading</th><th scope="col">Value</th></tr></thead>
      <tbody><tr><th id="table-inner-label" scope="row">Inner row</th><td id="table-inner-cell">Inner value</td></tr></tbody>
      <tfoot id="table-inner-foot"><tr><th scope="row">Total</th><td>1</td></tr></tfoot>
    </table>
  </td></tr></tbody>
</table>
<button>Before wrapped toggle</button>
<div id="toggle-nested-owner" class="toggle"><input aria-label="Outer unchecked fixture" type="checkbox"><span><input aria-label="Nested checked fixture" type="checkbox" checked></span></div>
<label id="toggle-direct-owner" class="toggle"><input aria-label="Direct checked fixture" type="checkbox" checked></label>
<label id="toggle-direct-rtl" dir="rtl" class="toggle"><input aria-label="Direct checked RTL fixture" type="checkbox" checked></label>
<label id="toggle-wrapped-track" class="toggle bg-color:currentColor@::before"><input id="toggle-wrapped-input" aria-label="Wrapped toggle" type="checkbox" style="appearance:none;width:0;height:0;margin:0;padding:0;border:0"></label>
${modifierContractsMarkup}
<pre id="results"></pre>`;

async function checkBrowser() {
  // Container units can settle after the first layout and start a finite thumb
  // transition. These assertions inspect the settled state, not animation timing.
  await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
  await Promise.allSettled(
    document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY)
      .map((animation) => animation.finished),
  );
  (document.getElementById("swap-mixed-input") as HTMLInputElement).indeterminate = true;
  const s = (id: string, pseudo?: string) => getComputedStyle(document.getElementById(id)!, pseudo);
  const squareAvatar = ["avatar-square-image", "avatar-square-fallback"].every((id) => s(id).borderTopLeftRadius === "0px");
  const roundedAvatar = ["avatar-rounded-image", "avatar-rounded-fallback"].every((id) => s(id).borderTopLeftRadius === s("avatar-rounded").borderTopLeftRadius);
  const firstAvatar = document.getElementById("avatar-hidden-first")!;
  const initialAvatarMargins = s("avatar-visible-first").marginInlineStart === "0px" && Number.parseFloat(s("avatar-visible-second").marginInlineStart) < 0 && s("avatar-ring-first").marginInlineStart === "0px" && Number.parseFloat(s("avatar-ring-second").marginInlineStart) < 0;
  firstAvatar.removeAttribute("hidden");
  const revealedAvatarMargin = Number.parseFloat(s("avatar-visible-first").marginInlineStart) < 0;
  firstAvatar.setAttribute("hidden", "");
  const tail = document.getElementById("crumb-hidden-tail")!;
  const hiddenTailSeparator = s("crumb-before-hidden-tail", "::after").display === "none";
  tail.removeAttribute("hidden");
  const revealedTailSeparator = s("crumb-before-hidden-tail", "::after").display === "block";
  tail.setAttribute("hidden", "");
  const rtlTrack = document.getElementById("carousel-rtl")!;
  rtlTrack.scrollBy({ left: rtlTrack.clientWidth * (s("carousel-rtl").direction === "rtl" ? -1 : 1), behavior: "auto" });
  const rtlNext = rtlTrack.scrollLeft < 0;
  rtlTrack.scrollBy({ left: rtlTrack.clientWidth, behavior: "auto" });
  const rtlPrevious = rtlTrack.scrollLeft === 0;
  const centeredConnector = (id: string) => {
    const line = document.getElementById(id)!;
    const a = line.getBoundingClientRect();
    const b = line.parentElement!.querySelector(".step-marker")!.getBoundingClientRect();
    return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < 0.5;
  };
  const checks = {
    ...checkModifierContracts(),
    swapVisibleSelection: s("swap-copy-off").userSelect === "auto" && s("swap-copy-on").userSelect === "none",
    swapActiveSelection: s("swap-active-on").userSelect === "auto" && s("swap-active-off").userSelect === "none",
    swapMixedSelection: s("swap-mixed-face").userSelect === "auto" && s("swap-mixed-on").userSelect === "none" && s("swap-mixed-off").userSelect === "none",
    fabTextSelection: s("fab-copy").userSelect === "auto" && s("fab-copy").pointerEvents === "auto",
    ratingTextSelection: s("rating-copy").userSelect === "auto",
    paginationTextSelection: s("pagination-copy").userSelect === "auto",
    fileTextSelection: s("file-selection").userSelect === "auto",
    toggleTextSelection: s("toggle-direct-owner").userSelect === "auto",
    stepMarkerSelection: getComputedStyle(document.querySelector("#steps-long-content .step-marker")!).userSelect === "auto",
    stepsLongContent: document.getElementById("steps-long-content")!.scrollWidth === document.getElementById("steps-long-content")!.clientWidth,
    textareaManualResize: s("textarea-manual").resize === "vertical",
    textareaAutosizeResize: s("textarea-auto").resize === (CSS.supports("field-sizing", "content") ? "none" : "vertical"),
    textareaResizeOverride: s("textarea-override").resize === "vertical",
    carouselHorizontalContainment: s("carousel-axis-horizontal").overscrollBehaviorX === "contain",
    carouselVerticalContainment: s("carousel-axis-vertical").overscrollBehaviorY === "contain",
    carouselVerticalShrink: s("carousel-axis-vertical").minBlockSize === "0px",
    carouselRtlNextAndPrevious: rtlNext && rtlPrevious,
    avatarPartsInheritRootRadius: squareAvatar && roundedAvatar,
    avatarHiddenFirstOverlap: initialAvatarMargins && revealedAvatarMargin,
    breadcrumbHiddenTail: hiddenTailSeparator && revealedTailSeparator,
    breadcrumbHiddenMiddle: s("crumb-before-hidden-middle", "::after").display === "block" && s("crumb-visible-last", "::after").display === "none",
    toggleNestedOwner: s("toggle-nested-owner", "::before").translate === "0px",
    toggleDirectOwner: s("toggle-direct-owner", "::before").translate === "calc(-100% + 36px)",
    toggleDirectRtl: s("toggle-direct-rtl", "::before").translate === "calc(100% - 36px)",
    selectSelf: s("select-self").backgroundPosition === "14px 50%, 18px 50%",
    selectNested: s("select-nested").backgroundPosition === "calc(100% - 18px) 50%, calc(100% - 14px) 50%",
    badgeSelf: s("badge-self", "::before").translate === "50% -50%",
    badgeNested: s("badge-nested", "::before").translate === "-50% -50%",
    crumbSelf: s("crumb-self", "::after").rotate === "-45deg",
    crumbNested: s("crumb-nested", "::after").rotate === "45deg",
    tooltipSelf: s("tooltip-self").translate === "50%",
    tooltipNested: s("tooltip-nested").translate === "-50%",
    stepsSelf: centeredConnector("connector-self"),
    stepsNested: centeredConnector("connector-nested"),
    nestedStepsColumns: s("row-inner").gridTemplateColumns === "180px",
    nestedConnector: s("connector-inner").display !== "none" && s("connector-inner").borderTopWidth === "2px" && Number.parseFloat(s("connector-inner").width) > 0,
    timelineInnerStart: s("timeline-inner-start").gridArea === "1 / 1 / 2 / 4",
    timelineInnerEnd: s("timeline-inner-end").gridArea === "3 / 1 / 4 / 4",
    timelineInnerRule: s("timeline-inner-rule").height === "1px",
    chatInner: s("chat-inner").borderEndEndRadius === s("chat-reference").borderEndEndRadius,
    swapInnerOn: s("swap-inner-on").opacity === "0",
    swapInnerOff: s("swap-inner-off").opacity === "1",
    cardInnerHeight: Number.parseFloat(s("card-inner-image").height) === Number.parseFloat(s("card-inner-image").width) / 2,
    cardDirectMedia: ["card-direct-image", "card-picture-image", "card-direct-video", "card-direct-svg"].every((id) => s(id).width === "160px" && s(id).height === "80px" && s(id).objectFit === "cover"),
    cardDirectPicture: s("card-direct-picture").display === "block" && s("card-direct-picture").width === "160px",
    cardSidePicture: s("card-side-picture-image").height === s("card-side-media").height,
    cardOverlayIcon: s("card-overlay-icon").width === "16px" && s("card-overlay-icon").height === "16px",
    cardOverlayImage: s("card-overlay-image").width === "24px" && s("card-overlay-image").height === "12px",
    cardOverlayNestedImage: Number.parseFloat(s("card-overlay-nested-image").height) === Number.parseFloat(s("card-overlay-nested-image").width) / 2,
    cardResponsivePicture: s("card-responsive-image").height === (matchMedia("(min-width:1024px)").matches ? s("card-responsive-media").height : "80px"),
    filterOuterOption: s("filter-outer-option").opacity === "1" && Number.parseFloat(s("filter-outer-option").width) > 0,
    filterOuterReset: s("filter-outer-reset").visibility === "hidden",
    filterInnerReset: s("filter-inner-reset").visibility === "visible",
    filterInnerOption: s("filter-inner-option").opacity === "1",
    filterOwnSelection: s("filter-outer-alternative").opacity === "0" && Number.parseFloat(s("filter-outer-alternative").width) === 0,
    filterEmptyReset: s("filter-empty-reset").visibility === "hidden",
    filterWrappedOption: s("filter-wrapped-option").opacity === "1",
    filterWrappedReset: s("filter-wrapped-reset").visibility === "hidden",
    filterMultipleMode: s("filter-multiple-option").opacity === "1" && Number.parseFloat(s("filter-multiple-option").width) > 0,
    filterSingleMode: s("filter-single-option").opacity === "0" && Number.parseFloat(s("filter-single-option").width) === 0,
    menuChecked: s("menu-checked").opacity === "1",
    menuUnchecked: s("menu-unchecked").opacity === "0",
    menuUnowned: s("menu-unowned").opacity === "0",
    tableOuterHead: s("table-outer-head").position === "sticky",
    tableOuterLabel: s("table-outer-label").position === "sticky",
    tableInnerHead: s("table-inner-head").position === "static",
    tableInnerLabel: s("table-inner-label").position === "static",
    tableInnerFoot: s("table-inner-foot").position === "static",
    tableInnerCell: s("table-inner-cell").borderBlockEndWidth === "0px",
  };
  document.getElementById("results")!.textContent = JSON.stringify({ passed: Object.values(checks).every(Boolean), checks }, null, 2);
}

const generator = await createGenerator<Theme>({ presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()] });
const { css } = await generator.generate(markup);
const server = Bun.serve({
  hostname: "127.0.0.1",
  port: 0,
  fetch() {
    return new Response(
      `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}body{padding:40px}section{display:flex;gap:32px;margin:64px 0}select{width:180px!important}.step-row{width:180px}.timeline,.step-group,.chat{margin:32px 0}[data-contract-fixture] *{transition:none!important}</style>${markup}<script>${checkModifierContracts.toString()};${checkHoverModifierContracts.toString()};window.checkModifierContracts=checkModifierContracts;window.checkHoverModifierContracts=checkHoverModifierContracts;window.addEventListener("load", ${checkBrowser.toString()});</script></html>`,
      { headers: { "content-type": "text/html" } },
    );
  },
});
console.log(server.url.href);
