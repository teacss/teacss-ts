import { cloneElement, isValidElement, type ReactNode } from "react";
import { specimenCode } from "../specimen-code";

export type LearningValue = string | number | boolean;
export type LearningArgs = Record<string, LearningValue>;
export type LearningParameter = { label: string; options: readonly LearningValue[]; labels?: Record<string, string> };
export type LearningScene = {
  label: string;
  note: string;
  defaults: LearningArgs;
  parameters?: Record<string, LearningParameter>;
  render: (args: LearningArgs, definition?: LearningDefinition) => ReactNode;
  baseline?: (args: LearningArgs, definition?: LearningDefinition) => ReactNode;
  tokens: (args: LearningArgs) => readonly string[];
  code?: (args: LearningArgs) => string;
  properties?: (args: LearningArgs) => readonly string[];
};
export type LearningDefinition = {
  id: string;
  defaultScene: string;
  scenes: Record<string, LearningScene>;
  /** Generated CSS per token. Without it the example shows only its usage code. */
  rules?: Record<string, string>;
  declarations?: Record<string, string>;
  applyToken?: (token: string) => LearningArgs | null;
};

export function normalizeLearningArgs(definition: LearningDefinition, input: Record<string, unknown> = {}): LearningArgs {
  const scene = typeof input.scene === "string" && Object.hasOwn(definition.scenes, input.scene) ? input.scene : definition.defaultScene;
  const descriptor = definition.scenes[scene];
  const result: LearningArgs = { scene, ...descriptor.defaults };
  for (const [key, parameter] of Object.entries(descriptor.parameters ?? {})) {
    if (parameter.options.includes(input[key] as LearningValue)) result[key] = input[key] as LearningValue;
  }
  return result;
}

export function defaultLearningArgs(definition: LearningDefinition, scene = definition.defaultScene): LearningArgs {
  return normalizeLearningArgs(definition, { scene });
}

export function sameLearningArgs(a: Record<string, unknown>, b: Record<string, unknown>) {
  return Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([key, value]) => b[key] === value);
}

function consumerNode(node: ReactNode): ReactNode {
  if (Array.isArray(node)) return node.map(consumerNode);
  if (!isValidElement<Record<string, unknown>>(node)) return node;
  const props: Record<string, unknown> = {};
  for (const key of Object.keys(node.props)) if (key.startsWith("data-learning-")) props[key] = undefined;
  if ("children" in node.props) props.children = consumerNode(node.props.children as ReactNode);
  return cloneElement(node, props);
}

export function learningCode(definition: LearningDefinition, input: Record<string, unknown>) {
  const args = normalizeLearningArgs(definition, input);
  const scene = definition.scenes[String(args.scene)];
  return scene.code?.(args) ?? specimenCode(consumerNode(scene.render(args, definition)), { wrapAttributes: true }) ?? "";
}

export function learningCss(definition: LearningDefinition, input: Record<string, unknown>) {
  const args = normalizeLearningArgs(definition, input);
  const tokens = definition.scenes[String(args.scene)].tokens(args);
  return [...new Set(tokens)].map((token) => definition.rules?.[token] ?? `/* Rule unavailable: ${token} */`).join("\n");
}

export function learningStoryParameters(definition: LearningDefinition) {
  const argTypes: Record<string, Record<string, unknown>> = { scene: { control: false, table: { disable: true } } };
  for (const scene of Object.values(definition.scenes)) {
    for (const [key, parameter] of Object.entries(scene.parameters ?? {})) {
      const previous = argTypes[key];
      const options = [...new Set([...((previous?.options as LearningValue[] | undefined) ?? []), ...parameter.options])];
      argTypes[key] = { name: parameter.label, options, control: options.every((value) => typeof value === "boolean") ? "boolean" : { type: "select", labels: parameter.labels } };
      argTypes[key].if = { arg: key, exists: true };
    }
  }
  const controls = Object.keys(argTypes).length > 1;
  return {
    args: defaultLearningArgs(definition),
    argTypes,
    parameters: {
      learning: definition,
      teacssLearning: { controls, code: true, interactions: false },
      controls: { disable: !controls, disableSaveFromUI: true },
      docs: { codePanel: true, source: { type: "dynamic", language: "tsx", transform: (_source: string, context: { args: Record<string, unknown>; loaded?: Record<string, unknown> }) => learningCode(withLearningResources(definition, context.loaded), context.args) } },
    },
  };
}

const resourceCache = new WeakMap<object, Record<string, string>>();
export function withLearningResources(definition: LearningDefinition, loaded?: Record<string, unknown>): LearningDefinition {
  const table = loaded?.standardVocabTable as Record<string, { class: string; css: string }[]> | undefined;
  let declarations = table ? resourceCache.get(table) : undefined;
  if (table && !declarations) {
    declarations = Object.fromEntries(
      Object.values(table)
        .flat()
        .map((row) => [row.class, row.css]),
    );
    resourceCache.set(table, declarations);
  }
  const loadedRules = loaded?.standardLearningRules as Record<string, string> | undefined;
  return { ...definition, rules: definition.rules || loadedRules ? { ...definition.rules, ...loadedRules } : undefined, declarations: declarations ?? definition.declarations };
}

export function learningShareUrl(href: string, storyId: string, args: LearningArgs, globals: Record<string, unknown> = {}) {
  const url = new URL(href);
  url.searchParams.delete("id");
  url.searchParams.delete("viewMode");
  url.searchParams.set("path", `/story/${storyId}`);
  if (url.pathname.endsWith("iframe.html")) url.pathname = url.pathname.slice(0, -"iframe.html".length);
  url.searchParams.set(
    "args",
    Object.entries(args)
      .map(([key, value]) => `${key}:${typeof value === "boolean" ? `!${value}` : value}`)
      .join(";"),
  );
  const entries = Object.entries(globals).filter(([key, value]) => ["theme", "primary", "neutral"].includes(key) && typeof value === "string");
  if (entries.length) url.searchParams.set("globals", entries.map(([key, value]) => `${key}:${typeof value === "boolean" ? `!${value}` : value}`).join(";"));
  return url.href;
}
