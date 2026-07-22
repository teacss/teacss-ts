#!/usr/bin/env node
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { extractorSplit } from "../packages-engine/core/dist/index.js";

const ROOT = dirname(fileURLToPath(import.meta.url));
const WORKSPACE_ROOT = join(ROOT, "..");
const NATIVE_ROOT = join(WORKSPACE_ROOT, "packages-engine/native");
const require = createRequire(import.meta.url);

function expectedCandidates(code) {
  return extractorSplit.extract({ code }).filter(Boolean);
}

function checkRuntime() {
  const { Scanner, extractCandidates } = require(NATIVE_ROOT);

  assert.deepEqual(extractCandidates("p:4 m:2@hover"), expectedCandidates("p:4 m:2@hover"));
  assert.deepEqual(extractCandidates("{p:4;m:2}@hover@md"), expectedCandidates("{p:4;m:2}@hover@md"));
  assert.deepEqual(extractCandidates('content:["a;b"] [&>li]:p:4'), expectedCandidates('content:["a;b"] [&>li]:p:4'));
  assert.deepEqual(extractCandidates('const variants = { active:["p:4", "m:2"] }'), expectedCandidates('const variants = { active:["p:4", "m:2"] }'));
  assert.deepEqual(extractCandidates('content:["😀 tea"] p:4'), expectedCandidates('content:["😀 tea"] p:4'));
  assert.deepEqual(extractCandidates("m:[a\u2028b] p:4"), expectedCandidates("m:[a\u2028b] p:4"));
  assert.deepEqual(extractCandidates("p:[unterminated flex"), expectedCandidates("p:[unterminated flex"));

  const embeddedNul = "\0";
  const nulContent = `m:[a${embeddedNul}b] p:4`;
  assert.deepEqual(extractCandidates(nulContent), expectedCandidates(nulContent));

  const loneSurrogate = String.fromCharCode(0xd800);
  assert.throws(() => extractCandidates(`p:${loneSurrogate}`), /content must be well-formed UTF-16/);

  const depth = 256_000;
  const nested = `m:[${"[".repeat(depth)}x${"]".repeat(depth)}]`;
  assert.deepEqual(extractCandidates(nested), [nested]);

  const scanner = new Scanner();
  assert.deepEqual(scanner.updateSources([{ id: "first", content: "p:4 shared" }]), {
    added: ["p:4", "shared"],
    removed: [],
  });
  assert.deepEqual(scanner.updateSources([{ id: "second", content: "shared d:flex" }]), {
    added: ["d:flex"],
    removed: [],
  });
  assert.deepEqual(scanner.updateSources([{ id: "first", content: "m:2 shared" }]), {
    added: ["m:2"],
    removed: ["p:4"],
  });
  assert.deepEqual(scanner.getAllCandidates(), ["m:2", "shared", "d:flex"]);
  assert.deepEqual(scanner.removeSource("second"), { added: [], removed: ["d:flex"] });

  const sourceIdScanner = new Scanner();
  assert.deepEqual(sourceIdScanner.updateSources([{ id: "stable", content: "stable" }]), {
    added: ["stable"],
    removed: [],
  });
  assert.throws(
    () =>
      sourceIdScanner.updateSources([
        { id: "valid", content: "first" },
        { id: `source-${loneSurrogate}`, content: "second" },
      ]),
    /source id must be well-formed UTF-16/,
  );
  assert.throws(() => sourceIdScanner.updateSources([{ id: "stable", content: `p:${loneSurrogate}` }]), /source content must be well-formed UTF-16/);
  assert.throws(() => sourceIdScanner.removeSource(loneSurrogate), /source id must be well-formed UTF-16/);
  assert.deepEqual(sourceIdScanner.getAllCandidates(), ["stable"]);

  const nulSourceId = `nul${embeddedNul}id`;
  assert.deepEqual(sourceIdScanner.updateSources([{ id: nulSourceId, content: "with-nul-id" }]), {
    added: ["with-nul-id"],
    removed: [],
  });
  assert.deepEqual(sourceIdScanner.removeSource(nulSourceId), { added: [], removed: ["with-nul-id"] });
  assert.deepEqual(sourceIdScanner.getAllCandidates(), ["stable"]);
}

function checkTarball() {
  assert.equal(readFileSync(join(NATIVE_ROOT, "LICENSE"), "utf8"), readFileSync(join(WORKSPACE_ROOT, "LICENSE"), "utf8"));

  const packed = spawnSync("npm", ["pack", "--dry-run", "--json", "--ignore-scripts"], {
    cwd: NATIVE_ROOT,
    encoding: "utf8",
  });
  if (packed.status !== 0) throw new Error(packed.stderr.trim() || packed.stdout.trim() || "npm pack failed");

  const files = JSON.parse(packed.stdout)[0]?.files?.map(({ path }) => path) ?? [];
  assert.equal(files.includes("index.js"), true, "native tarball is missing index.js");
  assert.equal(files.includes("index.d.ts"), true, "native tarball is missing index.d.ts");
  assert.equal(files.includes("README.md"), true, "native tarball is missing README.md");
  assert.equal(
    files.some((path) => /^licen[cs]e(?:\.|$)/i.test(path)),
    true,
    "native tarball is missing LICENSE",
  );
  assert.equal(
    files.some((path) => path.endsWith(".node")),
    true,
    "native tarball is missing its host binary",
  );
}

checkRuntime();

if (process.argv.includes("--runtime-smoke")) {
  console.log("✓ @teacss/native loads and preserves TeaCSS extraction behavior in Bun");
} else {
  checkTarball();
  const bun = spawnSync("bun", [fileURLToPath(import.meta.url), "--runtime-smoke"], { stdio: "inherit" });
  if (bun.status !== 0) process.exit(bun.status ?? 1);
  console.log("✓ @teacss/native loads in Node and Bun; its tarball contains the loader, types, license, and host binary");
}
