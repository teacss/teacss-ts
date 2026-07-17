import { Buffer } from "node:buffer";
import { createHash, type Hash } from "node:crypto";
import type { Stats } from "node:fs";
import { accessSync, closeSync, constants, fstatSync, lstatSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export interface PresetTransformDiskCacheFacts {
  dependencies: string[];
  hasDynamicImport: boolean;
  hasNestedRequire: boolean;
  hasNonLiteralRequire: boolean;
  hasTopLevelAwait: boolean;
  hasTopLevelRequire: boolean;
}

export interface PresetTransformDiskCacheIdentity {
  filename: string;
  mode: string;
  source: string;
}

export interface PresetTransformDiskCacheValue {
  code: string;
  facts: PresetTransformDiskCacheFacts;
}

export interface PresetTransformDiskCache {
  read(identity: PresetTransformDiskCacheIdentity): PresetTransformDiskCacheValue | undefined;
  write(identity: PresetTransformDiskCacheIdentity, value: PresetTransformDiskCacheValue): void;
}

export interface PresetTransformDiskCacheSession {
  protectedSlotsByDirectory: Map<string, Set<number>>;
}

interface DiskPayload extends PresetTransformDiskCacheValue {
  checksum: string;
  fingerprint: string;
  key: string;
  schema: typeof CACHE_SCHEMA;
}

interface SlotPayload extends Partial<DiskPayload> {
  fingerprint: string;
  key: string;
  schema: typeof CACHE_SCHEMA;
}

type CacheSlotState = { kind: "blocked" | "empty" | "reusable" } | { kind: "payload"; payload: SlotPayload };

const CACHE_SCHEMA = "teacss-preset-transform-v3";
const CACHE_RELATIVE_DIRECTORY = [".cache", "teacss", "preset-transform"] as const;
const CACHE_SLOT_COUNT = 256;
const MAX_CACHE_ENTRY_BYTES = 512 * 1024;
const MAX_DEPENDENCIES = 4096;
const MAX_DEPENDENCY_BYTES = 16 * 1024;
const MAX_IMPLEMENTATION_FINGERPRINTS = 8;
const STALE_TEMPORARY_MS = 60_000;
const require = createRequire(import.meta.url);
const implementationFingerprints = new Map<string, string | undefined>();

function hashText(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

function updateFileHash(hash: Hash, file: string) {
  hash.update(readFileSync(file));
}

function runtimeVersion(): string {
  const nodeMajor = process.versions.node.split(".")[0] ?? process.versions.node;
  return typeof Bun === "undefined" ? `node:${nodeMajor}` : `bun:${Bun.version}:node:${nodeMajor}`;
}

function implementationFingerprint(implementationUrl: string): string | undefined {
  const runtime = runtimeVersion();
  const fingerprintKey = `${implementationUrl}\0${runtime}`;
  if (implementationFingerprints.has(fingerprintKey)) return implementationFingerprints.get(fingerprintKey);
  let fingerprint: string | undefined;
  try {
    const implementationFile = fileURLToPath(implementationUrl);
    const helperFile = fileURLToPath(import.meta.url);
    const configPackageFile = resolve(dirname(implementationFile), "../package.json");
    const configPackage = JSON.parse(readFileSync(configPackageFile, "utf8")) as { version?: unknown };
    const jitiPackageFile = require.resolve("jiti/package.json");
    const jitiPackageRoot = dirname(jitiPackageFile);
    const jitiPackage = JSON.parse(readFileSync(jitiPackageFile, "utf8")) as { version?: unknown };
    if (typeof configPackage.version !== "string" || typeof jitiPackage.version !== "string") throw new TypeError("Invalid package version");

    const hash = createHash("sha256");
    hash.update(`${CACHE_SCHEMA}\0@teacss/config:${configPackage.version}\0`);
    updateFileHash(hash, implementationFile);
    if (helperFile !== implementationFile) updateFileHash(hash, helperFile);
    hash.update(`\0jiti:${jitiPackage.version}\0`);
    updateFileHash(hash, join(jitiPackageRoot, "lib", "jiti.mjs"));
    updateFileHash(hash, join(jitiPackageRoot, "dist", "jiti.cjs"));
    hash.update("\0babel\0");
    updateFileHash(hash, join(jitiPackageRoot, "dist", "babel.cjs"));
    hash.update(`\0runtime:${runtime}`);
    fingerprint = hash.digest("hex");
  } catch {
    fingerprint = undefined;
  }
  if (implementationFingerprints.size >= MAX_IMPLEMENTATION_FINGERPRINTS) {
    const oldest = implementationFingerprints.keys().next().value;
    if (oldest !== undefined) implementationFingerprints.delete(oldest);
  }
  implementationFingerprints.set(fingerprintKey, fingerprint);
  return fingerprint;
}

function cacheDisabled(): boolean {
  return /^(?:0|false)$/i.test(process.env.TEACSS_PRESET_TRANSFORM_CACHE ?? "");
}

function isTrustedMetadata(metadata: Stats): boolean {
  if (process.platform === "win32") return true;
  const uid = process.getuid?.();
  return (uid === undefined || metadata.uid === uid) && (metadata.mode & 0o022) === 0;
}

function createTrustedDirectory(directory: string): boolean {
  try {
    try {
      mkdirSync(directory, { mode: 0o700 });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") return false;
    }
    const metadata = lstatSync(directory);
    return metadata.isDirectory() && isTrustedMetadata(metadata);
  } catch {
    return false;
  }
}

function cacheDirectory(entry: string): string | undefined {
  let directory = dirname(entry);
  while (true) {
    const nodeModules = join(directory, "node_modules");
    let nodeModulesMetadata: Stats | undefined;
    try {
      nodeModulesMetadata = lstatSync(nodeModules);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") return;
    }
    if (nodeModulesMetadata !== undefined) {
      if (!nodeModulesMetadata.isDirectory() || !isTrustedMetadata(nodeModulesMetadata)) return;
      try {
        let cache = nodeModules;
        for (const component of CACHE_RELATIVE_DIRECTORY) {
          cache = join(cache, component);
          if (!createTrustedDirectory(cache)) return;
        }
        accessSync(cache, constants.R_OK | constants.W_OK);
        return cache;
      } catch {
        return;
      }
    }

    const parent = dirname(directory);
    if (parent === directory) return;
    directory = parent;
  }
}

function cacheKey(fingerprint: string, identity: PresetTransformDiskCacheIdentity): string {
  return hashText(`${fingerprint}\0${identity.filename}\0${identity.mode}\0${hashText(identity.source)}`);
}

function probeSlot(key: string, probe: number): number {
  const start = Number.parseInt(key.slice(0, 2), 16) % CACHE_SLOT_COUNT;
  const step = Number.parseInt(key.slice(2, 4), 16) | 1;
  return (start + probe * step) % CACHE_SLOT_COUNT;
}

function cacheFile(directory: string, slot: number): string {
  return join(directory, `${slot.toString(16).padStart(2, "0")}.json`);
}

function canonicalPayload(fingerprint: string, key: string, code: string, facts: PresetTransformDiskCacheFacts): string {
  return JSON.stringify([fingerprint, key, code, facts.dependencies, facts.hasDynamicImport, facts.hasNestedRequire, facts.hasNonLiteralRequire, facts.hasTopLevelAwait, facts.hasTopLevelRequire]);
}

function validFactsBytes(value: unknown): number | undefined {
  if (!value || typeof value !== "object") return;
  const facts = value as Partial<PresetTransformDiskCacheFacts>;
  if (!Array.isArray(facts.dependencies) || facts.dependencies.length > MAX_DEPENDENCIES) return;
  let bytes = 0;
  for (const dependency of facts.dependencies) {
    if (typeof dependency !== "string") return;
    const dependencyBytes = Buffer.byteLength(dependency);
    if (dependencyBytes > MAX_DEPENDENCY_BYTES) return;
    bytes += dependencyBytes;
    if (bytes > MAX_CACHE_ENTRY_BYTES) return;
  }
  if (typeof facts.hasDynamicImport !== "boolean" || typeof facts.hasNestedRequire !== "boolean" || typeof facts.hasNonLiteralRequire !== "boolean" || typeof facts.hasTopLevelAwait !== "boolean" || typeof facts.hasTopLevelRequire !== "boolean") {
    return;
  }
  return bytes;
}

function validFacts(value: unknown): value is PresetTransformDiskCacheFacts {
  return validFactsBytes(value) !== undefined;
}

function readSlot(directory: string, slot: number, fingerprint: string): CacheSlotState {
  const file = cacheFile(directory, slot);
  try {
    const metadata = lstatSync(file);
    if (!metadata.isFile() || !isTrustedMetadata(metadata)) return { kind: "blocked" };
  } catch (error) {
    return { kind: (error as NodeJS.ErrnoException).code === "ENOENT" ? "empty" : "blocked" };
  }

  let fileDescriptor: number | undefined;
  try {
    fileDescriptor = openSync(file, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0));
  } catch (error) {
    return { kind: (error as NodeJS.ErrnoException).code === "ENOENT" ? "empty" : "blocked" };
  }

  try {
    const metadata = fstatSync(fileDescriptor);
    if (!metadata.isFile() || !isTrustedMetadata(metadata)) return { kind: "blocked" };
    if (metadata.size <= 0 || metadata.size > MAX_CACHE_ENTRY_BYTES) return { kind: "reusable" };
    let payload: unknown;
    try {
      payload = JSON.parse(readFileSync(fileDescriptor, "utf8"));
    } catch {
      return { kind: "reusable" };
    }
    if (!payload || typeof payload !== "object") return { kind: "reusable" };
    const candidate = payload as Partial<DiskPayload>;
    if (candidate.schema !== CACHE_SCHEMA || candidate.fingerprint !== fingerprint || !/^[0-9a-f]{64}$/.test(candidate.fingerprint) || typeof candidate.key !== "string" || !/^[0-9a-f]{64}$/.test(candidate.key)) return { kind: "reusable" };
    return { kind: "payload", payload: candidate as SlotPayload };
  } catch {
    return { kind: "blocked" };
  } finally {
    try {
      closeSync(fileDescriptor);
    } catch {}
  }
}

function readPayload(directory: string, fingerprint: string, key: string, protectedSlots: Set<number>): PresetTransformDiskCacheValue | undefined {
  for (let probe = 0; probe < CACHE_SLOT_COUNT; probe++) {
    const slot = probeSlot(key, probe);
    const state = readSlot(directory, slot, fingerprint);
    if (state.kind === "empty") return;
    if (state.kind !== "payload" || state.payload.key !== key) continue;
    const payload = state.payload;
    if (typeof payload.code !== "string" || !validFacts(payload.facts)) continue;
    if (payload.checksum !== hashText(canonicalPayload(fingerprint, key, payload.code, payload.facts))) continue;
    protectedSlots.add(slot);
    return { code: payload.code, facts: payload.facts };
  }
}

function findWriteSlot(directory: string, fingerprint: string, key: string, protectedSlots: ReadonlySet<number>): number | undefined {
  const states: Array<CacheSlotState | undefined> = new Array(CACHE_SLOT_COUNT);
  let reusable: number | undefined;
  for (let probe = 0; probe < CACHE_SLOT_COUNT; probe++) {
    const slot = probeSlot(key, probe);
    const state = readSlot(directory, slot, fingerprint);
    states[slot] = state;
    if (state.kind === "payload" && state.payload.key === key) return slot;
    if (state.kind === "reusable" && reusable === undefined) reusable = slot;
    if (state.kind === "empty") return reusable ?? slot;
  }
  if (reusable !== undefined) return reusable;

  const victimProbe = Number.parseInt(key.slice(4, 6), 16) % CACHE_SLOT_COUNT;
  for (let offset = 0; offset < CACHE_SLOT_COUNT; offset++) {
    const slot = probeSlot(key, (victimProbe + offset) % CACHE_SLOT_COUNT);
    if (states[slot]?.kind === "payload" && !protectedSlots.has(slot)) return slot;
  }
}

function writePayload(directory: string, fingerprint: string, key: string, value: PresetTransformDiskCacheValue, protectedSlots: ReadonlySet<number>): number | undefined {
  if (typeof value.code !== "string") return;
  const factsBytes = validFactsBytes(value.facts);
  if (factsBytes === undefined || Buffer.byteLength(value.code) + factsBytes > MAX_CACHE_ENTRY_BYTES) return;
  const payload: DiskPayload = {
    checksum: hashText(canonicalPayload(fingerprint, key, value.code, value.facts)),
    code: value.code,
    facts: value.facts,
    fingerprint,
    key,
    schema: CACHE_SCHEMA,
  };
  const serialized = JSON.stringify(payload);
  if (Buffer.byteLength(serialized) > MAX_CACHE_ENTRY_BYTES) return;

  const slot = findWriteSlot(directory, fingerprint, key, protectedSlots);
  if (slot === undefined) return;
  const file = cacheFile(directory, slot);
  const temporary = join(directory, `.${slot.toString(16).padStart(2, "0")}.tmp`);
  let ownsTemporary = false;
  let written = false;
  try {
    try {
      writeFileSync(temporary, serialized, { encoding: "utf8", flag: "wx", mode: 0o600 });
      ownsTemporary = true;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
      let reclaimed = false;
      try {
        const metadata = lstatSync(temporary);
        if (metadata.isFile() && isTrustedMetadata(metadata) && Date.now() - metadata.mtimeMs > STALE_TEMPORARY_MS) {
          unlinkSync(temporary);
          reclaimed = true;
        }
      } catch {}
      if (!reclaimed) return;
      writeFileSync(temporary, serialized, { encoding: "utf8", flag: "wx", mode: 0o600 });
      ownsTemporary = true;
    }

    try {
      renameSync(temporary, file);
      ownsTemporary = false;
      written = true;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code;
      if (code !== "EEXIST" && code !== "EPERM") throw error;
      unlinkSync(file);
      renameSync(temporary, file);
      ownsTemporary = false;
      written = true;
    }
  } catch {
  } finally {
    if (ownsTemporary) {
      try {
        unlinkSync(temporary);
      } catch {}
    }
  }
  return written ? slot : undefined;
}

export function createPresetTransformDiskCache(entry: string, implementationUrl: string, session?: PresetTransformDiskCacheSession): PresetTransformDiskCache | undefined {
  if (cacheDisabled()) return;
  const directory = cacheDirectory(entry);
  if (!directory) return;
  const fingerprint = implementationFingerprint(implementationUrl);
  if (!fingerprint) return;
  let protectedSlots = session?.protectedSlotsByDirectory.get(directory);
  if (!protectedSlots) {
    protectedSlots = new Set();
    session?.protectedSlotsByDirectory.set(directory, protectedSlots);
  }
  return {
    read(identity) {
      return readPayload(directory, fingerprint, cacheKey(fingerprint, identity), protectedSlots);
    },
    write(identity, value) {
      const slot = writePayload(directory, fingerprint, cacheKey(fingerprint, identity), value, protectedSlots);
      if (slot !== undefined) protectedSlots.add(slot);
    },
  };
}
