#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Prefer a patched version inside the parents' semver ranges; allow only advisories that have none.
export const EXACT_AUDIT_ALLOWANCES = [
  {
    // Fixed only in 14.0.2; the Storybook docgen plugin requires ^13. It runs in Storybook dev only and passes no AbortSignal.
    advisoryId: "GHSA-3g3m-2fjr-6pw4",
    packageName: "glob",
    pathsByVersion: {
      "13.0.6": ["glob@13.0.6 > @joshwooding/vite-plugin-react-docgen-typescript@0.7.0 > @storybook/react-vite@10.6.2 > dev @teacss/workspace"],
    },
  },
  {
    // Fixed only in 11.0.1; nx pins 10.2.5 exactly and glob 13 requires ^10. Dev tooling reads only this repository's own patterns.
    advisoryId: "GHSA-g3hv-75wg-m249",
    packageName: "minimatch",
    pathsByVersion: {
      "10.2.5": [
        "minimatch@10.2.5 > @nx/devkit@23.2.1 > @nx/js@23.2.1 > dev @teacss/workspace",
        "minimatch@10.2.5 > @nx/devkit@23.2.1 > @nx/workspace@23.2.1 > @nx/js@23.2.1 > dev @teacss/workspace",
        "minimatch@10.2.5 > nx@23.2.1 > @nx/workspace@23.2.1 > *deduped",
        "minimatch@10.2.5 > nx@23.2.1 > dev @teacss/workspace",
        "minimatch@10.2.5 > nx@23.2.1 > peer @nx/devkit@23.2.1 > *deduped",
      ],
      "10.2.6": ["minimatch@10.2.6 > glob@13.0.6 > @joshwooding/vite-plugin-react-docgen-typescript@0.7.0 > @storybook/react-vite@10.6.2 > dev @teacss/workspace"],
    },
  },
  {
    // No patched release (<=4.0.7, 4.0.7 is latest). The ReDoS needs an attacker-supplied glob; @teacss/config, @teacss/runtime and the dev tools only compile patterns the project itself authors (@source, content.pipeline, CLI globs, defaults).
    advisoryId: "GHSA-fc5q-39xc-vjpf",
    packageName: "picomatch",
    pathsByVersion: {
      "4.0.7": [
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > dev @teacss/vite-ts@workspace > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > dev @teacss/workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > peer @joshwooding/vite-plugin-react-docgen-typescript@0.7.0 > @storybook/react-vite@10.6.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > peer @storybook/builder-vite@10.6.2 > @storybook/react-vite@10.6.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > peer @storybook/react-vite@10.6.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > @parcel/watcher@2.6.0 > optional sass@1.105.2 > optional peer vite@8.3.4 > peer @teacss/vite-ts@workspace > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > @rollup/pluginutils@5.4.0 > @storybook/react-vite@10.6.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/cli@workspace > dev @example/cli-standalone@workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/directives@workspace > @teacss/cli@workspace > dev @example/cli-standalone@workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/directives@workspace > @teacss/vite-ts@workspace > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/runtime@workspace > @teacss/cli@workspace > dev @example/cli-standalone@workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/runtime@workspace > @teacss/directives@workspace > *deduped",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/runtime@workspace > @teacss/vite-ts@workspace > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > @teacss/config@workspace > @teacss/vite-ts@workspace > dev @example/react-vite@workspace",
        "picomatch@4.0.7 > optional peer fdir@6.5.0 > tinyglobby@0.2.17 > *deduped",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > @nx/js@23.2.1 > dev @teacss/workspace",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > @teacss/cli@workspace > dev @example/cli-standalone@workspace",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > @teacss/config@workspace > *deduped",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > sort-package-json@4.0.0 > dev @teacss/workspace",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > tsdown@0.23.0 > dev @teacss/workspace",
        "picomatch@4.0.7 > tinyglobby@0.2.17 > vite@8.3.4 > *deduped",
        "picomatch@4.0.7 > tsdown@0.23.0 > dev @teacss/workspace",
        "picomatch@4.0.7 > unplugin-utils@0.3.2 > @teacss/runtime@workspace > *deduped",
        "picomatch@4.0.7 > unplugin@2.3.11 > @storybook/addon-docs@10.6.2 > dev @teacss/workspace",
        "picomatch@4.0.7 > vite@8.3.4 > *deduped",
      ],
      "4.0.4": ["picomatch@4.0.4 > @nx/js@23.2.1 > dev @teacss/workspace", "picomatch@4.0.4 > @nx/workspace@23.2.1 > @nx/js@23.2.1 > dev @teacss/workspace"],
    },
  },
];

function dependencyLabel(line, markerIndex) {
  return line
    .slice(markerIndex + 2)
    .replace(/\s+\(requires .*\)$/, "")
    .trim();
}

export function parseWhyPaths(packageName, output) {
  const pathsByVersion = {};
  const stack = [];
  let activeVersion;
  let previousDepth;
  let previousPath;

  const finishLeaf = () => {
    if (activeVersion === undefined || previousPath === undefined) return;
    pathsByVersion[activeVersion] ??= [];
    pathsByVersion[activeVersion].push(previousPath);
    previousPath = undefined;
    previousDepth = undefined;
  };

  for (const rawLine of output.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const headerPrefix = `${packageName}@`;
    if (line.startsWith(headerPrefix) && !line.includes(" ")) {
      finishLeaf();
      activeVersion = line.slice(headerPrefix.length);
      stack.length = 0;
      stack[0] = line;
      continue;
    }

    const branchIndex = line.search(/[├└]─ /);
    if (activeVersion === undefined || branchIndex < 0) continue;
    const depth = (branchIndex + 1) / 3;
    if (!Number.isInteger(depth) || depth < 1) throw new Error(`unsupported bun why indentation: ${rawLine}`);
    if (previousDepth !== undefined && depth <= previousDepth) finishLeaf();
    stack.length = depth + 1;
    stack[depth] = dependencyLabel(line, branchIndex);
    previousDepth = depth;
    previousPath = stack.join(" > ");
  }
  finishLeaf();

  for (const paths of Object.values(pathsByVersion)) paths.sort();
  return pathsByVersion;
}

function advisoryId(advisory) {
  const id = advisory.url?.split("/").filter(Boolean).at(-1);
  return typeof id === "string" && id.startsWith("GHSA-") ? id : String(advisory.id ?? "unknown");
}

function allowanceKey(packageName, id) {
  return `${packageName}\0${id}`;
}

export function validateAuditReport(report, whyOutputs, allowances = EXACT_AUDIT_ALLOWANCES, satisfies = Bun.semver.satisfies) {
  const errors = [];
  const allowanceMap = new Map(allowances.map((allowance) => [allowanceKey(allowance.packageName, allowance.advisoryId), allowance]));
  const observedAllowances = new Set();

  for (const [packageName, advisories] of Object.entries(report)) {
    const pathsByVersion = parseWhyPaths(packageName, whyOutputs[packageName] ?? "");
    for (const advisory of advisories) {
      const id = advisoryId(advisory);
      const key = allowanceKey(packageName, id);
      const allowance = allowanceMap.get(key);
      if (allowance === undefined) {
        errors.push(`${packageName} ${id} is not allowed`);
        continue;
      }
      observedAllowances.add(key);

      const vulnerableVersions = Object.keys(pathsByVersion)
        .filter((version) => satisfies(version, advisory.vulnerable_versions))
        .sort();
      if (vulnerableVersions.length === 0) {
        errors.push(`${packageName} ${id} reported no installed version matching "${advisory.vulnerable_versions}"`);
        continue;
      }

      for (const version of vulnerableVersions) {
        const actualPaths = pathsByVersion[version];
        const expectedPaths = allowance.pathsByVersion[version];
        if (expectedPaths === undefined) {
          errors.push(`${packageName} ${id} has unapproved vulnerable version ${version}`);
          continue;
        }
        const remainingExpected = new Map();
        for (const path of expectedPaths) remainingExpected.set(path, (remainingExpected.get(path) ?? 0) + 1);
        for (const path of actualPaths) {
          const remaining = remainingExpected.get(path) ?? 0;
          if (remaining === 0) errors.push(`${packageName} ${id} at ${version} has unapproved path "${path}"`);
          else remainingExpected.set(path, remaining - 1);
        }
        for (const [path, remaining] of remainingExpected) {
          for (let occurrence = 0; occurrence < remaining; occurrence++) errors.push(`${packageName} ${id} at ${version} no longer has allowed path "${path}"`);
        }
      }

      for (const version of Object.keys(allowance.pathsByVersion).sort()) {
        if (!vulnerableVersions.includes(version)) errors.push(`${packageName} ${id} no longer has allowed vulnerable version ${version}`);
      }
    }
  }

  for (const allowance of allowances) {
    const key = allowanceKey(allowance.packageName, allowance.advisoryId);
    if (!observedAllowances.has(key)) errors.push(`${allowance.packageName} ${allowance.advisoryId} allowance is stale`);
  }

  return errors;
}

function runBun(args) {
  return spawnSync(process.execPath, args, { encoding: "utf8" });
}

function main() {
  const audit = runBun(["audit", "--json"]);
  let report;
  try {
    report = JSON.parse(audit.stdout.trim());
  } catch {
    console.error(`✖ dependency audit did not return JSON: ${(audit.stderr || audit.stdout).trim()}`);
    process.exitCode = 1;
    return;
  }

  const whyOutputs = {};
  for (const packageName of Object.keys(report)) {
    const why = runBun(["pm", "why", packageName]);
    if (why.status !== 0) {
      console.error(`✖ dependency audit could not resolve paths for ${packageName}: ${(why.stderr || why.stdout).trim()}`);
      process.exitCode = 1;
      return;
    }
    whyOutputs[packageName] = why.stdout;
  }

  const errors = validateAuditReport(report, whyOutputs);
  if (errors.length > 0) {
    console.error(`✖ dependency audit failed (${errors.length}):`);
    for (const error of errors) console.error(`  - ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log("✓ dependency audit: vulnerabilities are limited to exact reviewed package versions and dependency paths");
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
