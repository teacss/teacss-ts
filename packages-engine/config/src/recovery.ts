import fs from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import type { UserConfig, UserConfigDefaults } from "@teacss/core";
import { consola } from "consola";
import { type LoadConfigResult, loadWithDeclarationEvidence } from "./load-config";
import { getPresetSourcesFromError } from "./resolvePresets";
import { copySourceDeclarations, recoverSourceDeclarations } from "./source-scan";

function configFailureFingerprint(error: unknown): string {
  const errorText = error instanceof Error ? `${error.name}:${error.message}` : `${typeof error}:${String(error)}`;
  const sourceSignatures = Array.from(new Set(getPresetSourcesFromError(error)))
    .sort()
    .map((source) => {
      try {
        const stats = fs.statSync(source);
        return `${source}:${stats.mtimeMs}:${stats.ctimeMs}:${stats.size}:${stats.ino}`;
      } catch (sourceError) {
        const code = (sourceError as NodeJS.ErrnoException).code;
        return `${source}:${code === "ENOENT" ? "missing" : `unreadable:${code ?? String(sourceError)}`}`;
      }
    });
  return JSON.stringify([errorText, sourceSignatures]);
}

interface RecoverySlot<U> {
  version: number;
  latest?: Promise<LoadConfigResult<U>>;
  accepted?: LoadConfigResult<U>;
  reportedFailure?: string;
}

export function createAcceptedConfigLoader<U extends UserConfig>(immediate = false) {
  const targets = new Map<string, RecoverySlot<U>>();
  const inlineTargets = new WeakMap<object, RecoverySlot<U>>();
  const candidates = new WeakMap<LoadConfigResult<U>, { slot: RecoverySlot<U>; version: number }>();
  const load = (cwd = process.cwd(), configOrPath: string | U = cwd, defaults: UserConfigDefaults = {}): Promise<LoadConfigResult<U>> => {
    let slot: RecoverySlot<U> | undefined;
    if (typeof configOrPath === "string") {
      const target = resolve(cwd, configOrPath);
      slot = targets.get(target);
      if (!slot) targets.set(target, (slot = { version: 0 }));
    } else if (typeof configOrPath === "object" && configOrPath !== null) {
      slot = inlineTargets.get(configOrPath);
      if (!slot) inlineTargets.set(configOrPath, (slot = { version: 0 }));
    }
    const current: RecoverySlot<U> = slot ?? { version: 0 };
    const version = ++current.version;
    const request = loadWithDeclarationEvidence<U>(cwd, configOrPath, defaults).then(async (outcome) => {
      if (outcome.status === "resolved") {
        if (!immediate) candidates.set(outcome.result, { slot: current, version });
        if (current.version === version) {
          current.reportedFailure = undefined;
          if (immediate) current.accepted = outcome.result;
        }
        copySourceDeclarations(request, outcome.result);
        return outcome.result;
      }
      if (current.version !== version) {
        while (true) {
          const latestVersion = current.version;
          const latest = current.latest!;
          try {
            const result = await latest;
            if (current.version !== latestVersion) continue;
            copySourceDeclarations(request, latest);
            return result;
          } catch (cause) {
            if (current.version !== latestVersion) continue;
            copySourceDeclarations(request, latest);
            throw cause;
          }
        }
      }
      const recovered = current.accepted;
      if (!recovered) {
        recoverSourceDeclarations(request, undefined, outcome.attempt);
        throw outcome.cause;
      }
      const fingerprint = configFailureFingerprint(outcome.cause);
      if (current.reportedFailure !== fingerprint) {
        consola.error("[@teacss/config] Error resolving config from the CSS entry:", outcome.cause);
        current.reportedFailure = fingerprint;
      }
      const sources = Array.from(new Set([...recovered.sources, ...getPresetSourcesFromError(outcome.cause)]));
      const result = recoverSourceDeclarations({ ...recovered, sources }, recovered, outcome.attempt);
      copySourceDeclarations(request, result);
      return result;
    });
    current.latest = request;
    return request;
  };
  load.accept = (loaded: LoadConfigResult<U>, accepted = loaded): void => {
    const candidate = candidates.get(loaded);
    if (!candidate || candidate.version !== candidate.slot.version) return;
    candidates.delete(loaded);
    candidate.slot.accepted = copySourceDeclarations({ ...accepted, sources: [...accepted.sources] }, accepted);
  };
  return load;
}
