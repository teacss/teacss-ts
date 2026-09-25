// Shared by the manual browser boundary page; all assertions inspect real DOM styles.
const directionCases = [
  ["static", ""],
  ["responsive", "@sm"],
  ["focus", "@focus-within"],
  ["group", "@group-focus-within@group-focus-within"],
  ["peer", "@peer-checked"],
  ["container", "@container-sm"],
];

const directions = directionCases
  .flatMap(([name, condition]) =>
    ["ltr", "rtl"].map((dir) => {
      const key = `${name}-${dir}`;
      return `<div data-contract-direction="${name}" dir="${dir}" data-css-group class="container-type:inline-size" style="width:420px">
    <div data-css-group><input data-contract-peer type="checkbox" data-css-peer aria-label="Direction trigger">
      <ol class="step-group step-group--vertical${condition}"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div id="${key}-row" class="step-row"><input aria-label="Step focus"><span id="${key}-connector" class="step-connector"></span><span class="step-marker">2</span></div></li></ol>
      <ol class="timeline timeline--vertical${condition}"><li class="timeline-item"><hr id="${key}-first-rule"><span id="${key}-start" class="timeline-start">Start</span><input class="timeline-middle" aria-label="Timeline focus"><span id="${key}-end" class="timeline-end">End</span><hr id="${key}-last-rule"></li></ol>
      <div class="toolbar toolbar--vertical${condition}"><button>Toolbar focus</button><span id="${key}-separator" class="toolbar-separator"></span></div>
    </div></div>`;
    }),
  )
  .join("");

const affixes = ["inline-start", "inline-end", "block-start", "block-end"]
  .flatMap((edge) =>
    ["ltr", "rtl"].map(
      (dir) => `
  <div data-contract-affix="${edge}" dir="${dir}" class="input-shell input-shell--grid@focus-within">
    <span class="input-affix input-affix--${edge}@sm">Affix</span><input aria-label="Affix focus">
  </div>`,
    ),
  )
  .join("");

const fieldCases = [
  ["direct-input", '<input aria-invalid="true">', true],
  ["direct-textarea", '<textarea aria-invalid="true"></textarea>', true],
  ["direct-select", '<select aria-invalid="true"><option>Value</option></select>', true],
  ["shell", '<div class="input-shell"><input aria-invalid="true"></div>', true],
  ["floating", '<div class="floating-label"><input aria-invalid="true"></div>', true],
  ["row", '<div class="field-row"><input type="checkbox" aria-invalid="true"></div>', true],
  ["custom", '<div role="combobox" aria-invalid="true"></div>', true],
  ["wrapper", '<div aria-invalid="true"><span>Invalid wrapper</span></div>', true],
  ["false", '<input aria-invalid="false">', false],
  ["nested", '<div class="field"><input aria-invalid="true"></div><input aria-invalid="false">', false],
  ["nested-explicit", '<div class="field" aria-invalid="true"><input aria-invalid="true"></div>', false],
  ["group", '<div class="field-group" aria-invalid="true"><input aria-invalid="true"></div>', false],
  ["deep-wrapper", '<div><input aria-invalid="true"></div>', false],
  ["affix-child", '<div class="input-shell"><span class="input-affix"><input aria-invalid="true"></span></div>', false],
  ["source-after", "", false],
] as const;

export const modifierContractsMarkup = `<section data-contract-fixture style="display:block">
  <h2>Conditional modifier and Field contracts</h2>
  ${directions}${affixes}
  ${["@hover", "@focus-within@hover"]
    .map(
      (suffix) => `<div data-contract-hover="${suffix}">
    <ol tabindex="0" style="width:400px;height:180px" class="step-group step-group--vertical${suffix}"><li class="step"><div class="step-row"><span class="step-marker">1</span></div></li><li class="step"><div class="step-row"><span class="step-connector"></span><span class="step-marker">2</span></div></li></ol>
    <ol tabindex="0" style="width:400px;height:180px" class="timeline timeline--vertical${suffix}"><li class="timeline-item"><hr><span class="timeline-start">Hover start</span><span class="timeline-end">Hover end</span><hr></li></ol>
    <div tabindex="0" style="width:400px;height:180px" class="toolbar toolbar--vertical${suffix}"><span class="toolbar-separator"></span></div>
  </div>`,
    )
    .join("")}
  <div class="input-shell input-shell--grid"><span id="affix-story" class="input-affix input-affix--block-start@!sm input-affix--inline-start@sm">Story affix</span><input aria-label="Story input"></div>
  <div class="input-shell input-shell--grid"><span class="input-affix input-affix--block-start"><span class="input-shell input-shell--grid"><span id="affix-nested" class="input-affix">Independent affix</span><input aria-label="Nested input"></span></span><input aria-label="Outer input"></div>
  <div class="input-shell"><span id="affix-inline-reference" class="input-affix">Reference</span><input aria-label="Inline reference"></div>
  <div class="input-shell"><span id="affix-inline-modified" class="input-affix input-affix--block-start">Unused grid parameter</span><input aria-label="Inline modified"></div>
  <ol class="step-group step-group--vertical"><li class="step"><div class="step-row"></div></li><li class="step"><div id="step-utility-row" class="step-row grid-columns:[70px_110px] justify-items:end"><span id="step-utility-connector" class="step-connector h:3 w:8 m-s:2 border-t-width:1 border-s-width:0"></span></div></li></ol>
  <ol class="timeline timeline--vertical"><li class="timeline-item"><span id="timeline-utility-start" class="timeline-start grid-area:[2/2/3/3] place-self:start">Override</span></li></ol>
  <div class="toolbar toolbar--vertical"><span id="toolbar-utility-separator" class="toolbar-separator border-s-width:2 border-u-width:0 m-y:2"></span></div>
  <label id="swap-conditional" class="swap swap--active@focus-within swap--rotate@sm swap--scale@sm"><input id="swap-conditional-input" type="checkbox" aria-label="Conditional swap"><span class="swap-on">On</span><span class="swap-off">Off</span><span class="swap-indeterminate">Mixed</span></label>
  <div data-css-group><div data-css-group><label id="swap-group-mixed" class="swap swap--active@group-focus-within@group-focus-within swap--rotate swap--scale"><input type="checkbox" aria-label="Group swap"><span class="swap-on">On</span><span class="swap-off">Off</span><span class="swap-indeterminate">Mixed</span></label></div></div>
  <input id="swap-peer-trigger" type="checkbox" data-css-peer><label id="swap-peer-mixed" class="swap swap--active@peer-checked swap--rotate"><input type="checkbox" aria-label="Peer swap"><span class="swap-on">On</span><span class="swap-off">Off</span><span class="swap-indeterminate">Mixed</span></label>
  <div class="swap swap--active"><span class="swap-on"><span id="swap-parameter-inner" class="swap swap--rotate swap--scale"><span class="swap-on">Inner on</span><span class="swap-off">Inner off</span></span></span></div>
  <label id="swap-input-after" class="swap"><span class="swap-on">On</span><span class="swap-off">Off</span><span class="swap-indeterminate">Mixed</span><input checked type="checkbox" aria-label="Late swap input"></label>
  <div id="swap-input-nested" class="swap"><span><input checked type="checkbox" aria-label="Nested swap input"></span><span class="swap-on">On</span><span class="swap-off">Off</span></div>
  ${fieldCases.map(([name, source, visible]) => `<div class="field" data-contract-field="${name}" data-visible="${visible}">${source}<p class="field-error">${name} error</p>${name === "source-after" ? '<input aria-invalid="true">' : ""}</div>`).join("")}
  <div class="field"><input aria-invalid="true"><p id="field-utility-error" class="field-error vis:hidden">Explicit hidden</p></div>
  <div><input aria-invalid="true"><p id="field-unowned-error" class="field-error">No owner</p></div>
  <form id="field-native-form" class="field"><input required aria-label="Native required"><p id="field-native-error" class="field-error">Native invalid</p></form>
  <ol class="step-group step-group--vertical"><li class="step"><div id="modifier-hidden-row" class="step-row" hidden>Hidden row</div></li></ol>
  <label id="modifier-hidden-swap" hidden class="swap swap--active swap--rotate"><span class="swap-on">Hidden swap</span></label>
</section>`;

// Call after real pointer/focus events; the caller verifies both active and inactive phases.
export function checkHoverModifierContracts() {
  const checks: Record<string, boolean> = {};
  for (const wrapper of document.querySelectorAll<HTMLElement>("[data-contract-hover]")) {
    for (const owner of wrapper.children) {
      const active = owner.matches(":hover") && (wrapper.dataset.contractHover === "@hover" || owner.matches(":focus-within"));
      const key = `${wrapper.dataset.contractHover}-${owner.classList[0]}-${active}`;
      if (owner.matches(".step-group")) {
        const row = getComputedStyle(owner.querySelector(".step-row")!);
        const connector = getComputedStyle(owner.querySelector(".step-connector")!);
        checks[key] = row.justifyItems === (active ? "start" : "center") && connector.borderTopWidth === (active ? "0px" : "2px") && connector.borderInlineStartWidth === (active ? "2px" : "0px");
      } else if (owner.matches(".timeline")) {
        checks[key] = getComputedStyle(owner.querySelector(".timeline-start")!).gridArea === (active ? "1 / 1 / 4 / 2" : "1 / 1 / 2 / 4");
      } else {
        const separator = getComputedStyle(owner.querySelector(".toolbar-separator")!);
        checks[key] = separator.borderInlineStartWidth === (active ? "0px" : "1px") && separator.borderBlockStartWidth === (active ? "1px" : "0px");
      }
    }
  }
  return checks;
}

export function checkModifierContracts() {
  const checks: Record<string, boolean> = {};
  const narrow = !matchMedia("(min-width:768px)").matches;
  const safe = matchMedia("(prefers-reduced-motion:no-preference)").matches;
  const style = (element: Element) => getComputedStyle(element);
  const byId = (id: string) => document.getElementById(id)!;
  const blur = () => (document.activeElement as HTMLElement | null)?.blur();

  const checkDirection = (owner: Element, active: boolean, key: string) => {
    const row = style(owner.querySelector(".step-row:has(input)")!);
    const connector = style(owner.querySelector(".step-connector")!);
    const separator = style(owner.querySelector(".toolbar-separator")!);
    const start = style(owner.querySelector(".timeline-start")!);
    const end = style(owner.querySelector(".timeline-end")!);
    const rules = owner.querySelectorAll(".timeline-item>hr");
    checks[`${key}-steps`] =
      row.gridTemplateColumns.split(" ").length === (active ? 2 : 1) &&
      row.justifyItems === (active ? "start" : "center") &&
      connector.borderTopWidth === (active ? "0px" : "2px") &&
      connector.borderInlineStartWidth === (active ? "2px" : "0px") &&
      (active ? connector.marginInlineStart === "0px" && Number.parseFloat(connector.height) > 0 && connector.width === "2px" : Number.parseFloat(connector.width) > 0 && connector.height === "2px" && Number.parseFloat(connector.marginInlineStart) < 0);
    checks[`${key}-timeline`] =
      start.gridArea === (active ? "1 / 1 / 4 / 2" : "1 / 1 / 2 / 4") &&
      end.gridArea === (active ? "1 / 3 / 4 / 4" : "3 / 1 / 4 / 4") &&
      style(rules[0]!).gridRowStart === (active ? "1" : "2") &&
      style(rules[1]!).gridRowStart === (active ? "3" : "2") &&
      (active ? style(rules[0]!).width === "1px" : style(rules[0]!).height === "1px");
    checks[`${key}-toolbar`] = separator.borderInlineStartWidth === (active ? "0px" : "1px") && separator.borderBlockStartWidth === (active ? "1px" : "0px") && separator.marginTop === (active ? "0px" : "6px") && separator.marginLeft === (active ? "6px" : "0px");
  };
  for (const owner of document.querySelectorAll<HTMLElement>("[data-contract-direction]")) {
    blur();
    const kind = owner.dataset.contractDirection;
    const key = `${kind}-${owner.dir}`;
    const peer = owner.querySelector<HTMLInputElement>("[data-contract-peer]")!;
    peer.checked = false;
    checkDirection(owner, kind === "static" || kind === "container" || (kind === "responsive" && !narrow), `${key}-initial`);
    if (kind === "focus") {
      for (const root of owner.querySelectorAll(".step-group,.timeline,.toolbar")) {
        (root.querySelector("input,button") as HTMLElement).focus();
        const s = style(root.querySelector(root.matches(".step-group") ? ".step-row:has(input)" : root.matches(".timeline") ? ".timeline-start" : ".toolbar-separator")!);
        checks[`${key}-${root.classList[0]}-focused`] = root.matches(".step-group") ? s.justifyItems === "start" : root.matches(".timeline") ? s.gridArea === "1 / 1 / 4 / 2" : s.borderBlockStartWidth === "1px";
      }
      blur();
      checkDirection(owner, false, `${key}-exit`);
    } else if (kind === "group" || kind === "peer") {
      if (kind === "group") peer.focus();
      else peer.checked = true;
      checkDirection(owner, true, `${key}-active`);
      blur();
      peer.checked = false;
      checkDirection(owner, false, `${key}-exit`);
    } else if (kind === "container") {
      owner.style.width = "300px";
      checkDirection(owner, false, `${key}-narrow`);
      owner.style.width = "420px";
      checkDirection(owner, true, `${key}-restored`);
    }
  }

  const area = (s: CSSStyleDeclaration) => [s.gridRowStart, s.gridColumnStart, s.gridRowEnd, s.gridColumnEnd].join(" / ");
  const edgeAreas: Record<string, string> = { "inline-start": "2 / 1 / auto / auto", "inline-end": "2 / 3 / auto / auto", "block-start": "1 / 1 / auto / -1", "block-end": "3 / 1 / auto / -1" };
  for (const shell of document.querySelectorAll<HTMLElement>("[data-contract-affix]")) {
    blur();
    const edge = shell.dataset.contractAffix!;
    const affix = shell.querySelector(".input-affix")!;
    checks[`affix-${edge}-${shell.dir}-inactive`] = style(shell).display === "inline-flex" && style(affix).gridArea === "auto";
    shell.querySelector<HTMLInputElement>("input")!.focus();
    const s = style(affix);
    checks[`affix-${edge}-${shell.dir}-active`] =
      style(shell).display === "grid" &&
      area(s) === (narrow ? "auto / auto / auto / auto" : edgeAreas[edge]) &&
      s.borderInlineStartWidth === (!narrow && edge === "inline-end" ? "1px" : "0px") &&
      s.borderInlineEndWidth === (!narrow && edge === "inline-start" ? "1px" : "0px") &&
      s.borderBlockStartWidth === (!narrow && edge === "block-end" ? "1px" : "0px") &&
      s.borderBlockEndWidth === (!narrow && edge === "block-start" ? "1px" : "0px");
  }
  blur();
  checks.affixStorySwitch = area(style(byId("affix-story"))) === (narrow ? edgeAreas["block-start"] : edgeAreas["inline-start"]);
  checks.affixNestedReset = style(byId("affix-nested")).gridArea === "auto" && style(byId("affix-nested")).borderBlockEndWidth === "0px";
  checks.affixNonGrid = ["marginInlineStart", "marginInlineEnd", "borderInlineEndWidth", "gridArea"].every(
    (property) => style(byId("affix-inline-reference")).getPropertyValue(property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)) === style(byId("affix-inline-modified")).getPropertyValue(property.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)),
  );
  checks.stepUtilityOverride =
    style(byId("step-utility-row")).gridTemplateColumns === "70px 110px" &&
    style(byId("step-utility-row")).justifyItems === "end" &&
    style(byId("step-utility-connector")).height === "12px" &&
    style(byId("step-utility-connector")).width === "32px" &&
    style(byId("step-utility-connector")).marginInlineStart === "8px" &&
    style(byId("step-utility-connector")).borderTopWidth === "1px";
  checks.timelineUtilityOverride = style(byId("timeline-utility-start")).gridArea === "2 / 2 / 3 / 3" && style(byId("timeline-utility-start")).placeSelf === "start";
  checks.toolbarUtilityOverride = style(byId("toolbar-utility-separator")).borderInlineStartWidth === "2px" && style(byId("toolbar-utility-separator")).borderBlockStartWidth === "0px" && style(byId("toolbar-utility-separator")).marginTop === "8px";

  const swap = byId("swap-conditional");
  const input = byId("swap-conditional-input") as HTMLInputElement;
  for (const active of [false, true])
    for (const checked of [false, true])
      for (const mixed of [false, true]) {
        input.checked = checked;
        input.indeterminate = mixed;
        if (active) input.focus();
        else blur();
        const on = style(swap.querySelector(".swap-on")!);
        const off = style(swap.querySelector(".swap-off")!);
        const indeterminate = style(swap.querySelector(".swap-indeterminate")!);
        const showOn = !mixed && (active || checked);
        checks[`swap-state-${active}-${checked}-${mixed}`] = on.opacity === (showOn ? "1" : "0") && off.opacity === (!mixed && !showOn ? "1" : "0") && indeterminate.opacity === (mixed ? "1" : "0") && on.userSelect === (showOn ? "auto" : "none");
        checks[`swap-pose-${active}-${checked}-${mixed}`] =
          on.rotate === (safe && !narrow ? (active || checked || mixed ? "0deg" : "45deg") : "none") &&
          off.rotate === (safe && !narrow && (active || checked || mixed) ? "-45deg" : "none") &&
          on.scale === (safe && !narrow ? (active || checked || mixed ? "1" : "0.25") : "none") &&
          off.scale === (safe && !narrow && (active || checked || mixed) ? "0.25" : "none");
      }
  input.checked = false;
  input.indeterminate = false;
  blur();
  for (const id of ["swap-group-mixed", "swap-peer-mixed"]) {
    const root = byId(id);
    const native = root.querySelector<HTMLInputElement>("input")!;
    native.indeterminate = true;
    if (id === "swap-group-mixed") native.focus();
    else (byId("swap-peer-trigger") as HTMLInputElement).checked = true;
    checks[`${id}-priority`] = style(root.querySelector(".swap-on")!).opacity === "0" && style(root.querySelector(".swap-on")!).userSelect === "none" && style(root.querySelector(".swap-off")!).opacity === "0" && style(root.querySelector(".swap-indeterminate")!).opacity === "1";
    blur();
  }
  const inner = byId("swap-parameter-inner");
  checks.swapParameterReset = style(inner.querySelector(".swap-on")!).rotate === (safe ? "45deg" : "none") && style(inner.querySelector(".swap-off")!).rotate === "none" && style(inner.querySelector(".swap-on")!).scale === (safe ? "0.25" : "none");
  for (const id of ["swap-input-after", "swap-input-nested"]) checks[id] = style(byId(id).querySelector(".swap-on")!).opacity === "0" && style(byId(id).querySelector(".swap-off")!).opacity === "1";

  for (const field of document.querySelectorAll<HTMLElement>("[data-contract-field]")) {
    const error = field.querySelector<HTMLElement>(":scope>.field-error")!;
    checks[`field-${field.dataset.contractField}`] = style(error).visibility === (field.dataset.visible === "true" ? "visible" : "hidden") && error.getBoundingClientRect().height > 0;
  }
  checks.fieldUtilityOverride = style(byId("field-utility-error")).visibility === "hidden";
  checks.fieldRequiresOwner = style(byId("field-unowned-error")).visibility === "hidden";
  const form = byId("field-native-form") as HTMLFormElement;
  form.addEventListener("submit", (event) => event.preventDefault(), { once: true });
  form.requestSubmit();
  checks.fieldNativeInvalid = style(byId("field-native-error")).visibility === "visible";
  checks.modifierHidden = byId("modifier-hidden-row").getClientRects().length === 0 && byId("modifier-hidden-swap").getClientRects().length === 0;
  return checks;
}
