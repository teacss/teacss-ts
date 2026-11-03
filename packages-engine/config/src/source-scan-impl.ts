import { AsyncLocalStorage } from "node:async_hooks";
import * as nativeFs from "node:fs";
import * as path from "node:path";
import picomatch from "picomatch";
import { type FileSystemAdapter, glob, isDynamicPattern } from "tinyglobby";

/** @internal Filename enumeration shared by TeaCSS integrations. */
export interface SourceSymlinkRoute {
  readonly lexical: string;
  readonly physical: string;
  readonly status: "entered" | "unresolved";
}

export interface SourceScanOptions {
  cwd: string;
  ignore?: readonly string[];
  expandDirectories: boolean;
  /** Called for each directory under a pattern's base that could not be listed; its files are missing from the result. */
  onUnreadableDirectory?: (directory: string) => void;
  skipBelowBase?: (name: string) => boolean;
}

type TraversalLink = { lexical: string; physical: string; admitted: Set<string> };

type ScanFileSystem = FileSystemAdapter & Pick<Partial<typeof nativeFs>, "lstat"> & { realpathNative?: typeof nativeFs.realpath };
const unescape = (pattern: string) => pattern.replace(/\\(.)/gs, "$1");

// Only prefix planning is local. tinyglobby still owns normalization for matching.
export function sourcePrefix(pattern: string, cwd: string, expandDirectories: boolean, paths: Pick<typeof path, "parse" | "resolve"> = path): { root: string; literal?: string } | undefined {
  if (!pattern || (pattern[0] === "!" && pattern[1] !== "(")) return;
  let expanded = pattern.endsWith("/") ? pattern.slice(0, -1) : pattern;
  if (expandDirectories && !expanded.endsWith("*")) expanded += "/**";
  const anchor = paths.parse(expanded).root || paths.parse(unescape(expanded)).root;
  let normalized = path.posix.normalize(expanded);
  // POSIX normalization collapses the leading slash pair of a native UNC anchor.
  if ((anchor.startsWith("\\\\") || anchor.startsWith("//")) && !normalized.startsWith("//")) normalized = `/${normalized}`;
  const scanned = picomatch.scan(normalized, { parts: true }).parts;
  const parts = scanned?.length ? scanned : [normalized];
  const prefix: string[] = [];
  for (const part of parts.slice(0, -1)) {
    if (isDynamicPattern(part)) break;
    prefix.push(unescape(part));
  }
  return {
    root: paths.resolve(cwd, anchor || ".", prefix.join("/") || "."),
    literal: isDynamicPattern(normalized) ? undefined : paths.resolve(cwd, unescape(normalized)),
  };
}

export function sourceAncestors(root: string, paths: Pick<typeof path, "dirname" | "basename"> = path): { parent: string; name: string }[] {
  const ancestors: { parent: string; name: string }[] = [];
  for (let child = root; ; ) {
    const parent = paths.dirname(child);
    if (parent === child) return ancestors;
    ancestors.push({ parent, name: paths.basename(child) });
    child = parent;
  }
}

export type NativeSourceScanAttempt = { readonly status: "complete"; readonly files: readonly string[]; readonly routes: readonly SourceSymlinkRoute[] } | { readonly status: "failed"; readonly cause: unknown; readonly routes: readonly SourceSymlinkRoute[] };

type NativeSourceScanObservation = {
  routes: SourceSymlinkRoute[];
  failure: { cause: unknown } | undefined;
};

// The injected filesystem is private to this module's tests, absent from the integration export.
export function scanSourceFiles(patterns: readonly string[], options: SourceScanOptions, filesystem?: ScanFileSystem): Promise<string[]> {
  return runSourceScan(patterns, options, filesystem);
}

export async function observeSourceFiles(patterns: readonly string[], options: SourceScanOptions, filesystem?: ScanFileSystem): Promise<NativeSourceScanAttempt> {
  const observation: NativeSourceScanObservation = { routes: [], failure: undefined };
  try {
    const files = await runSourceScan(patterns, options, filesystem, observation);
    const routes = [...observation.routes];
    return observation.failure ? { status: "failed", cause: observation.failure.cause, routes } : { status: "complete", files, routes };
  } catch (cause) {
    return { status: "failed", cause: observation.failure?.cause ?? cause, routes: [...observation.routes] };
  }
}

function recordNativeFailure(observation: NativeSourceScanObservation | undefined, cause: NodeJS.ErrnoException | null): void {
  if (!observation || observation.failure || !cause || cause.code === "ENOENT" || cause.code === "ENOTDIR" || cause.code === "ELOOP") return;
  observation.failure = { cause };
}

async function runSourceScan(patterns: readonly string[], options: SourceScanOptions, filesystem?: ScanFileSystem, observation?: NativeSourceScanObservation): Promise<string[]> {
  const files = new Set<string>();
  for (const walk of sourceWalks(patterns, options)) {
    for (const file of await walkSources(walk, options, filesystem, observation)) files.add(file);
  }
  return [...files];
}

/**
 * tinyglobby matches every pattern against every file one walk reaches, so an include whose base
 * lies below another's through a name `skipBelowBase` accepts walks apart: entering that name for
 * it would let the other's wildcards match the files around it.
 */
function sourceWalks(patterns: readonly string[], options: SourceScanOptions): (readonly string[])[] {
  const { skipBelowBase } = options;
  if (!skipBelowBase) return [patterns];
  const cwd = path.resolve(options.cwd);
  const includes: { pattern: string; base: string }[] = [];
  const excludes: string[] = [];
  for (const pattern of patterns) {
    const prefix = sourcePrefix(pattern, cwd, options.expandDirectories);
    if (prefix) includes.push({ pattern, base: prefix.literal ?? prefix.root });
    else excludes.push(pattern);
  }
  const behindSkippedName = (outer: string, inner: string) => inner.startsWith(outer.endsWith(path.sep) ? outer : `${outer}${path.sep}`) && path.relative(outer, inner).split(path.sep).some(skipBelowBase);
  const walks: string[][] = [];
  let rest = includes;
  while (rest.length) {
    const outermost = rest.filter((inner) => !rest.some((outer) => behindSkippedName(outer.base, inner.base)));
    walks.push([...outermost.map(({ pattern }) => pattern), ...excludes]);
    rest = rest.filter((include) => !outermost.includes(include));
  }
  return walks;
}

async function walkSources(patterns: readonly string[], options: SourceScanOptions, filesystem?: ScanFileSystem, observation?: NativeSourceScanObservation): Promise<string[]> {
  const fs = { ...nativeFs, ...filesystem };
  const cwd = path.resolve(options.cwd);
  const roots = new Set<string>();
  const leaves = new Set<string>();
  const ancestors = new Map<string, Set<string>>();
  const links = new Map<string, Promise<string | undefined>>();
  const physicalAncestors = new Map<string, TraversalLink>();
  const realpath = (name: string) => {
    let result = links.get(name);
    if (!result) {
      result = new Promise<string | undefined>((done) =>
        fs.realpath(name, (error, value) => {
          if (observation && !error && name !== value) physicalAncestors.set(name, { lexical: name, physical: value, admitted: new Set() });
          done(error ? undefined : value);
        }),
      );
      links.set(name, result);
    }
    return result;
  };
  for (const pattern of patterns) {
    const prefix = sourcePrefix(pattern, cwd, options.expandDirectories);
    if (!prefix) continue;
    if (prefix.literal) leaves.add(prefix.literal);
    else roots.add(prefix.root);
  }
  if (!roots.size && !leaves.size) return [];
  for (const root of [...roots, ...leaves]) {
    for (const { parent, name } of sourceAncestors(root)) {
      // fdir enters links through their physical target, then resumes lexical child paths.
      for (const key of new Set([parent, await realpath(parent)])) {
        if (!key) continue;
        let children = ancestors.get(key);
        if (!children) ancestors.set(key, (children = new Set()));
        children.add(name);
      }
    }
  }
  const routeDirectories = new Set([...roots, ...[...roots, ...leaves].flatMap((root) => sourceAncestors(root).map(({ parent }) => parent))]);
  const directoryLinks = new Map<string, Promise<boolean>>();
  const isDirectoryLink = (filename: string) => {
    let pending = directoryLinks.get(filename);
    if (!pending) {
      pending = new Promise<boolean>((done) =>
        fs.lstat(filename, (error, value) => {
          if (error || !value.isSymbolicLink()) return done(false);
          fs.stat(filename, (error, target) => done(!error && target.isDirectory()));
        }),
      );
      directoryLinks.set(filename, pending);
    }
    return pending;
  };
  const route = new AsyncLocalStorage<{ targets: readonly string[]; ancestor?: { directory: string; children: Set<string> }; link?: TraversalLink }>();
  const permitted = (name: string) => [...roots, ...(route.getStore()?.targets ?? [])].some((root) => name === root || name.startsWith(root.endsWith(path.sep) ? root : `${root}${path.sep}`));
  const canonical = filesystem?.realpathNative ?? nativeFs.realpath.native;
  const parentEntries = new Map<string, Promise<nativeFs.Dirent[]>>();
  const nativeEntries = (directory: string) => {
    let result = parentEntries.get(directory);
    if (!result) {
      result = new Promise<nativeFs.Dirent[]>((resolve, reject) => fs.readdir(directory, { withFileTypes: true }, (error, entries) => (error ? reject(error) : resolve(entries))));
      parentEntries.set(directory, result);
    }
    return result;
  };
  const ancestorEntries = async (directory: string, children: Set<string>): Promise<nativeFs.Dirent[]> => {
    const fallback = async () => (await nativeEntries(directory)).filter((entry) => children.has(entry.name));
    // More than one child needs native sibling order, even when both are directories.
    if (children.size !== 1) return fallback();
    const name = [...children][0];
    const filename = path.join(directory, name);
    try {
      const value = await new Promise<nativeFs.Stats>((resolve, reject) => fs.lstat(filename, (error, stats) => (error ? reject(error) : resolve(stats))));
      // Symlink targets cannot supply the link name; files retain native sibling order.
      if (!value.isDirectory() || value.isSymbolicLink()) return fallback();
      // Unicode case and normalization cannot be established with an ASCII probe.
      if (!/^[\x20-\x7e]+$/.test(name) || !/[A-Za-z]/.test(name)) return fallback();
      const alternate = name.replace(/[A-Za-z]/g, (letter) => (letter === letter.toLowerCase() ? letter.toUpperCase() : letter.toLowerCase()));
      const nativePath = (filename: string) => new Promise<string>((resolve, reject) => canonical(filename, (error, result) => (error ? reject(error) : resolve(result))));
      const physical = await nativePath(filename);
      let actual = path.basename(physical);
      if (!/^[\x20-\x7e]+$/.test(actual) || actual.toLowerCase() !== name.toLowerCase()) return fallback();
      try {
        const alternativePhysical = await nativePath(path.join(directory, alternate));
        // Input-preserving canonical implementations succeed for both spellings on
        // case-insensitive volumes but return different paths. Read native names.
        if (alternativePhysical !== physical) return fallback();
      } catch (error) {
        // A distinct-case name absent beside a successful original lookup is the
        // ordinary case-sensitive case. Other errors cannot establish spelling.
        if ((error as NodeJS.ErrnoException).code !== "ENOENT" || actual !== name) return fallback();
        actual = name;
      }
      return [
        {
          name: actual,
          parentPath: directory,
          isFile: () => value.isFile(),
          isDirectory: () => value.isDirectory(),
          isSymbolicLink: () => value.isSymbolicLink(),
          isBlockDevice: () => value.isBlockDevice(),
          isCharacterDevice: () => value.isCharacterDevice(),
          isFIFO: () => value.isFIFO(),
          isSocket: () => value.isSocket(),
        },
      ];
    } catch {
      // Planning metadata must not remove a source the crawler could still enumerate.
      return fallback();
    }
  };
  const readdir = (directory: string, readOptions: { withFileTypes: true }, callback: (error: NodeJS.ErrnoException | null, entries: nativeFs.Dirent[]) => void) => {
    const name = path.resolve(directory);
    if (permitted(name)) {
      let link = route.getStore()?.link;
      if (!link && observation) {
        const ancestor = [...physicalAncestors.keys()].filter((parent) => name.startsWith(`${parent}${path.sep}`)).sort((a, b) => b.length - a.length)[0];
        if (ancestor) link = physicalAncestors.get(ancestor);
      }
      if (link && observation) {
        const physical = name === link.physical ? name : path.resolve(link.physical, path.relative(link.lexical, name));
        if (![...link.admitted].some((root) => physical === root || physical.startsWith(`${root}${path.sep}`))) {
          link.admitted.add(physical);
          observation.routes.push({ lexical: name === link.physical ? link.lexical : name, physical, status: "entered" });
        }
      }
      return fs.readdir(directory, readOptions, (error, entries) => {
        recordNativeFailure(observation, error);
        if (error && error.code !== "ENOENT" && error.code !== "ENOTDIR") options.onUnreadableDirectory?.(name);
        const { skipBelowBase } = options;
        callback(error, entries && skipBelowBase ? entries.filter((entry) => !skipBelowBase(entry.name)) : entries);
      });
    }
    const ancestor = route.getStore()?.ancestor;
    const children = ancestor?.directory === name ? ancestor.children : ancestors.get(name);
    if (!children?.size) return callback(null, []);
    void ancestorEntries(name, children)
      .then(async (entries) => {
        return Promise.all(
          entries.map(async (entry) => {
            const filename = path.join(name, entry.name);
            if (!entry.isSymbolicLink() || roots.has(filename) || !ancestors.has(filename)) return entry;
            try {
              if (!(await isDirectoryLink(filename))) return entry;
              const descendants = [...routeDirectories].filter((directory) => directory.startsWith(`${filename}${path.sep}`));
              const target = await realpath(filename);
              if (!target) return entry;
              const nestedTargets = await Promise.all(descendants.map(async (directory) => ((await isDirectoryLink(directory)) ? realpath(directory) : undefined)));
              if (!nestedTargets.some((nested) => nested?.startsWith(`${target}${path.sep}`))) return entry;
              // Retain the innermost route link for fdir's source-subtree cycle check.
              return { ...entry, isDirectory: () => true, isSymbolicLink: () => false, isFile: () => false, isBlockDevice: () => entry.isBlockDevice(), isCharacterDevice: () => entry.isCharacterDevice(), isFIFO: () => entry.isFIFO(), isSocket: () => entry.isSocket() };
            } catch {
              return entry;
            }
          }),
        );
      })
      .then(
        (entries) => callback(null, entries),
        (error) => {
          recordNativeFailure(observation, error);
          callback(error, []);
        },
      );
  };
  const resolveLink = (filename: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
    const current = route.getStore();
    const targets = current?.targets ?? [];
    const followed = permitted(path.resolve(filename));
    const children = ancestors.get(path.resolve(filename));
    fs.realpath(filename, (error, target) => {
      recordNativeFailure(observation, error);
      if (observation && error && (error.code === "ENOENT" || error.code === "ENOTDIR" || error.code === "ELOOP")) {
        // Resolution failed before fdir's exclusion/cycle checks. This route only
        // permits shallow recovery sentinels, never recursive physical watching.
        return fs.readlink(filename, (readError, destination) => {
          if (!readError) observation.routes.push({ lexical: path.resolve(filename), physical: path.resolve(path.dirname(filename), destination), status: "unresolved" });
          callback(error, target);
        });
      }
      // fdir applies exclusions inside this callback before entering a target.
      // Keep its permission on that route, never on concurrent ancestor walks.
      route.run(
        {
          targets: !error && followed ? [...targets, path.resolve(target)] : targets,
          // A failed planning realpath can recover here without granting the whole target.
          link: !error ? { lexical: path.resolve(filename), physical: path.resolve(target), admitted: new Set() } : current?.link,
          ancestor: !error && children ? { directory: path.resolve(target), children } : current?.ancestor,
        },
        callback,
        error,
        target,
      );
    });
  };
  const stat = ((filename: nativeFs.PathLike, callback: (error: NodeJS.ErrnoException | null, value: nativeFs.Stats) => void) => {
    return fs.stat(filename, (error, value) => {
      recordNativeFailure(observation, error);
      callback(error, value);
    });
  }) as typeof nativeFs.stat;
  try {
    return await glob(patterns, { ...options, absolute: true, fs: { ...fs, stat, readdir: readdir as typeof nativeFs.readdir, realpath: resolveLink as typeof nativeFs.realpath } });
  } finally {
    route.disable();
  }
}
