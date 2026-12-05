import { describe, expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { generate, parse, walk } from "css-tree";
import { presetOfficial } from "../src/index";

const generatorPromise = createGenerator<Theme>({
  presets: [presetStandard() as unknown as Preset<Theme>, presetOfficial()],
});

// Inspect emitted CSS declarations, including their selector and at-rule scope.
// Browser tests are still needed to prove computed styles and nested DOM behavior.
async function declarations(input: string, property: string) {
  const generator = await generatorPromise;
  const result = await generator.generate(input, { preflights: false });
  const entries: string[] = [];

  walk(parse(result.getLayer("shortcuts") ?? ""), {
    visit: "Rule",
    enter(rule) {
      const selector = generate(rule.prelude);
      const scope = this.atrule?.name === "starting-style" ? "@starting-style " : (this.atrule?.name === "media" || this.atrule?.name === "supports") && this.atrule.prelude ? `@${this.atrule.name} ${generate(this.atrule.prelude)} ` : "";
      rule.block.children.forEach((declaration) => {
        if (declaration.type === "Declaration" && declaration.property === property) {
          entries.push(`${scope}${selector}{${property}:${generate(declaration.value)}}`);
        }
      });
    },
  });

  return entries;
}

describe("component selector behavior", () => {
  it("responds to checkbox changes with an undelayed opacity transition", async () => {
    expect((await declarations("checkbox", "transition")).includes(".checkbox::after{transition:opacity 100ms ease-out}")).toEqual(true);
  });

  it("lets field row labels wrap beside fixed controls", async () => {
    expect(await declarations("field-row", "overflow-wrap")).toEqual([".field-row{overflow-wrap:anywhere}"]);
  });

  it("pins an individual table cell at its configurable logical offset", async () => {
    expect(await declarations("table-cell--pinned", "inset-inline-start")).toEqual([".table-cell--pinned{inset-inline-start:var(--teacss-official-table-pin-offset,0px)}"]);
    expect(await declarations("table-cell--pinned", "position")).toEqual([".table-cell--pinned{position:sticky}"]);
    expect(await declarations("table-cell--pinned", "z-index")).toEqual([".table-cell--pinned{z-index:3}"]);
  });

  it("wraps only the toolbar's direct groups, and breaks button labels in the bar and its groups at zero added specificity (teacss-rs #949)", async () => {
    const toolbar = "toolbar--wrap";
    const group = ".toolbar--wrap>.toolbar-group";
    expect(await declarations(toolbar, "flex-wrap")).toEqual([".toolbar--wrap{flex-wrap:wrap}", `${group}{flex-wrap:wrap}`]);
    expect(await declarations(toolbar, "flex-shrink")).toEqual([`${group}{flex-shrink:1}`]);
    expect(await declarations(toolbar, "min-inline-size")).toEqual([`${group}{min-inline-size:0}`]);
    expect(await declarations(toolbar, "white-space")).toEqual([]);
    expect(await declarations(toolbar, "max-inline-size")).toEqual([]);
    expect(await declarations(toolbar, "overflow-wrap")).toEqual([":where(.toolbar--wrap)>.btn,:where(.toolbar--wrap>.toolbar-group)>.btn{overflow-wrap:anywhere}"]);
  });

  it("gives the button a solid keyboard outline at zero specificity while preserving the native ring utility", async () => {
    expect((await declarations("btn", "outline-style")).at(-1)).toBe(":where(.btn:focus-visible){outline-style:solid}");
    expect(await declarations("btn", "outline-color")).toContain(":where(.btn:focus-visible){outline-color:var(--color-focused-900)}");
    expect(await declarations("ring", "outline-style")).toEqual([".ring{outline-style:auto}"]);
  });

  it("colors a direct or once-grouped alert title, not a nested alert's", async () => {
    const selectors = (await declarations("alert--failure", "color")).flatMap((rule) => (rule.endsWith("{color:var(--color-failure-900)}") ? (rule.split("{")[0] ?? "").split(",") : []));
    expect(selectors).toContain(":where(.alert--failure)>.alert-title");
    expect(selectors).toContain(":where(.alert--failure)>*>.alert-title");
    expect(selectors.some((selector) => selector.includes(":where(.alert--failure) .alert-title"))).toBe(false);
  });

  it("indents treegrid rows through aria-level 16", async () => {
    const levels = await declarations("treegrid-label", "--teacss-official-tree-level");
    expect(levels).toHaveLength(15);
    expect(levels.at(-1)).toBe('tr[aria-level="16"] .treegrid-label{--teacss-official-tree-level:15}');
  });

  it("gives fields, selects and links a solid ring at zero specificity", async () => {
    expect(await declarations("ring-solid", "outline-color")).toEqual([".ring-solid{outline-color:var(--color-focused-900)}"]);
    for (const name of ["input", "textarea", "select", "breadcrumb-link", "pagination-link"]) {
      expect(await declarations(name, "outline-style")).toContain(`:where(.${name}:focus-visible){outline-style:solid}`);
      expect(await declarations(name, "outline-color")).toContain(`:where(.${name}:focus-visible){outline-color:var(--color-focused-900)}`);
    }
  });

  it("moves the input-shell ring from the inner control to the shell", async () => {
    const styles = await declarations("input-shell", "outline-style");
    expect(styles.some((rule) => rule.includes(":where(.input-shell:has(>:is(input,textarea):focus-visible))") && rule.endsWith("{outline-style:solid}"))).toBe(true);
    expect(styles).toContain(":where(.input-shell)>:is(input,textarea){outline-style:none}");
  });

  it("gives native ranges an explicit keyboard perimeter", async () => {
    expect((await declarations("range", "outline-style")).includes(".range:focus-visible{outline-style:solid}")).toEqual(true);
    expect((await declarations("range", "outline-width")).includes(".range:focus-visible{outline-width:2px}")).toEqual(true);
    expect((await declarations("range", "outline-offset")).includes(".range:focus-visible{outline-offset:2px}")).toEqual(true);
    expect((await declarations("range", "opacity")).includes(".range:focus-visible{opacity:100%}")).toEqual(true);
  });

  it("does not suppress text selection across the entire swap", async () => {
    expect(await declarations("swap", "user-select")).toEqual([]);
    expect((await declarations("swap-on", "user-select")).includes(".swap-on{user-select:none}")).toEqual(true);
    expect((await declarations("swap-on", "user-select")).includes(".swap>input:checked~.swap-on{user-select:auto}")).toEqual(true);
    expect((await declarations("swap-indeterminate", "user-select")).includes(".swap>input:indeterminate~.swap-indeterminate{user-select:auto}")).toEqual(true);
    expect((await declarations("swap--active", "user-select")).includes(":where(.swap--active)>.swap-on:where(:not(.swap>input:indeterminate~.swap-on)){user-select:auto}")).toEqual(true);
  });

  it("reveals a keyboard-focused filter option without an entrance transition", async () => {
    expect((await declarations("filter", "transition")).includes(":where(.filter)>*:focus-visible{transition:none}")).toEqual(true);
  });

  it("keeps swap feedback at 150ms ease-out, and the rotate and scale variants change values only (teacss-rs#868)", async () => {
    expect(await declarations("swap", "transition-duration")).toEqual([":where(.swap)>*{transition-duration:150ms}"]);
    expect(await declarations("swap", "transition-timing-function")).toEqual([":where(.swap)>*{transition-timing-function:ease-out}"]);
    expect(await declarations("swap--rotate", "transition-duration")).toEqual([]);
    expect(await declarations("swap--scale", "transition-duration")).toEqual([]);
  });

  it("keeps filter pointer feedback brief and non-spatial", async () => {
    expect((await declarations("filter", "transition")).includes(":where(.filter)>*{transition:opacity 150ms ease-out,visibility 150ms ease-out}")).toEqual(true);
  });

  it("separates wrapped filter rows using the existing spacing step", async () => {
    expect(await declarations("filter", "row-gap")).toEqual([".filter{row-gap:calc(var(--spacing)*2)}"]);
  });

  it("lets list content wrap onto a readable row before words escape", async () => {
    expect(await declarations("list-content", "flex")).toEqual([".list-content{flex:1 1 12ch}"]);
    expect(await declarations("list-content", "overflow-wrap")).toEqual([".list-content{overflow-wrap:anywhere}"]);
  });

  it("does not suppress text selection on navigation and action compositions", async () => {
    expect(await declarations("dropzone-content", "user-select")).toEqual([]);
    expect(await declarations("listbox-option", "user-select")).toEqual([]);
    expect(await declarations("tab", "user-select")).toEqual([]);
    expect(await declarations("fab", "user-select")).toEqual([]);
    expect(await declarations("step-marker", "user-select")).toEqual([]);
    expect(await declarations("file-input", "user-select")).toEqual([]);
    expect(await declarations("rating", "user-select")).toEqual([]);
    expect(await declarations("toggle", "user-select")).toEqual([]);
    expect(await declarations("pagination-ellipsis", "user-select")).toEqual([]);
  });

  it("sizes the pagination ellipsis from the control size, so compact density reaches it (teacss-rs #949)", async () => {
    for (const property of ["height", "min-width"]) {
      const rules = await declarations("pagination-ellipsis", property);
      expect(rules.length).toBe(2);
      for (const rule of rules) expect(rule).toContain("var(--teacss-official-control-size,");
    }
  });

  it("lets native vertical separators stretch past the hr reset height", async () => {
    expect(await declarations("divider--block", "height")).toEqual([".divider--block{height:auto}"]);
  });

  it("lets dock labels reflow and the bar grow above its safe-area minimum", async () => {
    expect(await declarations("dock", "height")).toEqual([]);
    expect(await declarations("dock", "min-height")).toEqual([".dock{min-height:calc(4rem + env(safe-area-inset-bottom))}"]);
    expect(await declarations("dock-item", "height")).toEqual([":where(.dock-item)>svg{height:calc(var(--spacing)*5)}"]);
    expect(await declarations("dock-item", "min-inline-size")).toEqual([".dock-item{min-inline-size:0}"]);
    expect(await declarations("dock-label", "overflow-wrap")).toEqual([".dock-label{overflow-wrap:anywhere}"]);
    expect(await declarations("dock-item", "justify-content")).toEqual([".dock-item{justify-content:center}"]);
    expect(await declarations("dock", "gap")).toEqual([".dock{gap:calc(var(--spacing)*1)}"]);
  });

  it("lets a long navbar brand grow above its minimum height (teacss-rs #944)", async () => {
    expect(await declarations("navbar-brand", "height")).toEqual([]);
    expect(await declarations("navbar-brand", "min-height")).toEqual([".navbar-brand{min-height:calc(var(--spacing)*9)}", "@media (min-width:768px) .navbar-brand{min-height:calc(var(--spacing)*8)}"]);
  });

  it("bounds hero layering to one shrinkable column and wraps long content", async () => {
    expect(await declarations("hero", "grid-template-columns")).toEqual([".hero{grid-template-columns:minmax(0,1fr)}"]);
    expect(await declarations("hero-content", "min-inline-size")).toEqual([".hero-content{min-inline-size:0}"]);
    expect(await declarations("hero-content", "overflow-wrap")).toEqual([".hero-content{overflow-wrap:anywhere}"]);
  });

  it("keeps metric tracks wide enough for their non-wrapping contents", async () => {
    expect(await declarations("stat-group", "grid-auto-columns")).toEqual([".stat-group{grid-auto-columns:minmax(max-content,1fr)}"]);
  });

  it("bounds modal columns and pairs narrow padding with its sticky footer", async () => {
    expect(await declarations("modal", "grid-template-columns")).toEqual([".modal{grid-template-columns:minmax(0,1fr)}"]);
    expect(await declarations("modal", "overflow-wrap")).toEqual([".modal{overflow-wrap:anywhere}"]);
    expect((await declarations("modal", "padding"))[0]).toEqual(".modal{padding:calc(var(--spacing)*4)}");
    expect((await declarations("modal-footer", "inset-block-end"))[0]).toEqual(".modal-footer{inset-block-end:calc(var(--spacing)*-4)}");
  });

  it("falls back to the full anchor grid only after the requested side and flip fail", async () => {
    expect(await declarations("popover-content--block-end", "position-try")).toEqual([".popover-content--block-end{position-try:flip-block,span-all}"]);
    expect(await declarations("popover-content--block-start-inline-end", "position-try")).toEqual([".popover-content--block-start-inline-end{position-try:flip-block,span-all}"]);
    expect(await declarations("popover-content--inline-start", "position-try")).toEqual([".popover-content--inline-start{position-try:flip-inline,span-all}"]);
    expect(await declarations("popover-content--inline-end-block-start", "position-try")).toEqual([".popover-content--inline-end-block-start{position-try:flip-inline,span-all}"]);
  });

  it("wraps unbroken step content inside its available column", async () => {
    expect(await declarations("step-content", "overflow-wrap")).toEqual([".step-content{overflow-wrap:anywhere}"]);
  });

  it("keeps manual textarea resizing unless content sizing is supported", async () => {
    expect(await declarations("textarea", "resize")).toEqual([":where(.textarea){resize:vertical}"]);
    expect(await declarations("textarea--autosize", "resize")).toEqual(["@supports (field-sizing:content) .textarea--autosize{resize:none}"]);
  });

  it("contains carousel scrolling on the active vertical axis", async () => {
    expect(await declarations("carousel", "overscroll-behavior-x")).toEqual([".carousel{overscroll-behavior-x:contain}"]);
    expect(await declarations("carousel--vertical", "overscroll-behavior-y")).toEqual([".carousel.carousel--vertical{overscroll-behavior-y:contain}"]);
    expect(await declarations("carousel--vertical", "min-height")).toEqual([".carousel.carousel--vertical{min-height:0}"]);
  });

  it("reads wrapped toggle state only from a direct input", async () => {
    const translations = (await declarations("toggle", "translate")).join("\n");
    expect(translations.includes(":has(>input:checked)")).toEqual(true);
    expect(translations.includes(":has(:checked)")).toEqual(false);
    expect(translations.includes(":dir(rtl)")).toEqual(true);
  });

  it("shows wrapped toggle keyboard focus on the visible track", async () => {
    expect(await declarations("toggle", "outline-style")).toEqual([".toggle:has(>:is(input,textarea,select):focus-visible),:where(.toggle:focus-visible){outline-style:solid}"]);
    expect(await declarations("toggle", "outline-offset")).toEqual([".toggle:has(>:is(input,textarea,select):focus-visible),:where(.toggle:focus-visible){outline-offset:2px}"]);
  });

  it("pins only a table's own sections and row headers", async () => {
    expect(await declarations("table--pin-rows", "top")).toEqual([":where(.table--pin-rows)>thead{top:0}"]);
    expect(await declarations("table--pin-rows", "bottom")).toEqual([":where(.table--pin-rows)>tfoot{bottom:0}"]);
    expect(await declarations("table--pin-cols", "z-index")).toEqual([":where(.table--pin-cols)>:is(thead,tfoot)>tr>:first-child,:where(.table--pin-cols)>tbody>tr>th{z-index:3}"]);
    expect(await declarations("table-row", "border-block-end-width")).toEqual([":where(.table-row)>:is(th,td){border-block-end-width:1px}"]);
  });

  it("reads selection and keyboard focus only from a filter's own options", async () => {
    expect(await declarations("filter", "opacity")).toEqual([".filter:not([data-filter-mode=multiple]):not(:has(>:focus-visible)):has(>:is(:checked,[aria-pressed=true]):not(.filter-reset,[type=checkbox]))>:is(input,button):not(:checked,[aria-pressed=true],.filter-reset,[type=reset]){opacity:0%}"]);
    expect(await declarations("filter-reset", "visibility")).toEqual([".filter:not(:has(>:is(:checked,[aria-pressed=true]):not(.filter-reset)))>.filter-reset:not(:focus-visible){visibility:hidden}"]);
  });

  it("hides a menu indicator until the consumer's checked trigger reveals it", async () => {
    expect(await declarations("menu-indicator", "opacity")).toEqual([".menu-indicator{opacity:0%}"]);
  });

  it("preserves the frame layout and sticky side offset after renaming", async () => {
    expect(await declarations("frame", "display")).toEqual([".frame{display:flex}"]);
    expect(await declarations("frame", "width")).toEqual([".frame{width:100%}"]);
    expect(await declarations("frame frame-main", "min-inline-size")).toEqual([".frame,.frame-main{min-inline-size:0}"]);
    expect(await declarations("frame-side", "flex-shrink")).toEqual([".frame-side{flex-shrink:0}"]);
    expect(await declarations("frame-side", "position")).toEqual([".frame-side{position:sticky}", "@media print .frame-side{position:static}"]);
    expect(await declarations("frame-side", "top")).toEqual([".frame-side{top:var(--frame-offset,0px)}"]);
    expect(await declarations("frame-side", "height")).toEqual([".frame-side{height:calc(100dvh - var(--frame-offset,0px))}", "@media print .frame-side{height:auto}"]);
    expect(await declarations("frame-side", "overflow-y")).toEqual([".frame-side{overflow-y:auto}"]);
    expect(await declarations("frame-side", "overscroll-behavior")).toEqual([".frame-side{overscroll-behavior:contain}"]);
    expect(await declarations("frame-main", "flex")).toEqual([".frame-main{flex:1 1 0%}"]);
  });

  it("gives code mockups an independently scrollable shared-width body", async () => {
    expect(await declarations("mockup-code-body", "overflow-x")).toEqual([".mockup-code-body{overflow-x:auto}"]);
    expect(await declarations("mockup-code-body", "grid-template-columns")).toEqual([".mockup-code-body{grid-template-columns:minmax(max-content,1fr)}", ":where(.mockup-code-body)>pre{grid-template-columns:3ch 1fr}"]);
    expect(await declarations("mockup-code-body", "direction")).toEqual([".mockup-code-body{direction:ltr}"]);
    expect(await declarations("mockup-code-body", "line-height")).toEqual([".mockup-code-body{line-height:1.375rem}"]);
    expect(await declarations("mockup-code-body", "column-gap")).toEqual([":where(.mockup-code-body)>pre{column-gap:2ch}"]);
    expect(await declarations("mockup-code", "direction")).toEqual([".mockup-code{direction:ltr}", ".mockup-code:where(:has(>.mockup-code-body):dir(rtl)){direction:rtl}", ".mockup-code:where(:has(>.mockup-code-body):dir(ltr)){direction:inherit}"]);
  });

  it("wraps code mockup metadata instead of hiding long titles", async () => {
    expect(await declarations("mockup-code-header", "flex-wrap")).toEqual([".mockup-code-header{flex-wrap:wrap}"]);
    expect(await declarations("mockup-code-title", "overflow-wrap")).toEqual([".mockup-code-title{overflow-wrap:anywhere}"]);
    expect(await declarations("mockup-code-title", "text-overflow")).toEqual([]);
    expect(await declarations("mockup-code-language", "user-select")).toEqual([]);
    expect(await declarations("mockup-code-header", "min-height")).toEqual([".mockup-code-header{min-height:calc(var(--spacing)*10)}"]);
    expect(await declarations("mockup-code-header", "padding-top")).toEqual([".mockup-code-header{padding-top:calc(var(--spacing)*1.5)}"]);
    expect(await declarations("mockup-code-language", "overflow-wrap")).toEqual([".mockup-code-language{overflow-wrap:anywhere}"]);
  });

  it("gives the checkbox mark more inset without resizing its frame", async () => {
    expect(await declarations("checkbox", "padding")).toEqual([".checkbox{padding:calc(var(--spacing)*0.5)}"]);
    expect((await declarations("checkbox", "width")).filter((entry) => !entry.includes("::"))).toEqual([".checkbox{width:calc(var(--spacing)*4.5)}", "@media (min-width:768px) .checkbox{width:calc(var(--spacing)*4)}"]);
    expect((await declarations("checkbox", "height")).filter((entry) => !entry.includes("::"))).toEqual([".checkbox{height:calc(var(--spacing)*4.5)}", "@media (min-width:768px) .checkbox{height:calc(var(--spacing)*4)}"]);
  });

  it("centers the radio dot at paint time without changing its responsive inset", async () => {
    expect(await declarations("radio", "position")).toEqual([".radio::before{position:absolute}", ".radio{position:relative}"]);
    expect(await declarations("radio", "top")).toEqual([".radio::before{top:50%}"]);
    expect(await declarations("radio", "inset-inline-start")).toEqual([".radio::before{inset-inline-start:50%}"]);
    expect(await declarations("radio", "translate")).toEqual([".radio::before{translate:-50% -50%}", ".radio:where(:dir(rtl))::before{translate:50% -50%}"]);
    expect((await declarations("radio", "width")).filter((entry) => entry.includes("::before"))).toEqual([".radio::before{width:calc(100% - var(--spacing)*2)}", "@media (min-width:768px) .radio::before{width:calc(100% - var(--spacing)*1.75)}"]);
    expect((await declarations("radio", "height")).filter((entry) => entry.includes("::before"))).toEqual([".radio::before{height:calc(100% - var(--spacing)*2)}", "@media (min-width:768px) .radio::before{height:calc(100% - var(--spacing)*1.75)}"]);
  });

  it("drops a member's @property with the member when the shortcut's condition overflows it", async () => {
    const generator = await generatorPromise;
    expect((await generator.generate(new Set(["badge--link"]), { preflights: false })).getLayer("properties")).toContain("@property --T-translate-x");
    const overflowed = await generator.generate(new Set(["badge--link@::before"]), { preflights: false });
    expect(overflowed.getLayer("properties")).toBe("");
    expect(overflowed.css).toContain("::before{min-height:calc(var(--spacing) * 6);position:relative;}");
  });

  it("resolves directional decorations from the subject rather than a dir ancestor", async () => {
    expect((await declarations("select", "background-position")).some((entry) => entry.startsWith(".select:where(:dir(rtl)){"))).toEqual(true);
    expect((await declarations("badge--link", "--T-translate-x")).some((entry) => entry.startsWith(".badge--link:where(:dir(rtl))::before{"))).toEqual(true);
    expect((await declarations("breadcrumb-item", "rotate")).some((entry) => entry.startsWith(".breadcrumb-item:where(:dir(rtl))::after{"))).toEqual(true);
    expect((await declarations("tooltip-content--top", "--T-translate-x")).some((entry) => entry.startsWith(".tooltip-content--top:where(:dir(rtl)){"))).toEqual(true);
  });

  it("anchors placed tips only when their direction matches <html>'s, mirroring the inline pair on a right-to-left page (teacss-rs #945, #949)", async () => {
    const anchored = async (name: string, property: string) => {
      const values: Record<string, string> = {};
      for (const entry of await declarations(name, property)) {
        const [, selectors, value] = /^@supports \(position-area:top\) (.+)\{[^:]+:(.+)\}$/u.exec(entry) ?? [];
        for (const selector of selectors?.split(",") ?? []) values[selector] = value!;
      }
      return values;
    };
    for (const [placement, ltr, rtl] of [
      ["top", "top", "top"],
      ["bottom", "bottom", "bottom"],
      ["inline-start", "left", "right"],
      ["inline-end", "right", "left"],
    ]) {
      const name = `tooltip-content--${placement}`;
      const selectors = { ltr: `:where(:root:dir(ltr)) .${name}:where(:dir(ltr))`, rtlPage: `:where(:root:dir(rtl)) .${name}:where(:dir(rtl))` };
      expect(await anchored(name, "position-area")).toEqual({ [selectors.ltr]: ltr!, [selectors.rtlPage]: rtl! });
      expect(await anchored(name, "position-anchor")).toEqual({ [selectors.ltr]: "--tooltip", [selectors.rtlPage]: "--tooltip" });
    }
  });

  it("keeps nested component parts outside an outer modifier's ownership", async () => {
    expect(await declarations("chat--end", "border-end-end-radius")).toEqual([":where(.chat--end)>.chat-bubble{border-end-end-radius:0}"]);
    expect(await declarations("swap--active", "opacity")).toEqual([":where(.swap--active)>.swap-on:where(:not(.swap>input:indeterminate~.swap-on)){opacity:100%}", ":where(.swap--active)>.swap-off{opacity:0%}"]);
    expect(await declarations("step-connector", "display")).toEqual([":where(.step:first-child>.step-row)>.step-connector{display:none}"]);
    expect((await declarations("timeline--vertical", "grid-area")).some((entry) => entry.startsWith(":where(.timeline--vertical)>:where(.timeline-item)>.timeline-start{"))).toEqual(true);
    expect(await declarations("card--side", "height")).toEqual([":where(.card--side)>.card-media>:is(img,picture),:where(.card--side)>.card-media>picture>img{height:100%}"]);
  });

  it("centers vertical step connectors without directional offsets", async () => {
    expect(await declarations("step-group--vertical", "place-self")).toEqual([":where(.step-group--vertical)>:where(.step)>:where(.step-row)>.step-connector{place-self:center}"]);
    expect(await declarations("step-group--vertical", "translate")).toEqual([":where(.step-group--vertical)>:where(.step)>:where(.step-row)>.step-connector{translate:0px -50%}"]);
  });

  it("restores native rating inputs in forced colors without fading focus", async () => {
    expect(await declarations("rating", "appearance")).toEqual([":where(.rating)>input{appearance:none}", "@media (forced-colors:active) :where(.rating)>input{appearance:auto}"]);
    expect(await declarations("rating", "outline-style")).toEqual([":where(.rating)>input:focus-visible{outline-style:solid}"]);
    expect(await declarations("rating", "opacity")).toEqual([]);
  });

  it("disables standalone motion transitions under reduced motion", async () => {
    expect(await declarations("transition-transform", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-transform{transition:none}"]);
    expect(await declarations("transition-all", "transition")).toEqual(["@media (prefers-reduced-motion:reduce) .transition-all{transition:none}"]);
  });

  it("restores list markers and link affordances inside article", async () => {
    const exclusion = ":not(:where([data-teacss-article-exclude],[data-teacss-article-exclude] *))";
    expect(await declarations("article", "list-style-type")).toEqual([`:where(.article ol)${exclusion}{list-style-type:decimal}`, `:where(.article ul)${exclusion}{list-style-type:disc}`]);
    expect(await declarations("article", "text-decoration-line")).toEqual([`:where(.article a)${exclusion}{text-decoration-line:underline}`]);
  });

  it("matches the indicator's own direction with a zero-specificity base", async () => {
    expect(await declarations("indicator-item", "--T-translate-x")).toEqual([":where(.indicator-item){--T-translate-x:50%}", ":where(.indicator-item:dir(rtl)){--T-translate-x:-50%}"]);
  });

  it("keeps indicator start placement direction-aware without requiring a dir ancestor", async () => {
    expect(await declarations("indicator-item--start", "--T-translate-x")).toEqual([".indicator-item--start{--T-translate-x:-50%}", ".indicator-item--start:where(:dir(rtl)){--T-translate-x:50%}"]);
  });

  it("rotates collapse icons only for their owning root's native open state", async () => {
    expect(await declarations("collapse-icon", "rotate")).toEqual(["[open]>.collapse-title>.collapse-icon{rotate:180deg}"]);
  });

  it("limits dropdown alignment modifiers to directly owned content", async () => {
    expect(await declarations("dropdown--end", "inset-inline-end")).toEqual([".dropdown--end>.dropdown-content{inset-inline-end:0}"]);
    expect(await declarations("dropdown--end", "inset-inline-start")).toEqual([".dropdown--end>.dropdown-content{inset-inline-start:auto}"]);
    expect(await declarations("dropdown--top", "top")).toEqual([".dropdown--top>.dropdown-content{top:auto}"]);
    expect(await declarations("dropdown--top", "bottom")).toEqual([".dropdown--top>.dropdown-content{bottom:100%}"]);
    expect(await declarations("dropdown--top", "margin-top")).toEqual([".dropdown--top>.dropdown-content{margin-top:0}"]);
    expect(await declarations("dropdown--top", "margin-bottom")).toEqual([".dropdown--top>.dropdown-content{margin-bottom:calc(var(--spacing)*1)}"]);
  });

  it("paints the sticky modal footer over body layers and the fixed dock at the fab layer", async () => {
    expect(await declarations("modal-footer", "z-index")).toEqual([".modal-footer{z-index:4}"]);
    expect(await declarations("dock", "z-index")).toEqual([".dock{z-index:40}"]);
    expect(await declarations("fab", "z-index")).toEqual([".fab{z-index:40}"]);
  });

  it("paints a tooltip above the dock and a focused joined control above a hovered one", async () => {
    expect(await declarations("tooltip-content", "z-index")).toEqual([".tooltip-content{z-index:50}"]);
    expect(await declarations("join", "z-index")).toEqual([".join>*:hover{z-index:1}", ".join>*:focus-within{z-index:2}"]);
    expect(await declarations("join-separator", "z-index")).toEqual([".join-separator{z-index:2}"]);
  });

  it("keeps an avatar's image layer inside the avatar", async () => {
    expect(await declarations("avatar", "isolation")).toEqual([".avatar{isolation:isolate}"]);
  });

  it("pads scrollers on both axes for an edge item's ring without negative margins", async () => {
    for (const name of ["carousel", "tab-list"]) {
      expect(await declarations(name, "padding")).toEqual([`.${name}{padding:calc(var(--spacing)*1)}`]);
      expect(await declarations(name, "scroll-padding")).toEqual([`.${name}{scroll-padding:calc(var(--spacing)*1)}`]);
    }
    for (const property of ["margin", "margin-top", "margin-bottom"]) expect(await declarations("carousel", property)).toEqual([]);
    for (const property of ["padding-left", "padding-right", "margin-left", "margin-right"]) expect(await declarations("carousel--vertical", property)).toEqual([]);
  });

  it("clips a card without making it a scroll container or shrinking its content height", async () => {
    expect(await declarations("card", "overflow")).toEqual([".card{overflow:clip}"]);
    expect(await declarations("card", "min-block-size")).toEqual([]);
  });

  it("sizes, insets and enters logical sheet sides along the text flow only", async () => {
    const physical = ["width", "height", "max-width", "max-height", "top", "right", "bottom", "left", "translate", "--T-translate-x", "--T-translate-y", "margin-top", "margin-bottom", "margin-left", "margin-right"];
    for (const side of ["block-start", "block-end", "inline-start", "inline-end"]) {
      for (const property of physical) expect(await declarations(`sheet--${side}`, property)).toEqual([]);
    }
    expect(await declarations("sheet--inline-end", "inline-size")).toEqual([".sheet--inline-end{inline-size:min(24rem,90vi)}"]);
    expect(await declarations("sheet--inline-end", "block-size")).toEqual([".sheet--inline-end{block-size:100dvb}"]);
    expect(await declarations("sheet--block-start", "max-block-size")).toEqual([".sheet--block-start{max-block-size:85dvb}"]);
    expect(await declarations("sheet--inline-start", "margin-inline-start")).toEqual([".sheet--inline-start{margin-inline-start:calc(var(--spacing)*-1)}", ".sheet--inline-start[open]{margin-inline-start:0}", "@starting-style .sheet--inline-start[open]{margin-inline-start:calc(var(--spacing)*-1)}"]);
    expect(await declarations("sheet-motion", "transition")).toContain(".sheet-motion{transition:opacity 150ms ease-out,translate 150ms ease-out,margin 150ms ease-out,display 150ms allow-discrete,overlay 150ms allow-discrete}");
  });

  it("keeps a focused item's ring inside scrolling and collapsing panels", async () => {
    expect(await declarations("dropdown-panel", "scroll-padding")).toEqual([".dropdown-panel{scroll-padding:calc(var(--spacing)*1)}"]);
    expect(await declarations("collapse-content", "overflow")).toEqual([".collapse-content{overflow:clip}"]);
    expect(await declarations("collapse-content", "overflow-clip-margin")).toEqual([".collapse-content{overflow-clip-margin:4px}"]);
    expect((await declarations("collapse", "overflow")).filter((entry) => !entry.startsWith("@"))).toEqual([".collapse::details-content{overflow:clip}"]);
    expect(await declarations("collapse", "overflow-clip-margin")).toEqual([".collapse::details-content{overflow-clip-margin:4px}"]);
    const motion = "details.collapse-motion::details-content";
    expect((await declarations("collapse-motion", "overflow")).at(0)).toEndWith(`${motion}{overflow:clip}`);
    expect((await declarations("collapse-motion", "overflow-clip-margin")).at(0)).toEndWith(`${motion}{overflow-clip-margin:4px}`);
  });

  it("gives the color input a system border in forced colors", async () => {
    expect(await declarations("color-input", "border-color")).toEqual([
      ".color-input{border-color:var(--color-neutral-800)}",
      "@media (forced-colors:active) .color-input{border-color:ButtonBorder}",
      "@media (hover:hover) .color-input:hover:where(:not(:disabled,[aria-disabled=true])){border-color:var(--color-neutral-850)}",
    ]);
  });

  it("prints the whole content of scrolling regions", async () => {
    for (const name of ["frame-side", "table-scroll", "tab-list", "mockup-code-body"]) {
      expect((await declarations(name, "overflow")).filter((entry) => entry.startsWith("@media print"))).toEqual([`@media print .${name}{overflow:visible}`]);
    }
    expect((await declarations("tab-list", "flex-wrap")).filter((entry) => entry.startsWith("@media print"))).toEqual(["@media print .tab-list{flex-wrap:wrap}"]);
  });

  it("fits a button in an input affix to the shell height", async () => {
    const pull = "calc(var(--teacss-official-control-p-block,calc(var(--spacing) * 1))*-1)";
    expect(await declarations("input-affix", "padding-block")).toEqual([".input-affix{padding-block:var(--teacss-official-control-p-block,calc(var(--spacing) * 1))}"]);
    expect(await declarations("input-affix", "margin-block")).toEqual([`.input-affix{margin-block:${pull}}`, `.input-affix>.btn{margin-block:${pull}}`]);
    expect(await declarations("input-affix", "min-block-size")).toEqual([".input-affix>.btn{min-block-size:0}"]);
  });
});

it("state buttons press only while enabled and outside forced colors", async () => {
  for (const role of ["general", "success", "warning", "failure"]) {
    expect(await declarations(`btn--${role}`, "background-color")).toEqual([
      `.btn--${role}{background-color:var(--color-${role}-900)}`,
      `@media not (forced-colors:active) .btn--${role}:active:where(:not(:disabled,[aria-disabled=true])),.btn--${role}:hover:where(:not(:disabled,[aria-disabled=true])){background-color:var(--color-${role}-950)}`,
      `@media not (forced-colors:active) .btn--${role}:active:where(:not(:disabled,[aria-disabled=true])){background-color:var(--color-${role}-950)}`,
    ]);
  }
});
