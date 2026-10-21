import { readFileSync } from "node:fs";
import { prepareEasingStylesheet } from "@teacss/directives/internal/easing";
import { type BundleAsyncOptions, type CustomAtRules, composeVisitors, type TransformOptions, transform, type Visitor, type VisitorFunction } from "lightningcss";
import type { LightningCSSOptions } from "vite";

type RuleExitVisitor = Extract<Visitor<CustomAtRules>["RuleExit"], (...args: never[]) => unknown>;
type RuleVisitor = Extract<Visitor<CustomAtRules>["Rule"], (...args: never[]) => unknown>;
type DeclarationVisitor = Extract<Visitor<CustomAtRules>["Declaration"], (...args: never[]) => unknown>;
type Declaration = Parameters<Extract<Visitor<CustomAtRules>["Declaration"], (...args: never[]) => unknown>>[0];
type RecordValue = Record<string, unknown>;
type DeclarationBlock = { declarations: unknown[]; importantDeclarations: unknown[] };
type SourceRule = { type: string; value: RecordValue; key: string };
type BlockRepair = { before: Declaration[]; after: Declaration[]; field: keyof DeclarationBlock; block: number };
type NativeOptions = BundleAsyncOptions<CustomAtRules> & Partial<Pick<TransformOptions<CustomAtRules>, "code">>;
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

function sourceRepairs(filename: string, options: LightningCSSOptions, compiledSource?: string): Map<string, BlockRepair[]> {
  const repairs = new Map<string, BlockRepair[]>();
  // Only the native read boundary proves preprocessor output. A standalone
  // bundle using LC's default filesystem resolver can still prove plain CSS.
  if (compiledSource === undefined && !/\.css$/i.test(filename)) return repairs;
  const source = compiledSource ?? readFileSync(filename, "utf8");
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
export function createEasingImportVisitor(options: LightningCSSOptions, requireSourceBoundary = false, guarded: (filename: string) => boolean = () => false): NonNullable<LightningCSSOptions["visitor"]> {
  const guard: VisitorFunction<CustomAtRules> = function (this: NativeOptions | undefined, context) {
    // Rule and Declaration callbacks make Lightning CSS serialize every node into JS. A file the caller
    // already guarded, with no imports to read, has nothing to repair, so it gets only the user's visitor.
    if (this && guarded(this.filename)) return typeof options.visitor === "function" ? options.visitor.call(this, context) : (options.visitor ?? {});
    // LC's Node wrapper calls options.visitor(context) before parsing. Its
    // receiver exposes Vite's final resolver, after the host has installed it.
    // Fail explicitly if that boundary changes instead of silently losing Sass.
    function assertBoundary(native: NativeOptions | undefined) {
      if (requireSourceBoundary && typeof native?.resolver?.read !== "function" && !(native?.code instanceof Uint8Array)) {
        throw new Error("TeaCSS requires the Lightning CSS visitor factory to expose native source input before parsing.");
      }
    }
    assertBoundary(this);
    const user = typeof options.visitor === "function" ? options.visitor.call(this, context) : options.visitor;
    assertBoundary(this);
    const compiledSources = new Map<string, string>();
    // TeaCSS's final generated-CSS pass uses transform(), not bundleAsync().
    if (this?.code) compiledSources.set(this.filename, Buffer.from(this.code).toString());
    const resolver = this?.resolver;
    const read = resolver?.read;
    if (this && resolver && read) {
      this.resolver = {
        ...resolver,
        resolve: resolver.resolve?.bind(resolver),
        async read(filename) {
          const source = await read.call(resolver, filename);
          compiledSources.set(filename, source);
          return source;
        },
      };
    }
    // Let LC dispatch both function and mapped visitor forms. Calling each
    // dispatcher once avoids re-entering the provenance cursor on replacements.
    const dispatch = composeVisitors([{ Rule() {}, RuleExit() {}, Declaration() {} }, user ?? {}]) as Visitor<CustomAtRules>;
    let sources: string[] = [];
    const nativeOptions = this;
    let sourceOptions = options;
    let authoritativeStylesheet = false;
    const ruleScopes: { authoritative: boolean; exits: number }[] = [];
    const repairs = new Map<number, Map<string, BlockRepair[]>>();
    let pending: { before: Declaration; after: Declaration }[] = [];

    function changesFor(rule: SourceRule): BlockRepair[] | undefined {
      if (!record(rule.value.loc)) return;
      const sourceIndex = rule.value.loc.source_index;
      if (typeof sourceIndex !== "number") return;
      const compiledSource = compiledSources.get(sources[sourceIndex]);
      if (requireSourceBoundary && compiledSource === undefined) {
        throw new Error(`TeaCSS did not capture Lightning CSS input for ${sources[sourceIndex]}. The native source boundary is incompatible.`);
      }
      // Root files cannot prove virtual/transformed/preprocessed input. Exact
      // text captured from Vite's resolver can, including the compiled entry.
      if (sourceIndex === 0 && compiledSource === undefined) return;
      let source = repairs.get(sourceIndex);
      if (!source) {
        source = sourceRepairs(sources[sourceIndex], sourceOptions, compiledSource);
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
        // Every import shares the native entry's parser mode. Prefer the actual
        // call options, including changes made by the user's factory.
        const modules = /\.module\.(css|less|sass|scss|styl|stylus|pcss|postcss|sss)(?:$|\?)/.test(sources[0]);
        sourceOptions = nativeOptions ? { ...nativeOptions, cssModules: nativeOptions.cssModules ?? false } : { ...options, cssModules: modules ? (options.cssModules ?? true) : false };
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
