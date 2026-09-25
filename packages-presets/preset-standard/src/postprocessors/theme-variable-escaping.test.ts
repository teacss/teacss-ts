import { expect, test } from "bun:test";
import { extractCssVariableReferences, rewriteInternalVariableName, rewriteInternalVariableReferences } from "./theme-variable-usage";

test("namespace rewriting decodes literal backslashes exactly once", () => {
  const serialized = String.raw`--T-brand\\61`;
  const renamed = String.raw`--my-brand\\61`;
  expect(rewriteInternalVariableName(serialized, "my-")).toBe(renamed);
  expect(rewriteInternalVariableReferences(`var(${serialized})`, "my-")).toBe(`var(${renamed})`);
  expect(extractCssVariableReferences(`var(${renamed})`)).toEqual([String.raw`--my-brand\61`]);
});
