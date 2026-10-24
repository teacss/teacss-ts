#!/usr/bin/env bun
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Prefer a patched version inside the parents' semver ranges; allow only advisories that have none.
export const EXACT_AUDIT_ALLOWANCES = [
  {
    // Fixed only in 7.1.0; @azure/identity, through 4.14.0, requires ^6. vsce loads it for Entra ID sign-in,
    // which releases do not use (they publish with a PAT), and unstorage only for its Azure drivers.
    advisoryId: "GHSA-xcx6-jx8p-x3h5",
    packageName: "@azure/msal-node",
    pathsByVersion: {
      "6.0.1": [
        "@azure/msal-node@6.0.1 > @azure/identity@4.13.3 > @vscode/vsce@4.0.0 > dev @teacss/vscode@workspace",
        "@azure/msal-node@6.0.1 > @azure/identity@4.13.3 > optional peer unstorage@1.17.5 > astro@7.3.5 > @example/astro-basic@workspace",
        "@azure/msal-node@6.0.1 > @azure/identity@4.13.3 > optional peer unstorage@1.17.5 > astro@7.3.5 > @example/astro-tailwind@workspace",
        "@azure/msal-node@6.0.1 > @azure/identity@4.13.3 > optional peer unstorage@1.17.5 > astro@7.3.5 > dev @teacss/astro@workspace > dev @example/astro-basic@workspace",
        "@azure/msal-node@6.0.1 > @azure/identity@4.13.3 > optional peer unstorage@1.17.5 > astro@7.3.5 > peer @teacss/astro@workspace > dev @example/astro-basic@workspace",
      ],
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
