import { SKIP_END_COMMENT, SKIP_START_COMMENT, type UnmatchedTokenDiagnostic } from "@teacss/core";
import { applyTransformerPipeline, type createContext } from "@teacss/runtime";
import type { FileEntryItem } from "./types";

type CliContext = ReturnType<typeof createContext>;
const MAX_TRANSFORM_STABILIZATION_PASSES = 64;
const SKIP_COMMENT_MATCHER = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");

export interface PreparedFileEntry {
  cacheRevision: number;
  input: string;
  shouldRewrite: boolean;
  sourceCode: string;
  tokens: Set<string>;
  transformedCode?: string;
  unmatched: readonly UnmatchedTokenDiagnostic[];
}

type PreparedFileInput = Omit<PreparedFileEntry, "tokens" | "unmatched">;

export interface FileEntryCacheState {
  context?: CliContext;
  disposeInvalidation?: () => void;
  entries: Set<FileEntryItem>;
  initialized: boolean;
  invalidated: boolean;
  tokenEpoch: number;
}

function stripSkippedCode(code: string) {
  if (!code.includes(SKIP_START_COMMENT) || !code.includes(SKIP_END_COMMENT)) return code;
  return code.replace(SKIP_COMMENT_MATCHER, "");
}

function cachedFileInput(source: FileEntryItem): PreparedFileInput | undefined {
  if (source.processedCode !== source.code || source.input === undefined) return;
  return {
    cacheRevision: source.cacheRevision ?? 0,
    input: source.input,
    shouldRewrite: source.rewrite && Boolean(source.transformedCode) && source.rewrittenCode !== source.transformedCode,
    sourceCode: source.processedCode,
    transformedCode: source.transformedCode,
  };
}

function isPreparedCurrent(source: FileEntryItem, prepared: PreparedFileInput | PreparedFileEntry) {
  return source.code === prepared.sourceCode && source.processedCode === prepared.sourceCode && (source.cacheRevision ?? 0) === prepared.cacheRevision && source.input === prepared.input && source.transformedCode === prepared.transformedCode;
}

export function createFileEntryCacheState(): FileEntryCacheState {
  return { entries: new Set(), initialized: false, invalidated: false, tokenEpoch: 0 };
}

export function invalidateFileEntry(source: FileEntryItem) {
  source.cacheRevision = (source.cacheRevision ?? 0) + 1;
  source.processedCode = undefined;
  source.input = undefined;
  source.tokenEpoch = undefined;
  source.tokens = undefined;
  source.transformedCode = undefined;
}

export function canRewriteFileEntry(source: FileEntryItem, prepared: PreparedFileEntry) {
  return Boolean(prepared.shouldRewrite && prepared.transformedCode && isPreparedCurrent(source, prepared));
}

export function markFileEntryRewritten(source: FileEntryItem, prepared: PreparedFileEntry) {
  if (canRewriteFileEntry(source, prepared)) source.rewrittenCode = prepared.transformedCode;
}

function prepareFileInput(ctx: CliContext, source: FileEntryItem): PreparedFileInput | Promise<PreparedFileInput> {
  const cached = cachedFileInput(source);
  if (cached) return cached;

  return transformFileInput(ctx, source);
}

async function transformFileInput(ctx: CliContext, source: FileEntryItem): Promise<PreparedFileInput> {
  const code = source.code;
  const revision = source.cacheRevision ?? 0;
  const transformsResult = await applyTransformerPipeline(ctx, code, source.id);
  const transformedCode = transformsResult?.code;
  const input = stripSkippedCode(transformedCode || code);

  const isCurrent = source.code === code && (source.cacheRevision ?? 0) === revision;
  if (isCurrent) {
    source.processedCode = code;
    source.input = input;
    source.tokenEpoch = undefined;
    source.tokens = undefined;
    source.transformedCode = transformedCode;
  }

  return {
    cacheRevision: revision,
    input,
    shouldRewrite: isCurrent && source.rewrite && Boolean(transformedCode) && source.rewrittenCode !== transformedCode,
    sourceCode: code,
    transformedCode,
  };
}

async function matchFileInput(ctx: CliContext, source: FileEntryItem, prepared: PreparedFileInput, tokenEpoch: number): Promise<PreparedFileEntry> {
  if (isPreparedCurrent(source, prepared) && source.tokens !== undefined && source.tokenEpoch === tokenEpoch) {
    return { ...prepared, tokens: source.tokens, unmatched: source.unmatched ?? [] };
  }

  let tokens = new Set<string>();
  let unmatched: readonly UnmatchedTokenDiagnostic[] = [];
  if (prepared.input && !source.id.endsWith(".css")) {
    const result = await ctx.generator.generate(prepared.input, {
      preflights: false,
      safelist: false,
      minify: true,
      id: source.id,
    });
    tokens = result.matched;
    unmatched = result.diagnostics.unmatched;
  }

  if (isPreparedCurrent(source, prepared)) {
    source.tokenEpoch = tokenEpoch;
    source.tokens = tokens;
    source.unmatched = unmatched;
  }
  return { ...prepared, tokens, unmatched };
}

export async function prepareFileEntry(ctx: CliContext, source: FileEntryItem): Promise<PreparedFileEntry> {
  return await matchFileInput(ctx, source, await prepareFileInput(ctx, source), 0);
}

function bindInvalidationState(ctx: CliContext, state: FileEntryCacheState) {
  if (state.context === ctx) return;
  const replacesContext = state.context !== undefined;
  state.disposeInvalidation?.();
  state.context = ctx;
  state.initialized = false;
  state.invalidated = replacesContext;
  state.disposeInvalidation = ctx.onInvalidate(() => {
    state.invalidated = true;
  });
}

async function prepareInputWave(ctx: CliContext, sources: readonly FileEntryItem[]) {
  try {
    return await Promise.all(sources.map((source) => prepareFileInput(ctx, source)));
  } catch (error) {
    // A rejected wave may already have committed other sources. Roll the whole
    // wave back so a retry cannot reuse a partial transformer-state snapshot.
    for (const source of sources) invalidateFileEntry(source);
    throw error;
  }
}

export async function prepareFileEntries(ctx: CliContext, sources: readonly FileEntryItem[], state: FileEntryCacheState): Promise<Map<FileEntryItem, PreparedFileEntry>> {
  bindInvalidationState(ctx, state);
  const nextEntries = new Set(sources);
  const uniqueSources = nextEntries.size === sources.length ? sources : [...nextEntries];
  let removedEntry = false;
  if (state.initialized) {
    for (const entry of state.entries) {
      if (nextEntries.has(entry)) continue;
      removedEntry = true;
      break;
    }
  }
  const invalidatedBeforeWave = state.invalidated;
  if (removedEntry || invalidatedBeforeWave) {
    for (const source of uniqueSources) invalidateFileEntry(source);
  }

  let inputs: PreparedFileInput[] = [];
  let transformGraphChanged = false;
  for (let pass = 1; pass <= MAX_TRANSFORM_STABILIZATION_PASSES; pass++) {
    state.invalidated = false;
    try {
      inputs = await prepareInputWave(ctx, uniqueSources);
    } catch (error) {
      state.entries = new Set();
      state.initialized = false;
      throw error;
    }
    if (!state.invalidated) break;
    transformGraphChanged = true;
    for (const source of uniqueSources) invalidateFileEntry(source);
    if (pass === MAX_TRANSFORM_STABILIZATION_PASSES) {
      state.entries = new Set();
      state.initialized = false;
      throw new Error(`CLI transformer state did not stabilize after ${MAX_TRANSFORM_STABILIZATION_PASSES} passes`);
    }
  }

  if (!state.initialized || removedEntry || invalidatedBeforeWave || transformGraphChanged) state.tokenEpoch++;
  state.entries = nextEntries;
  state.initialized = true;

  const prepared = new Map<FileEntryItem, PreparedFileEntry>();
  for (let index = 0; index < inputs.length; index++) {
    const source = uniqueSources[index]!;
    prepared.set(source, await matchFileInput(ctx, source, inputs[index]!, state.tokenEpoch));
  }
  return prepared;
}

export async function releaseRemovedFileEntries(ctx: CliContext, previousIds: Iterable<string>, nextIds: Iterable<string>) {
  const retained = new Set(nextIds);
  await Promise.all([...new Set(previousIds)].filter((id) => !retained.has(id)).map((id) => ctx.extract("", id)));
}
