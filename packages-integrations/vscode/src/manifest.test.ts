import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DOCUMENT_LANGUAGES } from "./document-languages";

const manifest = JSON.parse(readFileSync(join(import.meta.dir, "..", "package.json"), "utf8"));
const workspaceManifest = JSON.parse(readFileSync(join(import.meta.dir, "..", "..", "..", "package.json"), "utf8"));
const nxConfig = JSON.parse(readFileSync(join(import.meta.dir, "..", "..", "..", "nx.json"), "utf8"));
const defaults = manifest.contributes.configurationDefaults;
const settings = manifest.contributes.configuration.properties;
const colors = defaults["editor.semanticTokenColorCustomizations"];
const semanticTokenScopes = manifest.contributes.semanticTokenScopes[0].scopes;

test("activates only for supported documents", () => {
  expect(manifest.activationEvents).toEqual(DOCUMENT_LANGUAGES.map((language) => `onLanguage:${language}`));
});

test("contributes the project-status command used by the status bar", () => {
  expect(manifest.contributes.commands.map((command: { command: string }) => command.command)).toEqual(["teacss.reload", "teacss.restart", "teacss.showProjectStatus", "teacss.normalizeClasses"]);
});

test("participates in fixed workspace versioning without becoming an npm package", () => {
  expect(nxConfig.release.projects.includes("@teacss/vscode")).toEqual(true);
  expect(manifest.version).toEqual(workspaceManifest.version);
  expect(manifest.private).toEqual(true);
});

function colorDistance(a: string, b: string): number {
  const left = Number.parseInt(a.slice(1), 16);
  const right = Number.parseInt(b.slice(1), 16);
  const dr = (left >> 16) - (right >> 16);
  const dg = ((left >> 8) & 255) - ((right >> 8) & 255);
  const db = (left & 255) - (right & 255);
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

test("semantic token colors are scoped to TeaCSS tokens", () => {
  const defaultRules = Object.keys(colors.rules);
  const lightRules = Object.keys(colors["[*Light*]"].rules);

  expect(defaultRules.every((scope) => scope.endsWith(".teacss"))).toBe(true);
  expect(lightRules.every((scope) => scope.endsWith(".teacss"))).toBe(true);
});

test("configuration only exposes settings consumed by the extension or server", () => {
  expect(Object.keys(settings).sort()).toEqual(["teacss.autocomplete.matchType", "teacss.autocomplete.maxItems", "teacss.autocomplete.strict", "teacss.colorPreview", "teacss.remToPxPreview", "teacss.remToPxRatio", "teacss.root", "teacss.strictAnnotationMatch", "teacss.syntaxHighlight", "teacss.unmatchedDiagnostics"]);
});

test("color preview controls document and completion swatches", () => {
  expect(settings["teacss.colorPreview"]).toEqual({
    type: "boolean",
    default: false,
    description: "Show color swatches for color utilities in documents and completion suggestions.",
  });
});

test("configuration constrains roots, rem ratios, and completion limits at the editor boundary", () => {
  expect(settings["teacss.root"].items).toEqual({ type: "string" });
  expect(settings["teacss.remToPxRatio"].exclusiveMinimum).toEqual(0);
  expect({
    type: settings["teacss.autocomplete.maxItems"].type,
    minimum: settings["teacss.autocomplete.maxItems"].minimum,
    maximum: settings["teacss.autocomplete.maxItems"].maximum,
  }).toEqual({
    type: "integer",
    minimum: 0,
    maximum: 10_000,
  });
});

test("requires workspace trust before loading executable TeaCSS configuration", () => {
  expect(manifest.capabilities.untrustedWorkspaces).toEqual({
    supported: false,
    description: "TeaCSS loads workspace configuration, preset, and Plug'n'Play modules as executable code. Trust the workspace before enabling the extension.",
  });
});

test("light palette covers the same TeaCSS scopes as the default palette", () => {
  expect(Object.keys(colors["[*Light*]"].rules).sort()).toEqual(Object.keys(colors.rules).sort());
});

test("default palette follows the syntax story role colors", () => {
  expect(colors.rules["property.teacss"]).toBe("#AFCEF6");
  expect(colors.rules["class.teacss"]).toBe("#BFA3E6");
  expect(colors.rules["operator.teacss"]).toBe("#F390B3");
  expect(colors.rules["operator.condition.teacss"]).toBe("#F390B3");
  expect(colors.rules["operator.important.teacss"]).toBe("#DFAE5E");
  expect(colors.rules["operator.variable.teacss"]).toBe("#9A93B8");
  expect(colors.rules["operator.combinator.teacss"]).toBe("#BDBDC2");
  expect(colors.rules["operator.bracket.teacss"]).toBe("#C5B698");
  expect(colors.rules["operator.group.teacss"]).toBe("#A1A1A7");
  expect(colors.rules["keyword.pseudoClass.teacss"]).toBe("#67C7C9");
});

test("default palette uses one color for all value token types", () => {
  expect(colors.rules["keyword.teacss"]).toBe("#D2A3FF");
  expect(colors.rules["number.teacss"]).toBe("#D2A3FF");
  expect(colors.rules["enumMember.teacss"]).toBe("#D2A3FF");
  expect(colors.rules["string.teacss"]).toBe("#D2A3FF");
});

test("default palette keeps bare utilities close to declaration values", () => {
  const distance = colorDistance(colors.rules["class.teacss"], colors.rules["keyword.teacss"]);
  expect(distance).toBeGreaterThan(10);
  expect(distance).toBeLessThan(40);
});

test("default palette keeps values distinct from arbitrary brackets", () => {
  const distance = colorDistance(colors.rules["keyword.teacss"], colors.rules["operator.bracket.teacss"]);
  expect(distance).toBeGreaterThan(80);
});

test("default palette balances values against neighboring role colors", () => {
  const value = colors.rules["keyword.teacss"];

  expect(colorDistance(value, colors.rules["property.teacss"])).toBeGreaterThan(50);
  expect(colorDistance(value, colors.rules["operator.teacss"])).toBeGreaterThan(70);
  expect(colorDistance(value, colors.rules["keyword.pseudoClass.teacss"])).toBeGreaterThan(80);
});

test("condition marker has a dedicated rose operator scope", () => {
  expect(colors.rules["operator.condition.teacss"]).toBe("#F390B3");
  expect(colors["[*Light*]"].rules["operator.condition.teacss"]).toBe("#de135a");
  expect(semanticTokenScopes["operator.condition.teacss"]).toEqual(["keyword.operator.css"]);
});

test("semantic token modifier contribution order matches the server legend", () => {
  expect(manifest.contributes.semanticTokenModifiers.map((modifier: { id: string }) => modifier.id)).toEqual(["important", "pseudoClass", "pseudoElement", "query", "selector", "variable", "combinator", "bracket", "group", "condition", "teacss"]);
});
