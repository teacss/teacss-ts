import type { SourceCodeTransformer, StaticShortcut, TeacssGenerator } from "@teacss/core";
import { escapeRegExp, expandGroups, expandVariantGroup } from "@teacss/core";

interface RegisteredCompileClass {
  body: string;
  owners: Set<string>;
  shortcut?: StaticShortcut;
}

interface CompileClassState {
  config: TeacssGenerator["config"];
  classes: Map<string, RegisteredCompileClass>;
  modules: Map<string, Map<string, string>>;
}

function sameDefinitions(left: Map<string, string> | undefined, right: Map<string, string>) {
  if (!left) return right.size === 0;
  if (left.size !== right.size) return false;
  for (const [name, body] of right) if (left.get(name) !== body) return false;
  return true;
}

function duplicateCompileClass(name: string, body: string, existingBody: string): Error {
  return new Error(`Duplicated compile class name "${name}". One is "${body}" and the other is "${existingBody}". Please choose different class name or set 'alwaysHash' to 'true'.`);
}

function replaceModuleDefinitions(state: CompileClassState, generator: TeacssGenerator, id: string, next: Map<string, string>, layer: string | undefined) {
  const previous = state.modules.get(id);
  if (sameDefinitions(previous, next)) return false;

  for (const [name, body] of next) {
    const registered = state.classes.get(name);
    if (registered) {
      if (registered.body !== body && (!registered.shortcut || Array.from(registered.owners).some((owner) => owner !== id))) throw duplicateCompileClass(name, body, registered.body);
      continue;
    }

    const configured = state.config.shortcuts.find((shortcut): shortcut is StaticShortcut => typeof shortcut[0] === "string" && shortcut[0] === name);
    if (configured && configured[1] !== body) throw duplicateCompileClass(name, body, typeof configured[1] === "string" ? configured[1] : "[configured expansion]");
  }

  if (previous) {
    for (const name of previous.keys()) {
      const registered = state.classes.get(name);
      if (!registered) continue;
      registered.owners.delete(id);
      if (registered.owners.size) continue;
      if (registered.shortcut) {
        const index = state.config.shortcuts.indexOf(registered.shortcut);
        if (index >= 0) state.config.shortcuts.splice(index, 1);
      }
      state.classes.delete(name);
    }
  }

  if (next.size) state.modules.set(id, new Map(next));
  else state.modules.delete(id);

  for (const [name, body] of next) {
    const registered = state.classes.get(name);
    if (registered) {
      registered.owners.add(id);
      continue;
    }

    const configured = state.config.shortcuts.find((shortcut): shortcut is StaticShortcut => typeof shortcut[0] === "string" && shortcut[0] === name);
    const shortcut: StaticShortcut | undefined = configured ? undefined : layer ? [name, body, { layer }] : [name, body];
    if (shortcut) state.config.shortcuts.push(shortcut);
    state.classes.set(name, { body, owners: new Set([id]), shortcut });
  }

  generator.blocked.clear();
  generator.cache.clear();
  return true;
}

export interface CompileClassOptions {
  /**
   * Trigger regex literal. The default trigger regex literal matches `:css:`,
   * for example: `<div class=":css: font-weight:700 text-color:white">`.
   *
   * @example
   * The trigger additionally allows defining a capture group named `name`, which
   * allows custom class names. One possible regex would be:
   *
   * ```
   * export default defineConfig({
   *   transformers: [
   *     transformerCompileClass({
   *       trigger: /(["'`])\s*:css-?(?<name>\S+)?:\s([\s\S]*?)\1/g
   *     }),
   *   ],
   * })
   * ```
   *
   * This regular expression matches `:css-MYNAME:` and uses `MYNAME` in
   * combination with the class prefix as the final class name, for example:
   * `.css-MYNAME`. It should be noted that the regex literal needs to include
   * the global flag `/g`.
   *
   * @note
   * This parameter is backwards compatible. It accepts string only trigger
   * words, like `:css:` or a regex literal.
   *
   * @default `/(["'`])\s*:css-?(?<name>\S+)?:\s([\s\S]*?)\1/g`
   */
  trigger?: string | RegExp;

  /**
   * Prefix for compile class name
   * @default 'css-'
   */
  classPrefix?: string;

  /**
   * Hash function
   */
  hashFn?: (str: string) => string;

  /**
   * Allow add hash to class name even if the class name is explicitly defined
   *
   * @default false
   */
  alwaysHash?: boolean;

  /**
   * Left unknown classes inside the string
   *
   * @default true
   */
  keepUnknown?: boolean;

  /**
   * The layer name of generated rules
   */
  layer?: string;
}

export default function transformerCompileClass(options: CompileClassOptions = {}): SourceCodeTransformer {
  const { trigger = /(["'`])\s*:css-?(?<name>\S+)?:\s([\s\S]*?)\1/g, classPrefix = "css-", hashFn = hash, keepUnknown = true, alwaysHash = false } = options;
  const states = new WeakMap<TeacssGenerator, CompileClassState>();
  const requests = new WeakMap<TeacssGenerator, Map<string, object>>();

  const stateOf = (generator: TeacssGenerator) => {
    const current = states.get(generator);
    if (current?.config === generator.config) return current;
    const state: CompileClassState = { config: generator.config, classes: new Map(), modules: new Map() };
    states.set(generator, state);
    return state;
  };

  const requestsOf = (generator: TeacssGenerator) => {
    let current = requests.get(generator);
    if (!current) {
      current = new Map();
      requests.set(generator, current);
    }
    return current;
  };

  // Provides backwards compatibility. We either accept a trigger string which
  // gets turned into a regexp (like previously) or a regex literal directly.
  const regexp = typeof trigger === "string" ? new RegExp(`(["'\`])\\s*${escapeRegExp(trigger)}\\s([\\s\\S]*?)\\1`, "g") : trigger;

  return {
    name: "@teacss/transformer-compile-class",
    enforce: "pre",
    async transform(s, id, { generator, tokens, invalidate }) {
      const moduleRequests = requestsOf(generator);
      const request = {};
      moduleRequests.set(id, request);
      try {
        const matches = Array.from(s.original.matchAll(regexp));
        const definitions = new Map<string, string>();

        for (const match of matches) {
          const expandedBody = match.length === 4 && match.groups ? expandVariantGroup(match[3].trim()) : expandVariantGroup(match[2].trim());
          const bodyTokens = expandGroups(expandedBody).split(/\s+/).filter(Boolean);
          let body = bodyTokens.join(" ");

          const start = match.index!;
          const replacements = [];

          if (keepUnknown) {
            const result = await Promise.all(bodyTokens.map(async (i) => [i, !!(await generator.parseToken(i))] as const));
            const known = result.filter(([, matched]) => matched).map(([i]) => i);
            const unknown = result.filter(([, matched]) => !matched).map(([i]) => i);
            replacements.push(...unknown);
            body = known.join(" ");
          }

          if (body) {
            let hash: string;

            if (match.groups?.name) {
              hash = match.groups.name;
              if (alwaysHash) hash += `-${hashFn(body)}`;
            } else {
              hash = hashFn(body);
            }
            const className = `${classPrefix}${hash}`;
            const existingBody = definitions.get(className);
            if (existingBody !== undefined && existingBody !== body) throw duplicateCompileClass(className, body, existingBody);

            definitions.set(className, body);
            replacements.unshift(className);

            if (tokens) tokens.add(className);
          }

          s.overwrite(start + 1, start + match[0].length - 1, replacements.join(" "));
        }

        if (moduleRequests.get(id) !== request) return;
        if (replaceModuleDefinitions(stateOf(generator), generator, id, definitions, options.layer)) invalidate();
      } finally {
        if (moduleRequests.get(id) === request) moduleRequests.delete(id);
      }
    },
    onModuleRemoved(id, { generator, invalidate }) {
      requestsOf(generator).delete(id);
      if (replaceModuleDefinitions(stateOf(generator), generator, id, new Map(), options.layer)) invalidate();
    },
  };
}

function hash(str: string) {
  let i;
  let l;
  let hval = 0x811c9dc5;

  for (i = 0, l = str.length; i < l; i++) {
    hval ^= str.charCodeAt(i);
    hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
  }
  return `00000${(hval >>> 0).toString(36)}`.slice(-6);
}
