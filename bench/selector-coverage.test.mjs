import { describe, expect, it } from "bun:test";
import { auditSelectorCoverage } from "./selector-coverage.mjs";

describe("generated selector coverage", () => {
  it("accepts complete output while reporting framework extras", () => {
    const audit = auditSelectorCoverage({ actual: ["code", "p:[1px]", "w:[1px]"], expected: ["p:[1px]", "w:[1px]"] });

    expect(audit.complete).toEqual(true);
    expect(audit.expectedCount).toEqual(2);
    expect(audit.actualCount).toEqual(3);
    expect(audit.missing).toEqual([]);
    expect(audit.extra).toEqual(["code"]);
  });

  it("rejects a build that silently drops an expected selector", () => {
    const audit = auditSelectorCoverage({ actual: ["p:[1px]"], expected: ["p:[1px]", "w:[1px]"] });

    expect(audit.complete).toEqual(false);
    expect(audit.missing).toEqual(["w:[1px]"]);
    expect(() => audit.assertComplete()).toThrow();
  });
});
