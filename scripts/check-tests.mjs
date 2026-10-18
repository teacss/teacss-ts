#!/usr/bin/env node
// Static test safeguard, complemented by the executing Bun suite. Each package
// needs tests and assertion calls outside statically skipped suites. Focused tests
// are rejected across the repository, including scripts and stories. This cannot
// prove runtime reachability or the quality of an assertion.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";

const GROUPS = ["packages-engine", "packages-presets", "packages-integrations"];
const IGNORE = new Set(["node_modules"]);
const TEST_FILE = /[._](?:test|spec)\.[cm]?[jt]sx?$/;

function callNames(node) {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isCallExpression(node)) return callNames(node.expression);
  if (ts.isPropertyAccessExpression(node)) return [...callNames(node.expression), node.name.text];
  if (ts.isElementAccessExpression(node) && node.argumentExpression && ts.isStringLiteral(node.argumentExpression)) return [...callNames(node.expression), node.argumentExpression.text];
  return [];
}

function inspectTest(path) {
  const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true);
  const result = { live: 0, assertions: 0, skipped: 0, only: 0 };
  const bindings = new Map();
  const namespaces = new Set();
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== "bun:test") continue;
    const imports = statement.importClause?.namedBindings;
    if (imports && ts.isNamedImports(imports)) {
      for (const binding of imports.elements) bindings.set(binding.name.text, binding.propertyName?.text ?? binding.name.text);
    } else if (imports && ts.isNamespaceImport(imports)) namespaces.add(imports.name.text);
  }
  function visit(node, skipped = false) {
    if (ts.isCallExpression(node)) {
      const names = callNames(node.expression);
      if (namespaces.has(names[0])) names.shift();
      const [localName, ...modifiers] = names;
      const name = bindings.get(localName) ?? localName;
      const declaration = ["it", "test", "describe", "xit", "xtest", "xdescribe"].includes(name);
      if (declaration) {
        if (modifiers.includes("only")) result.only++;
        skipped ||= name.startsWith("x") || modifiers.includes("skip") || modifiers.includes("todo");
        if (skipped) result.skipped++;
        else if (name !== "describe") result.live++;
      }
      // Count direct calls, not matcher access chains or text in fixture strings.
      if (!skipped && modifiers.length === 0) {
        if (name === "expect" || /^assert[A-Z]\w*$/.test(name)) result.assertions++;
        if (/^assert[A-Z]\w*$/.test(name)) result.live++;
      }
    }
    ts.forEachChild(node, (child) => visit(child, skipped));
  }
  visit(source);
  return result;
}

function testFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE.has(entry.name) || entry.name.startsWith(".")) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) testFiles(path, out);
    else if (TEST_FILE.test(entry.name)) out.push(path);
  }
  return out;
}

const packages = GROUPS.filter((group) => existsSync(group)).flatMap((group) =>
  readdirSync(group, { withFileTypes: true })
    // Stale directories left behind by renames carry no manifest and are not
    // workspace packages — the same rule the release config applies.
    .filter((e) => e.isDirectory() && existsSync(join(group, e.name, "package.json")))
    .map((e) => ({ name: e.name, dir: join(group, e.name) })),
);

const failures = [];
const inspected = new Map(testFiles(".").map((file) => [file, inspectTest(file)]));
for (const [file, result] of inspected) {
  if (result.only > 0) failures.push(`${file}: committed .only (disables sibling tests)`);
}
for (const pkg of packages) {
  const files = testFiles(pkg.dir);
  if (files.length === 0) {
    failures.push(`${pkg.name}: no test files`);
    continue;
  }
  const total = { live: 0, assertions: 0, skipped: 0, only: 0 };
  for (const file of files) {
    const result = inspected.get(file);
    for (const key of Object.keys(total)) total[key] += result[key];
  }
  const { live, assertions, skipped, only } = total;
  if (only > 0) failures.push(`${pkg.name}: committed .only (disables sibling tests)`);
  if (live === 0) failures.push(`${pkg.name}: ${skipped > 0 ? "all tests skipped" : "no live tests"}`);
  else if (assertions === 0) failures.push(`${pkg.name}: no assertions (expect/assert*) — hollow tests`);
}

if (failures.length) {
  console.error("✖ test-gate failures:");
  for (const f of failures) console.error(`  - ${f}`);
  console.error("  Every workspace package must carry tests that actually assert (not empty / skipped).");
  process.exit(1);
}

console.log(`✓ all ${packages.length} packages have real, asserting tests`);
