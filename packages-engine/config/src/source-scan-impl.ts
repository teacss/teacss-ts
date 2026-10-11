import { AsyncLocalStorage } from "node:async_hooks";
import * as nativeFs from "node:fs";
import * as path from "node:path";
import picomatch from "picomatch";
import { type FileSystemAdapter, glob, isDynamicPattern } from "tinyglobby";

/** @internal Filename enumeration shared by TeaCSS integrations. */
export interface SourceScanOptions {
  cwd: string;
  ignore?: readonly string[];
  expandDirectories: boolean;
}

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

// The injected filesystem is private to this module's tests, absent from the integration export.
export async function scanSourceFiles(patterns: readonly string[], options: SourceScanOptions, filesystem?: ScanFileSystem): Promise<string[]> {
  const fs = { ...nativeFs, ...filesystem };
  const cwd = path.resolve(options.cwd);
  const roots = new Set<string>();
  const leaves = new Set<string>();
  const ancestors = new Map<string, Set<string>>();
  const links = new Map<string, Promise<string | undefined>>();
  const realpath = (name: string) => {
    let result = links.get(name);
    if (!result) {
      result = new Promise<string | undefined>((done) => fs.realpath(name, (error, value) => done(error ? undefined : value)));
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
  const route = new AsyncLocalStorage<{ targets: readonly string[]; ancestor?: { directory: string; children: Set<string> } }>();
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
    if (permitted(name)) return fs.readdir(directory, readOptions, callback);
    const ancestor = route.getStore()?.ancestor;
    const children = ancestor?.directory === name ? ancestor.children : ancestors.get(name);
    if (!children?.size) return callback(null, []);
    void ancestorEntries(name, children).then(
      (entries) => callback(null, entries),
      (error) => callback(error, []),
    );
  };
  const resolveLink = (filename: string, callback: (error: NodeJS.ErrnoException | null, target: string) => void) => {
    const current = route.getStore();
    const targets = current?.targets ?? [];
    const followed = permitted(path.resolve(filename));
    const children = ancestors.get(path.resolve(filename));
    fs.realpath(filename, (error, target) => {
      // fdir applies exclusions inside this callback before entering a target.
      // Keep its permission on that route, never on concurrent ancestor walks.
      route.run(
        {
          targets: !error && followed ? [...targets, path.resolve(target)] : targets,
          // A failed planning realpath can recover here without granting the whole target.
          ancestor: !error && children ? { directory: path.resolve(target), children } : current?.ancestor,
        },
        callback,
        error,
        target,
      );
    });
  };
  try {
    return await glob(patterns, { ...options, absolute: true, fs: { ...fs, readdir: readdir as typeof nativeFs.readdir, realpath: resolveLink as typeof nativeFs.realpath } });
  } finally {
    route.disable();
  }
}
