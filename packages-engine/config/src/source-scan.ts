import { lstatSync, readFileSync, readlinkSync, type Stats, statSync } from "node:fs";
import { join, relative, resolve, sep } from "node:path";
import { observeSourceFiles, type SourceScanOptions, type SourceSymlinkRoute, scanSourceFiles as scan, sourceAncestors, sourcePrefix } from "./source-scan-impl";

export type { SourceScanOptions, SourceSymlinkRoute };

/** @internal Shared filename enumeration for TeaCSS integrations. */
export function scanSourceFiles(patterns: readonly string[], options: SourceScanOptions): Promise<string[]> {
  return scan(patterns, options);
}

export interface SourceDeclarationIntent {
  readonly base: string;
  readonly patterns: readonly string[];
  readonly ignore: readonly string[];
  readonly inlined: readonly string[];
}

export interface SourceDeclarationSnapshot extends SourceDeclarationIntent {
  readonly status: "read";
  readonly members: readonly { path: string; contents: string }[];
  readonly routes: readonly SourceSymlinkRoute[];
  readonly signature: string;
}

export interface SourceDeclarationFailure extends SourceDeclarationIntent {
  readonly status: "failed";
  readonly operation: "enumerate" | "read";
  readonly path?: string;
  readonly cause: unknown;
  readonly routes: readonly SourceSymlinkRoute[];
  readonly signature: string;
}

export type SourceDeclarationAttempt = SourceDeclarationSnapshot | SourceDeclarationFailure;

export interface SourceDeclarationState {
  consumed: SourceDeclarationSnapshot | undefined;
  readonly attempted: SourceDeclarationAttempt | undefined;
  readonly recovered: boolean;
}

const declarationKey = Symbol.for("@teacss/config/source-declarations");

export function sourceDeclarationStateOf(result: object): SourceDeclarationState | undefined {
  return (result as { [declarationKey]?: SourceDeclarationState })[declarationKey];
}

export function sourceDeclarationsOf(result: object): SourceDeclarationSnapshot | undefined {
  return sourceDeclarationStateOf(result)?.consumed;
}

export function attachSourceDeclarations<T extends object>(result: T, snapshot: SourceDeclarationSnapshot | undefined): T {
  Object.defineProperty(result, declarationKey, { value: { consumed: snapshot, attempted: snapshot, recovered: false }, configurable: true });
  return result;
}

export function copySourceDeclarations<T extends object>(result: T, source: object): T {
  const state = sourceDeclarationStateOf(source);
  if (state) Object.defineProperty(result, declarationKey, { value: state, configurable: true });
  return result;
}

export function recoverSourceDeclarations<T extends object>(result: T, source: object | undefined, attempted: SourceDeclarationAttempt | undefined): T {
  Object.defineProperty(result, declarationKey, { value: { consumed: source && sourceDeclarationsOf(source), attempted, recovered: source !== undefined }, configurable: true });
  return result;
}

export function stageSourceDeclarations(result: object, consumed: SourceDeclarationSnapshot | undefined): SourceDeclarationState {
  const candidate = sourceDeclarationStateOf(result);
  const state = { consumed, attempted: candidate?.attempted, recovered: candidate?.recovered ?? false };
  Object.defineProperty(result, declarationKey, { value: state, configurable: true });
  return state;
}

function intentKey(intent: SourceDeclarationIntent): string {
  return JSON.stringify([intent.base, intent.patterns, intent.ignore, intent.inlined]);
}

export function sourceDeclarationIntentsOf(state: SourceDeclarationState | undefined): readonly SourceDeclarationAttempt[] {
  const intents = new Map<string, SourceDeclarationAttempt>();
  for (const attempt of [state?.consumed, state?.attempted]) if (attempt) intents.set(intentKey(attempt), attempt);
  return [...intents.values()];
}

export function sourceDeclarationMemberPaths(state: SourceDeclarationState | undefined): string[] {
  return [...new Set([state?.consumed, state?.attempted].flatMap((attempt) => (attempt?.status === "read" ? attempt.members.map((member) => member.path) : [])))];
}

export function sourceDeclarationWatchTargets(state: SourceDeclarationState | undefined): SourceWatchTarget[] {
  return [
    ...sourceDeclarationIntentsOf(state).flatMap(({ patterns, base }) => sourceWatchTargets(patterns, base)),
    ...sourceDeclarationMemberPaths(state).map((path): SourceWatchTarget => ({ kind: "exact", path })),
    ...[state?.consumed, state?.attempted].flatMap((attempt): SourceWatchTarget[] => [
      ...(attempt?.status === "failed" && attempt.operation === "read" && attempt.path ? [{ kind: "exact" as const, path: attempt.path }] : []),
      ...(attempt?.routes ?? []).map((route): SourceWatchTarget => ({ kind: route.status === "entered" ? "tree" : "exact", path: route.physical })),
    ]),
  ];
}

export function sourceDeclarationIntent(base: string, patterns: readonly string[], inlined: readonly string[], ignore: readonly string[] = []): SourceDeclarationIntent {
  return Object.freeze({ base, patterns: Object.freeze([...patterns]), ignore: Object.freeze([...ignore]), inlined: Object.freeze([...inlined]) });
}

export function sourceDeclarationSnapshot(base: string, patterns: readonly string[], inlined: readonly string[], members: SourceDeclarationSnapshot["members"], ignore: readonly string[] = [], routes: readonly SourceSymlinkRoute[] = []): SourceDeclarationSnapshot {
  return { ...sourceDeclarationIntent(base, patterns, inlined, ignore), status: "read", members, routes, signature: JSON.stringify([base, patterns, ignore, inlined, "read", members, routes]) };
}

/** A walk never enters these below an `@source` base, as teacss-rs walks it. */
const isSkippedName = (name: string) => name === "node_modules" || name.startsWith(".");

/** An `@source` whose base spells one of these reaches nothing; a `node_modules` it spells is walked. */
const skippedBelow = (base: string, target: string) =>
  relative(base, target)
    .split(sep)
    .some((name) => name !== ".." && name.startsWith("."));

function walkedSources(patterns: readonly string[], base: string): string[] {
  return patterns.filter((pattern) => {
    const prefix = sourcePrefix(pattern, base, false);
    return !prefix || !skippedBelow(base, prefix.literal ?? prefix.root);
  });
}

export async function observeSourceDeclarations(intent: SourceDeclarationIntent, overrides?: ReadonlyMap<string, string>): Promise<SourceDeclarationAttempt> {
  const routes: SourceSymlinkRoute[] = [];
  const sortedRoutes = () => routes.sort((a, b) => a.lexical.localeCompare(b.lexical) || a.physical.localeCompare(b.physical) || a.status.localeCompare(b.status));
  let operation: SourceDeclarationFailure["operation"] = "enumerate";
  let path: string | undefined;
  try {
    const enumeration = await observeSourceFiles(expandDirectorySources(walkedSources(intent.patterns, intent.base), intent.base), { cwd: intent.base, ignore: intent.ignore, expandDirectories: false, skipBelowBase: isSkippedName });
    routes.push(...enumeration.routes);
    if (enumeration.status === "failed") throw enumeration.cause;
    const files = enumeration.files.filter((file) => file.endsWith(".css") && !intent.inlined.includes(file)).sort();
    operation = "read";
    const members = files.map((file) => {
      path = file;
      return { path: file, contents: overrides?.get(file) ?? readFileSync(file, "utf8") };
    });
    return sourceDeclarationSnapshot(intent.base, intent.patterns, intent.inlined, members, intent.ignore, sortedRoutes());
  } catch (cause) {
    const error = cause as { name?: unknown; message?: unknown; code?: unknown } | null | undefined;
    const facts = [typeof cause, error?.name, error?.message ?? String(cause), error?.code];
    return { ...intent, status: "failed", operation, path, cause, routes: sortedRoutes(), signature: JSON.stringify([intentKey(intent), "failed", operation, path, facts, routes]) };
  }
}

export interface SourceDeclarationProbe {
  readonly attempts: readonly SourceDeclarationAttempt[];
  readonly signature: string;
}

export async function probeSourceDeclarations(state: SourceDeclarationState | undefined, baseline = false, previous?: SourceDeclarationProbe): Promise<SourceDeclarationProbe> {
  const intents = sourceDeclarationIntentsOf(state);
  const attempts = await Promise.all(
    intents.map((attempt) => {
      if (baseline) {
        if (attempt === state?.attempted) return attempt;
        const retained = previous?.attempts.find((candidate) => intentKey(candidate) === intentKey(attempt));
        if (retained) return retained;
      }
      return observeSourceDeclarations(attempt);
    }),
  );
  return { attempts, signature: JSON.stringify(attempts.map((attempt) => attempt.signature)) };
}

/** Native watchers can omit changes; probe only the already bounded declaration intents. */
export function createSourceDeclarationCheck(readState: () => SourceDeclarationState | undefined, onChange: (current: SourceDeclarationProbe) => Promise<void>, onError: (error: unknown) => void | Promise<void>) {
  let closed = false;
  let observed: SourceDeclarationProbe | undefined;
  let pending = Promise.resolve();
  let timer: ReturnType<typeof setTimeout>;

  function schedule() {
    timer = setTimeout(() => {
      pending = (async () => {
        const state = readState();
        const previous = observed ?? (await probeSourceDeclarations(state, true));
        const current = await probeSourceDeclarations(state);
        if (closed || state !== readState()) return;
        // A failed refresh must not retry until another declaration change.
        observed = current;
        if (current.signature !== previous.signature) await onChange(current);
      })()
        .catch(async (error) => {
          if (!closed) await onError(error);
        })
        .finally(() => {
          if (!closed) schedule();
        });
    }, 500);
  }

  function retire() {
    closed = true;
    clearTimeout(timer);
  }

  schedule();
  return {
    retire,
    async close() {
      retire();
      await pending;
    },
  };
}

export interface SourceWatchTarget {
  readonly kind: "exact" | "tree";
  readonly path: string;
}

export interface SourceWatchPlan {
  readonly directory: string;
  readonly recursive: boolean;
  readonly identity: string;
  readonly children: readonly string[];
}

export function sourceWatchTargets(patterns: readonly string[], base: string, expandDirectories = false): SourceWatchTarget[] {
  const walked = walkedSources(patterns, base);
  const directories = new Set(directorySources(walked, base).map(({ pattern }) => pattern));
  return walked.flatMap((pattern) => {
    const prefix = sourcePrefix(pattern, base, expandDirectories);
    return prefix ? [{ kind: prefix.literal && !directories.has(pattern) ? "exact" : "tree", path: prefix.literal ?? prefix.root }] : [];
  });
}

/** `patterns` with each path that names an existing directory read as every file under it, as teacss-rs reads it. */
export function expandDirectorySources(patterns: readonly string[], base: string): string[] {
  const directories = new Set(directorySources(patterns, base).map(({ pattern }) => pattern));
  return patterns.map((pattern) => (directories.has(pattern) ? `${pattern.replace(/\/+$/, "")}/**` : pattern));
}

export function directorySources(patterns: readonly string[], base: string): { pattern: string; directory: string }[] {
  return patterns.flatMap((pattern) => {
    const directory = sourcePrefix(pattern, base, false)?.literal;
    if (!directory) return [];
    try {
      return statSync(directory).isDirectory() ? [{ pattern, directory }] : [];
    } catch {
      return [];
    }
  });
}

export interface SourceWatchPlanning {
  readonly plans: readonly SourceWatchPlan[];
  readonly permissionErrors: readonly unknown[];
}

export function planSourceWatches(targets: readonly SourceWatchTarget[]): SourceWatchPlanning {
  const plans = new Map<string, SourceWatchPlan>();
  const permissionErrors: unknown[] = [];
  const identities = new Map<string, Stats | undefined>();
  const directoryStats = (directory: string): Stats | undefined => {
    if (identities.has(directory)) return identities.get(directory);
    let stats: Stats | undefined;
    try {
      const candidate = statSync(directory);
      if (candidate.isDirectory()) stats = candidate;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code === "EACCES") permissionErrors.push(error);
      else if (code !== "ENOENT" && code !== "ENOTDIR" && code !== "ELOOP") throw error;
    }
    identities.set(directory, stats);
    return stats;
  };
  const add = (directory: string, recursive: boolean, child?: string) => {
    const stats = directoryStats(directory);
    if (!stats) return;
    const identity = `${stats.dev}:${stats.ino}`;
    const key = `${recursive}:${identity}`;
    const previous = plans.get(key);
    plans.set(key, { directory: previous?.directory ?? directory, recursive, identity, children: child ? [...new Set([...(previous?.children ?? []), child])].sort() : [] });
  };
  const routes = targets.map((target) => ({ path: target.path, links: new Set<string>() }));
  const visited = new Set<string>();
  for (const target of targets) {
    if (target.kind === "tree") add(target.path, true);
  }
  for (const route of routes) {
    if (visited.has(route.path)) continue;
    visited.add(route.path);
    const ancestors = sourceAncestors(route.path);
    for (const { parent, name } of ancestors) {
      add(parent, false, name);
    }
    // A dangling alias still names its physical target. Keep that target's
    // shallow route so deleting and recreating it does not strand the watcher.
    for (const { parent, name } of ancestors.reverse()) {
      const component = join(parent, name);
      try {
        const stats = lstatSync(component);
        if (!stats.isSymbolicLink()) continue;
        const identity = `${stats.dev}:${stats.ino}`;
        if (route.links.has(identity)) break;
        routes.push({ path: resolve(parent, readlinkSync(component), relative(component, route.path)), links: new Set([...route.links, identity]) });
        break;
      } catch (error) {
        const code = (error as NodeJS.ErrnoException).code;
        if (code === "EACCES") {
          permissionErrors.push(error);
          break;
        }
        if (code !== "ENOENT" && code !== "ENOTDIR" && code !== "ELOOP") throw error;
      }
    }
  }
  return { plans: [...plans.values()], permissionErrors };
}

export function sourceWatchEventRelevant(plan: SourceWatchPlan, filename: string | Buffer | null): boolean {
  if (plan.recursive || filename === null) return true;
  const name = filename.toString().split(sep)[0].normalize("NFC").toLowerCase();
  // Events only prompt the authoritative scanner; equivalent native spellings
  // must not hide a creation on case-insensitive or decomposing filesystems.
  return plan.children.some((child) => child.normalize("NFC").toLowerCase() === name);
}

export { SourceWatchRegistry } from "./source-watch-registry";
