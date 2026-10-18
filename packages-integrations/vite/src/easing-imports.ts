import { readFileSync } from "node:fs";
import { prepareEasingStylesheet } from "@teacss/directives/internal/easing";
import { type CustomAtRules, composeVisitors, transform, type Visitor, type VisitorFunction } from "lightningcss";
import type { LightningCSSOptions } from "vite";

type RuleExitVisitor = Extract<Visitor<CustomAtRules>["RuleExit"], (...args: never[]) => unknown>;
type RuleVisitor = Extract<Visitor<CustomAtRules>["Rule"], (...args: never[]) => unknown>;
type DeclarationVisitor = Extract<Visitor<CustomAtRules>["Declaration"], (...args: never[]) => unknown>;
type Declaration = Parameters<Extract<Visitor<CustomAtRules>["Declaration"], (...args: never[]) => unknown>>[0];
type RecordValue = Record<string, unknown>;
type DeclarationBlock = { declarations: unknown[]; importantDeclarations: unknown[] };
type SourceRule = { type: string; value: RecordValue; key: string };
type BlockRepair = { before: Declaration[]; after: Declaration[]; field: keyof DeclarationBlock; block: number };
const easingProperties = new Set(["animation", "animation-timing-function", "transition", "transition-timing-function"]);

function record(value: unknown): value is RecordValue {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function sourceRule(value: unknown): SourceRule | undefined {
  if (!record(value) || typeof value.type !== "string" || !record(value.value) || !record(value.value.loc)) return;
  const { line, column } = value.value.loc;
  if (typeof line !== "number" || typeof column !== "number" || typeof value.value.loc.source_index !== "number") return;
  return { type: value.type, value: value.value, key: `${value.type}:${line}:${column}` };
}

function collectRules(value: unknown, result: SourceRule[] = []): SourceRule[] {
  if (Array.isArray(value)) {
    for (const child of value) collectRules(child, result);
  } else if (record(value)) {
    const rule = sourceRule(value);
    if (rule) result.push(rule);
    for (const child of Object.values(value)) collectRules(child, result);
  }
  return result;
}

// Nested rules receive their own Rule callback and source location. Keyframe
// declaration blocks have no location, so keep them with their owning rule.
function declarationBlocks(value: unknown, result: DeclarationBlock[] = []): DeclarationBlock[] {
  if (Array.isArray(value)) {
    for (const child of value) declarationBlocks(child, result);
  } else if (record(value)) {
    if (sourceRule(value)) return result;
    if (Array.isArray(value.declarations) && Array.isArray(value.importantDeclarations)) {
      result.push(value as DeclarationBlock);
    } else {
      for (const child of Object.values(value)) declarationBlocks(child, result);
    }
  }
  return result;
}

function easingDeclaration(value: unknown): value is Declaration {
  return record(value) && typeof value.property === "string" && easingProperties.has(value.property);
}

function equal(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

function parseRules(source: string, filename: string, options: LightningCSSOptions): SourceRule[] {
  let rules: SourceRule[] = [];
  transform({
    ...options,
    filename,
    code: Buffer.from(source),
    minify: false,
    sourceMap: false,
    visitor: {
      StyleSheet(stylesheet) {
        rules = collectRules(stylesheet.rules);
      },
    },
  });
  return rules;
}

function sourceRepairs(filename: string, options: LightningCSSOptions): Map<string, BlockRepair[]> {
  const repairs = new Map<string, BlockRepair[]>();
  // Vite can preprocess other extensions inside its resolver. Their original
  // text does not prove the declarations or locations in the parsed CSS.
  if (!/\.css$/i.test(filename)) return repairs;
  const source = readFileSync(filename, "utf8");
  const guarded = prepareEasingStylesheet(source);
  if (source === guarded) return repairs;
  const before = parseRules(source, filename, options);
  const after = parseRules(guarded, filename, options);
  if (before.length !== after.length) return repairs;
  for (let index = 0; index < before.length; index++) {
    const original = before[index];
    const changed = after[index];
    if (original.type !== changed.type) continue;
    const originalBlocks = declarationBlocks(original.value);
    const changedBlocks = declarationBlocks(changed.value);
    if (originalBlocks.length !== changedBlocks.length) continue;
    const changes: BlockRepair[] = [];
    for (let block = 0; block < originalBlocks.length; block++) {
      for (const field of ["declarations", "importantDeclarations"] as const) {
        const originalDeclarations = originalBlocks[block][field].filter(easingDeclaration);
        const changedDeclarations = changedBlocks[block][field].filter(easingDeclaration);
        if (originalDeclarations.length === changedDeclarations.length && !equal(originalDeclarations, changedDeclarations)) {
          changes.push({ before: originalDeclarations, after: changedDeclarations, block, field });
        }
      }
    }
    if (changes.length) repairs.set(original.key, changes);
  }
  return repairs;
}

/**
 * Native Vite imports bypass transform hooks. Recover only proven easing deltas
 * using the bundled rules' original file/position before LC minification. Native
 * imports, module identities, URL provenance and source maps remain host-owned.
 */
export function createEasingImportVisitor(options: LightningCSSOptions): NonNullable<LightningCSSOptions["visitor"]> {
  const guard: VisitorFunction<CustomAtRules> = (context) => {
    const user = typeof options.visitor === "function" ? options.visitor(context) : options.visitor;
    // Let LC dispatch both function and mapped visitor forms. Calling each
    // dispatcher once avoids re-entering the provenance cursor on replacements.
    const dispatch = composeVisitors([{ Rule() {}, RuleExit() {}, Declaration() {} }, user ?? {}]) as Visitor<CustomAtRules>;
    let sources: string[] = [];
    let sourceOptions = options;
    let authoritativeStylesheet = false;
    const ruleScopes: { authoritative: boolean; exits: number }[] = [];
    const repairs = new Map<number, Map<string, BlockRepair[]>>();
    let pending: { before: Declaration; after: Declaration }[] = [];

    function changesFor(rule: SourceRule): BlockRepair[] | undefined {
      if (!record(rule.value.loc)) return;
      const sourceIndex = rule.value.loc.source_index;
      // The entry was already guarded by TeaCSS's source hook. Reading its
      // file would also miss virtual input and transformations by other plugins.
      if (typeof sourceIndex !== "number" || sourceIndex === 0) return;
      let source = repairs.get(sourceIndex);
      if (!source) {
        source = sourceRepairs(sources[sourceIndex], sourceOptions);
        repairs.set(sourceIndex, source);
      }
      return source.get(rule.key);
    }

    function repairArgument(rule: SourceRule): void {
      const changes = changesFor(rule);
      if (!changes) return;
      const blocks = declarationBlocks(rule.value);
      for (const repair of changes) {
        const declarations = blocks[repair.block]?.[repair.field];
        if (!declarations || !equal(declarations.filter(easingDeclaration), repair.before)) continue;
        let index = 0;
        for (let declaration = 0; declaration < declarations.length; declaration++) {
          if (easingDeclaration(declarations[declaration])) declarations[declaration] = repair.after[index++];
        }
      }
    }

    return {
      ...user,
      StyleSheet(stylesheet) {
        sources = stylesheet.sources;
        // Vite enables CSS Modules for the entry, and LC applies that parser
        // mode to every bundled import, regardless of each import's filename.
        const modules = /\.module\.(css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/.test(sources[0]);
        sourceOptions = { ...options, cssModules: modules ? (options.cssModules ?? true) : false };
        if (!user?.StyleSheet) return;
        // Visitors receive a JS copy of the native AST. Prepare the user's
        // input without returning the entire tree through LC's serializer.
        for (const rule of collectRules(stylesheet.rules)) repairArgument(rule);
        const replacement = user.StyleSheet(stylesheet);
        authoritativeStylesheet = !!replacement;
        return replacement;
      },
      Rule(rule) {
        pending = [];
        const authoritative = authoritativeStylesheet || ruleScopes.at(-1)?.authoritative === true;
        ruleScopes.push({ authoritative, exits: 1 });
        const original = sourceRule(rule);
        const changes = !authoritative && original ? changesFor(original) : undefined;
        if (original && changes) {
          const blocks = declarationBlocks(original.value);
          // LC visits each block's important declarations before ordinary ones.
          // Preserve duplicate calculations/literals even when their ASTs match.
          for (let block = 0; block < blocks.length; block++) {
            for (const field of ["importantDeclarations", "declarations"] as const) {
              const declarations = blocks[block][field].filter(easingDeclaration);
              const repair = changes.find((change) => change.block === block && change.field === field && equal(declarations, change.before));
              for (let index = 0; index < declarations.length; index++) {
                pending.push({ before: declarations[index], after: repair?.after[index] ?? declarations[index] });
              }
            }
          }
        }
        if (!user?.Rule) return;
        if (!authoritative) {
          for (const descendant of collectRules(rule)) repairArgument(descendant);
        }
        const replacement = (dispatch.Rule as RuleVisitor)(rule);
        if (replacement) {
          pending = [];
          const scope = ruleScopes[ruleScopes.length - 1];
          scope.authoritative = true;
          scope.exits = Array.isArray(replacement) ? replacement.length : 1;
          // An empty replacement has no RuleExit; arrays exit once per item.
          if (scope.exits === 0) ruleScopes.pop();
        }
        return replacement;
      },
      RuleExit(rule) {
        const scope = ruleScopes.at(-1);
        if (scope && --scope.exits === 0) ruleScopes.pop();
        return (dispatch.RuleExit as RuleExitVisitor)(rule);
      },
      Declaration(declaration) {
        let corrected = declaration;
        if (easingDeclaration(declaration)) {
          const change = pending.shift();
          if (change && equal(declaration, change.before)) corrected = change.after;
          else pending = [];
        }
        const replacement = (dispatch.Declaration as DeclarationVisitor)(corrected);
        if (replacement) return replacement;
        if (!equal(declaration, corrected)) return corrected;
      },
    };
  };
  return guard;
}
