import type { SourceCodeTransformer, StaticShortcut, TeacssGenerator } from "@teacss/core";
import { escapeRegExp, expandClassGroups, expandVariantGroup, hash, splitClassTokens } from "@teacss/core";
import { decodeJavaScriptLiteral, encodeJavaScriptLiteral, hasTemplateExpressions, isJavaScriptLiteral, isMarkupAttribute } from "./compile-class-literal";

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

const staticShortcutIndexThreshold = 12;

function isEscaped(input: string, index: number): boolean {
  let backslashes = 0;
  while (input[--index] === "\\") backslashes++;
  return backslashes % 2 === 1;
}

function sameDefinitions(left: Map<string, string> | undefined, right: Map<string, string>) {
  if (!left) return right.size === 0;
  if (left.size !== right.size) return false;
  for (const [name, body] of right) if (left.get(name) !== body) return false;
  return true;
}

/** Words after which `/` starts a regular expression rather than dividing. */
const OPERATOR_KEYWORDS = new Set(["await", "case", "delete", "in", "instanceof", "new", "of", "return", "typeof", "void", "yield"]);

/**
 * The offset after the string or regular expression opened at `start`, which
 * ends with its `close` or, except a template, at a line break. A `/` inside a
 * regular expression's `[…]` class does not close it.
 */
function literalEnd(source: string, start: number, close: string): number {
  let inClass = false;
  for (let index = start + 1; index < source.length; index++) {
    const char = source[index];
    if (char === "\\") index++;
    else if (close === "`" && char === "$" && source[index + 1] === "{") index += svelteExpressionLength(source.slice(index + 1));
    else if ((char === "\n" || char === "\r") && close !== "`") return index;
    else if (close === "/" && char === "[") inClass = true;
    else if (close === "/" && char === "]") inClass = false;
    else if (char === close && !inClass) return index + 1;
  }
  return source.length;
}

/**
 * Length of the `{…}` at the start of `source`, or all of it when the brace
 * never closes. Braces inside strings, templates, comments and regular
 * expressions do not count. An operand is expected after punctuation, a prefix
 * `++` or `--` and a keyword such as `return`, but not after another word, a
 * closing bracket or a postfix `++` or `--`; there a `/` starts a regular
 * expression rather than dividing.
 */
function svelteExpressionLength(source: string): number {
  let depth = 0;
  let operandExpected = true;
  for (let index = 0; index < source.length; ) {
    const char = source[index];
    if (char === '"' || char === "'" || char === "`") {
      index = literalEnd(source, index, char);
      operandExpected = false;
    } else if (source.startsWith("//", index)) {
      const lineEnd = /[\n\r]/.exec(source.slice(index));
      index = lineEnd ? index + lineEnd.index : source.length;
    } else if (source.startsWith("/*", index)) {
      const close = source.indexOf("*/", index + 2);
      index = close === -1 ? source.length : close + 2;
    } else if (char === "/" && operandExpected) {
      index = literalEnd(source, index, "/");
      operandExpected = false;
    } else if (source.startsWith("++", index) || source.startsWith("--", index)) {
      index += 2;
    } else if (/[\p{ID_Continue}$]/u.test(char)) {
      const word = /^[\p{ID_Continue}$]+/u.exec(source.slice(index))![0];
      index += word.length;
      operandExpected = OPERATOR_KEYWORDS.has(word);
    } else {
      if (char === "{") depth++;
      else if (char === "}" && --depth === 0) return index + 1;
      if (char === "}" || char === ")" || char === "]") operandExpected = false;
      else if (!/\s/.test(char)) operandExpected = true;
      index++;
    }
  }
  return source.length;
}

/**
 * The offsets of the `(` and `[` outside expressions that no later `)` or `]`
 * closes: they must not join the words after them (`[x {a} m:1` keeps `m:1` static).
 */
function unclosedBrackets(body: string): Set<number> {
  const open: number[] = [];
  for (let index = 0; index < body.length; ) {
    const char = body[index];
    if (char === "{") {
      index += svelteExpressionLength(body.slice(index));
      continue;
    }
    if (char === "(" || char === "[") open.push(index);
    else if (char === ")" || char === "]") open.pop();
    index++;
  }
  return new Set(open);
}

/**
 * Svelte reads every `{…}` in a markup attribute as an expression. Each
 * whitespace-separated word that holds one is dynamic, so it is taken out whole,
 * with any group or bracket around the expression, and only the static words compile.
 */
function takeSvelteExpressions(body: string): [text: string, dynamic: string[]] {
  const unclosed = unclosedBrackets(body);
  const dynamic: string[] = [];
  let text = "";
  let wordStart = 0;
  let hasExpression = false;
  let depth = 0;
  const endWord = (end: number) => {
    const word = body.slice(wordStart, end);
    if (hasExpression) dynamic.push(word);
    else text += word;
  };
  for (let index = 0; index < body.length; ) {
    const char = body[index];
    if (char === "{") {
      hasExpression = true;
      index += svelteExpressionLength(body.slice(index));
      continue;
    }
    if ((char === "(" || char === "[") && !unclosed.has(index)) depth++;
    else if (char === ")" || char === "]") depth = Math.max(0, depth - 1);
    else if (depth === 0 && /\s/.test(char)) {
      endWord(index);
      text += char;
      wordStart = index + 1;
      hasExpression = false;
    }
    index++;
  }
  endWord(body.length);
  return [text, dynamic];
}

function duplicateCompileClass(name: string, body: string, existingBody: string): Error {
  return new Error(`Duplicated compile class name "${name}". One is "${body}" and the other is "${existingBody}". Please choose different class name or set 'alwaysHash' to 'true'.`);
}

function indexStaticShortcuts(shortcuts: CompileClassState["config"]["shortcuts"]): Map<string, StaticShortcut> {
  const indexed = new Map<string, StaticShortcut>();
  for (const shortcut of shortcuts) {
    const name = shortcut[0];
    if (typeof name === "string" && !indexed.has(name)) indexed.set(name, shortcut as StaticShortcut);
  }
  return indexed;
}

function countUnregisteredDefinitions(definitions: ReadonlyMap<string, string>, classes: CompileClassState["classes"]): number {
  let count = 0;
  for (const name of definitions.keys()) if (!classes.has(name)) count++;
  return count;
}

function findStaticShortcut(shortcuts: CompileClassState["config"]["shortcuts"], name: string): StaticShortcut | undefined {
  for (const shortcut of shortcuts) {
    if (typeof shortcut[0] === "string" && shortcut[0] === name) return shortcut as StaticShortcut;
  }
}

function createStaticShortcutLookup(shortcuts: CompileClassState["config"]["shortcuts"], expectedLookups: number): (name: string) => StaticShortcut | undefined {
  let indexed: Map<string, StaticShortcut> | undefined;
  return expectedLookups < staticShortcutIndexThreshold ? (name) => findStaticShortcut(shortcuts, name) : (name) => (indexed ??= indexStaticShortcuts(shortcuts)).get(name);
}

function replaceModuleDefinitions(state: CompileClassState, generator: TeacssGenerator, id: string, next: Map<string, string>, layer: string | undefined) {
  const previous = state.modules.get(id);
  if (sameDefinitions(previous, next)) return false;

  const initialLookupCount = countUnregisteredDefinitions(next, state.classes);
  let configuredShortcut = createStaticShortcutLookup(state.config.shortcuts, previous ? initialLookupCount : initialLookupCount * 2);
  for (const [name, body] of next) {
    const registered = state.classes.get(name);
    if (registered) {
      if (registered.body !== body && (!registered.shortcut || Array.from(registered.owners).some((owner) => owner !== id))) throw duplicateCompileClass(name, body, registered.body);
      continue;
    }

    const configured = configuredShortcut(name);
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
    configuredShortcut = createStaticShortcutLookup(state.config.shortcuts, countUnregisteredDefinitions(next, state.classes));
  }

  if (next.size) state.modules.set(id, new Map(next));
  else state.modules.delete(id);

  for (const [name, body] of next) {
    const registered = state.classes.get(name);
    if (registered) {
      registered.owners.add(id);
      continue;
    }

    const configured = configuredShortcut(name);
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
   * Accepts either a literal trigger string, such as `:css:`, or a regular
   * expression.
   *
   * @default `/(["'`])\s*:css-?(?<name>\S+)?:\s((?:\\[\s\S]|(?!\\|\1)[\s\S])*?)\1/g`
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
  const { trigger = /(["'`])\s*:css-?(?<name>\S+)?:\s((?:\\[\s\S]|(?!\\|\1)[\s\S])*?)\1/g, classPrefix = "css-", hashFn = hash, keepUnknown = true, alwaysHash = false } = options;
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

  // Normalize literal trigger strings once; regular expressions are used as-is.
  const literalTrigger = typeof trigger === "string";
  const guardEscapedOpening = options.trigger === undefined || literalTrigger;
  const regexp = literalTrigger ? new RegExp(`(["'\`])\\s*${escapeRegExp(trigger)}\\s((?:\\\\[\\s\\S]|(?!\\\\|\\1)[\\s\\S])*?)\\1`, "g") : trigger;

  return {
    name: "@teacss/transformer-compile-class",
    enforce: "pre",
    async transform(s, id, { generator, tokens, invalidate }) {
      const moduleRequests = requestsOf(generator);
      const request = {};
      moduleRequests.set(id, request);
      try {
        const definitions = new Map<string, string>();

        for (const match of s.original.matchAll(regexp)) {
          const start = match.index!;
          if (guardEscapedOpening && isEscaped(s.original, start)) continue;
          const rawBody = match.length === 4 && match.groups ? match[3] : match[2];
          if (match[1] === "`" && hasTemplateExpressions(rawBody)) continue;
          const javascript = rawBody.includes("\\") && isJavaScriptLiteral(s.original, start, id);
          const decodedBody = javascript ? decodeJavaScriptLiteral(rawBody, match[1]) : rawBody;
          if (decodedBody == null) continue;
          const [literalBody, expressions] = !javascript && decodedBody.includes("{") && /^[^?#]*\.svelte(?:[?#]|$)/i.test(id) && isMarkupAttribute(s.original, start) ? takeSvelteExpressions(decodedBody) : [decodedBody, []];
          const expandedBody = expandVariantGroup(literalBody.trim());
          const bodyTokens = splitClassTokens(expandClassGroups(expandedBody));
          let body = bodyTokens.join(" ");

          const replacements = [];

          if (keepUnknown) {
            const result = await Promise.all(bodyTokens.map(async (i) => [i, !!(await generator.parseToken(i))] as const));
            const known: string[] = [];
            const unknown: string[] = [];
            for (const [token, matched] of result) (matched ? known : unknown).push(token);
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

          replacements.push(...expressions);
          const replacement = replacements.join(" ");
          s.overwrite(start + 1, start + match[0].length - 1, javascript ? encodeJavaScriptLiteral(replacement, match[1]) : replacement);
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
