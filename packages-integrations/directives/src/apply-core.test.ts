import { expect, test } from "bun:test";
import type { StringifiedUtil } from "@teacss/core";
import type { Rule, SelectorList } from "css-tree";
import { parse } from "css-tree";
import { parseApplyHost, prepareApplyUtilities, type ResolvedApplyToken, renderStandaloneApplyUtility } from "./apply-core";

test("prepareApplyUtilities keeps parent order, utility order, and first-seen groups", () => {
  const utilities = [
    [4, ".second", "b:1;", "@media-b", {}],
    [3, ".shared", "c:1;", "@media-a", {}],
    [1, ".shared", "a:1;", "@media-a", {}],
    [2, ".first", "d:1;", "@media-a", {}],
  ] as unknown as StringifiedUtil[];
  const tokens: ResolvedApplyToken[] = [["probe", utilities]];

  expect(
    prepareApplyUtilities(
      tokens,
      new Map([
        ["@media-a", 1],
        ["@media-b", 2],
      ]),
    ),
  ).toEqual([
    { kind: "standalone", selector: ".shared", body: "a:1;c:1;", parent: "@media-a", noMerge: false },
    { kind: "standalone", selector: ".first", body: "d:1;", parent: "@media-a", noMerge: false },
    { kind: "standalone", selector: ".second", body: "b:1;", parent: "@media-b", noMerge: false },
  ]);
});

test("prepareApplyUtilities groups entries with linear selector reads", () => {
  const utilityCount = 128;
  let selectorReads = 0;
  const utilities = Array.from({ length: utilityCount }, (_, index) => {
    const utility = [index, `.selector-${index}`, `property-${index}:1;`, undefined, {}] as unknown as StringifiedUtil;
    Object.defineProperty(utility, 1, {
      get() {
        selectorReads++;
        return `.selector-${index}`;
      },
    });
    return utility;
  });
  const tokens: ResolvedApplyToken[] = [["probe", utilities]];

  expect(prepareApplyUtilities(tokens, new Map()).length).toEqual(utilityCount);
  expect(selectorReads <= utilityCount * 3).toEqual(true);
});

test("prepareApplyUtilities keeps conditional shortcut fallback before later utility overrides", () => {
  const tokens = [
    [
      "probe",
      [
        [2, ".\\-:focus-visible", "outline-style:none;", undefined, { layer: "shortcuts" }],
        [1, ".\\-:focus-visible", "outline-style:solid;", "@media (forced-colors: active)", { layer: "shortcuts" }],
        [0, ".\\-:focus-visible", "outline-style:dotted;", undefined, {}],
      ],
    ],
  ] as unknown as ResolvedApplyToken[];
  expect(prepareApplyUtilities(tokens, new Map()).map((item) => item.body)).toEqual(["outline-style:none;", "outline-style:solid;", "outline-style:dotted;"]);
  expect(prepareApplyUtilities(tokens, new Map(), { shortcuts: 1, utilities: 0 }).map((item) => item.body)).toEqual(["outline-style:dotted;", "outline-style:none;", "outline-style:solid;"]);
});

test("prepareApplyUtilities lets the host meet a compound modifier's applied base class", () => {
  const prepared = (names: string[], selector: string) => {
    const tokens: ResolvedApplyToken[] = [...names.map((name): ResolvedApplyToken => [name, []]), ["menu--horizontal", [[1, selector, "b:1;", undefined, {}] as unknown as StringifiedUtil]]];
    return prepareApplyUtilities(tokens, new Map()).map((utility) => (utility.kind === "standalone" ? utility.selector : utility.kind));
  };
  expect(prepared(["menu"], ".menu.\\-")).toEqual([".\\-:is(.\\-)"]);
  expect(prepared(["menu"], ".menu.\\- > .item, :where(.menu.\\-) svg")).toEqual([".\\-:is(.\\-)>.item,:where(.\\-:is(.\\-)) svg"]);
  expect(prepared([], ".menu.\\-")).toEqual([".menu.\\-"]);
  expect(prepared(["menu"], ".menu .\\-")).toEqual([".menu .\\-"]);
});

test("prepareApplyUtilities replaces only real selector scope placeholders", () => {
  const utilities = [[0, '[data-value=" $$ "]/* $$ */ $$ .child', "color:red;", undefined, {}]] as unknown as StringifiedUtil[];
  const tokens: ResolvedApplyToken[] = [["probe", utilities]];

  expect(prepareApplyUtilities(tokens, new Map())).toEqual([
    {
      kind: "standalone",
      selector: '[data-value=" $$ "]/* $$ */ .child',
      body: "color:red;",
      parent: undefined,
      noMerge: false,
    },
  ]);
});

test("renderStandaloneApplyUtility expands a parent scope placeholder with the host selector", () => {
  const rule = parse(".host{}", { context: "rule" }) as Rule;

  expect(
    renderStandaloneApplyUtility(
      {
        prelude: rule.prelude as SelectorList,
        selector: ".host",
        replacementSelector: ".host",
      },
      {
        kind: "standalone",
        selector: ".\\-",
        body: "color:red;",
        parent: ".\\-",
        noMerge: true,
      },
    ),
  ).toEqual(".host{.host{color:red;}}");
});

test("renderStandaloneApplyUtility splits composed parents only at top-level delimiters", () => {
  const rule = parse(".host{}", { context: "rule" }) as Rule;

  expect(
    renderStandaloneApplyUtility(
      {
        prelude: rule.prelude as SelectorList,
        selector: ".host",
        replacementSelector: ".host",
      },
      {
        kind: "standalone",
        selector: undefined,
        body: "color:red;",
        parent: '@supports "quoted $$ value" /* $$ */ [bracket $$ value] (group $$ value) $$ @media (min-width:1px)',
        noMerge: false,
      },
    ),
  ).toEqual('@supports "quoted $$ value" /* $$ */ [bracket $$ value] (group $$ value){@media (min-width:1px){.host{color:red;}}}');
});

test("CSS Modules keep fixed generated selectors global without mistaking text for the host", () => {
  const host = { prelude: parse(".panel", { context: "selectorList" }) as SelectorList, selector: ".panel", replacementSelector: ".panel" };
  const selectors = [':where([data-css-appearance="dark"],.night,.night *)', String.raw`[data-label=".\-"] .night`, String.raw`.\-suffix`];
  for (const selector of selectors) {
    const utility = { kind: "standalone" as const, selector, body: "--context:initial;", parent: undefined, noMerge: true };
    const plain = renderStandaloneApplyUtility(host, utility, "panel.css");
    expect(renderStandaloneApplyUtility(host, utility, "panel.module.css")).toEqual(`:global(${plain.slice(0, plain.indexOf("{"))}){--context:initial}`);
  }
});

test("CSS Modules retain real host placeholders as local even with equivalent CSS escapes", () => {
  const host = { prelude: parse(".panel", { context: "selectorList" }) as SelectorList, selector: ".panel", replacementSelector: ".panel" };
  for (const selector of [String.raw`:where(.\- .child)`, String.raw`:where(.\2d  .child)`]) {
    expect(renderStandaloneApplyUtility(host, { kind: "standalone", selector, body: "color:red;", parent: undefined, noMerge: true }, "panel.module.css")).toEqual(":where(.panel .child){color:red;}");
  }
});

test("globalizing a fixed dependency does not globalize a surrounding apply host", () => {
  const host = { prelude: parse(".panel", { context: "selectorList" }) as SelectorList, selector: ".panel", replacementSelector: ".panel" };
  expect(renderStandaloneApplyUtility(host, { kind: "standalone", selector: ".night", body: "--context:initial;", parent: ".\\-", noMerge: true }, "panel.module.css")).toEqual(".panel{:global(.night){--context:initial}}");
});

test("CSS Modules keep root appearance aliases global and the apply host local", () => {
  const host = { prelude: parse(".panel", { context: "selectorList" }) as SelectorList, selector: ".panel", replacementSelector: ".panel" };
  const root = 'html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.night):not(.day))';
  const guard = `:is(:root:where(${root}),:where(${root}) *)`;
  const utility = { kind: "standalone" as const, selector: `.\\-${guard}`, body: "color:red;", parent: undefined, noMerge: false };
  expect(renderStandaloneApplyUtility(host, utility, "panel.module.css")).toEqual(`.panel:global(${guard}){color:red}`);
  expect(renderStandaloneApplyUtility(host, utility, "panel.css")).toEqual(`.panel${guard}{color:red;}`);
});

test("root aliases resembling the apply placeholder remain literal selectors", () => {
  const host = { prelude: parse(".panel", { context: "selectorList" }) as SelectorList, selector: ".panel", replacementSelector: ".panel" };
  const root = String.raw`html:is([data-css-appearance="dark"],:not([data-css-appearance]):is(.\-))`;
  const guard = `:is(:root:where(${root}),:where(${root}) *)`;
  const utility = { kind: "standalone" as const, selector: `.\\-${guard}`, body: "color:red;", parent: undefined, noMerge: false };
  expect(renderStandaloneApplyUtility(host, utility, "panel.css")).toEqual(`.panel${guard}{color:red;}`);
  expect(renderStandaloneApplyUtility(host, utility, "panel.module.css")).toEqual(`.panel:global(${guard}){color:red}`);
});

test("renderStandaloneApplyUtility keeps the host's pseudo-element after the conditions", () => {
  const rendered = (host: string, selector: string) => renderStandaloneApplyUtility({ prelude: parse(host, { context: "selectorList" }) as SelectorList, selector: host, replacementSelector: host }, { kind: "standalone", selector, body: "color:red;", parent: undefined, noMerge: false });
  expect(rendered(".a::placeholder", ".\\-:focus")).toEqual(".a:focus::placeholder{color:red;}");
  expect(rendered(".a::before", ".\\-:is(.dark *)")).toEqual(".a:is(.dark *)::before{color:red;}");
  expect(rendered(".a:before", ".\\-:hover")).toEqual(".a:hover:before{color:red;}");
  expect(rendered(".a::before, .b", ".\\-:hover")).toEqual(".a:hover::before,.b:hover{color:red;}");
  expect(rendered(".a::part(x):hover", ".\\- > li")).toEqual(".a>li::part(x):hover{color:red;}");
  expect(rendered(".a::before", ".\\-::marker")).toEqual(".a::before::marker{color:red;}");
  expect(rendered(".a\\:\\:before", ".\\-:hover")).toEqual(".a\\:\\:before:hover{color:red;}");
});

test("renderStandaloneApplyUtility leaves out a host pseudo-element that cannot precede the template's", () => {
  const rendered = (host: string, selector: string) => renderStandaloneApplyUtility(parseApplyHost(host), { kind: "standalone", selector, body: "color:red;", parent: undefined, noMerge: false });

  expect(rendered(".a::before, .b", ".\\-::after")).toBe(".b::after{color:red;}");
  expect(rendered(".a::before", ".\\-::after")).toBe("");
  expect(rendered(".a::part(x), .b", ".\\-::before")).toBe(".a::part(x)::before,.b::before{color:red;}");
  expect(rendered(".a::before", ".\\-::marker")).toBe(".a::before::marker{color:red;}");
});

test("parseApplyHost reads interpolation as part of a name", () => {
  expect(parseApplyHost('.a-#{f("}x")}::before, .b').selector).toBe('.a-#{f("}x")}::before,.b');
  expect(parseApplyHost(".a-@{n}, @{m}").selector).toBe(".a-@{n},@{m}");
  expect(parseApplyHost(".a, /* legacy */\n.b").selector).toBe(".a,.b");
  expect(parseApplyHost(" a ( ").selector).toBe("a (");
});

test("parseApplyHost keeps unclosed pseudo arguments as written", () => {
  for (const selector of [":x(", ":nth-child(2n", "a::part(", '.a:lang("(é']) expect(parseApplyHost(selector).selector).toBe(selector);
});

test("parseApplyHost does not close pseudo arguments on a parenthesis in a string, a comment or an escape", () => {
  for (const selector of ['.a:lang("(") .b', '.a:lang(")") .b', '.a:lang("(") é', ".a:x(/*)*/y) .b", ".a:x(\\)) .b"]) expect(parseApplyHost(selector).selector).toBe(selector);
});
