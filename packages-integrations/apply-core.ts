import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { notNull, regexScopePlaceholder } from "@teacss/core";
import type { Rule, Selector, SelectorList } from "css-tree";
import { clone, generate, parse, walk } from "css-tree";

type Writeable<T> = { -readonly [P in keyof T]: T[P] };
type MergedApplyUtility = Writeable<StringifiedUtil>;

export type ResolvedApplyToken = readonly [name: string, utilities: Awaited<ReturnType<TeacssGenerator["parseToken"]>>];
export type PreparedApplyUtility =
  | { readonly kind: "inline"; readonly body: string }
  | {
      readonly kind: "standalone";
      readonly selector: string | undefined;
      readonly body: string;
      readonly parent: string | undefined;
      readonly noMerge: boolean;
    };
export type StandaloneApplyUtility = Extract<PreparedApplyUtility, { kind: "standalone" }>;

export interface ApplyHost {
  readonly prelude: SelectorList;
  readonly replacementSelector: string;
}

export async function resolveApplyTokens(classNames: readonly string[], generator: TeacssGenerator): Promise<ResolvedApplyToken[]> {
  return await Promise.all(classNames.map(async (name) => [name, await generator.parseToken(name, "-")] as const));
}

export function missingApplyTokens(tokens: readonly ResolvedApplyToken[]): string[] {
  return tokens.filter(([, utilities]) => utilities == null).map(([name]) => name);
}

export function formatMissingApplyTokens(missing: readonly string[]): string {
  return `[@teacss] @apply: no rule matched ${missing.map((name) => `"${name}"`).join(", ")}`;
}

export function prepareApplyUtilities(tokens: readonly ResolvedApplyToken[], parentOrders: ReadonlyMap<string, number>): PreparedApplyUtility[] {
  const merged = tokens
    .flatMap(([, utilities]) => utilities ?? [])
    .filter(notNull)
    .sort((a, b) => a[0] - b[0])
    .sort((a, b) => (a[3] ? (parentOrders.get(a[3]) ?? 0) : 0) - (b[3] ? (parentOrders.get(b[3]) ?? 0) : 0))
    .reduce<MergedApplyUtility[]>((prepared, utility) => {
      const target = prepared.find((candidate) => candidate[1] === utility[1] && candidate[3] === utility[3]);
      if (target) target[2] += utility[2];
      else prepared.push([...utility]);
      return prepared;
    }, []);

  return merged.map(([, rawSelector, body, parent, meta]): PreparedApplyUtility => {
    const selector = rawSelector?.replace(regexScopePlaceholder, " ") || rawSelector;
    if (parent || (selector && selector !== ".\\-") || meta?.noMerge) {
      return { kind: "standalone", selector, body, parent, noMerge: Boolean(meta?.noMerge) };
    }
    return { kind: "inline", body };
  });
}

export function renderStandaloneApplyUtility(host: ApplyHost, utility: StandaloneApplyUtility): string {
  let newSelector = generate(host.prelude);
  const className = host.replacementSelector;

  if (utility.noMerge) {
    newSelector = utility.selector!;
  } else if (utility.selector && utility.selector !== ".\\-") {
    newSelector = renderScopedSelector(host.prelude, utility.selector);
  }

  let css = `${
    newSelector.includes(".\\-")
      ? className
          .split(",")
          .map((selector) => newSelector.replace(/\.\\-/g, selector.trim()))
          .join(",")
      : newSelector
  }{${utility.body}}`;

  if (utility.parent) {
    if (utility.parent.includes(" $$ ")) {
      const [first, ...parentSelectors] = utility.parent.split(" $$ ").reverse();
      css = `${parentSelectors.reduce((result, parent, index) => (index === parentSelectors.length - 1 ? `${result}{${parent}{${css}}}${"}".repeat(index)}` : `${result}{${parent}`), first)}`;
    } else if (utility.parent === ".\\-") {
      css = `${className}{${css}}`;
    } else {
      css = `${utility.parent}{${css}}`;
    }
  }

  return css;
}

function renderScopedSelector(hostPrelude: SelectorList, selector: string): string {
  const rule = parse(`${selector}{}`, { context: "rule" }) as Rule;
  const templatePrelude = rule.prelude as SelectorList;
  if (!selector.includes(".\\-")) return generate(templatePrelude);

  const expandedPrelude = clone(templatePrelude) as SelectorList;
  expandedPrelude.children.clear();

  hostPrelude.children.forEach((hostSelector) => {
    templatePrelude.children.forEach((templateSelector) => {
      const expandedSelector = clone(templateSelector) as Selector;
      walk(expandedSelector, {
        visit: "ClassSelector",
        enter(node, item, list) {
          if (node.name === "\\-") list.replace(item, (clone(hostSelector) as Selector).children);
        },
      });
      expandedPrelude.children.appendData(expandedSelector);
    });
  });

  return generate(expandedPrelude);
}
