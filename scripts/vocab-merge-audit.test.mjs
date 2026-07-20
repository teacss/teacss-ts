import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { auditVocabularyMergeCorpus, buildVocabularyMergeCorpus } from "./vocab-merge-audit.mjs";

const tables = {
  sample: {
    custom: [{ class: "future:token", css: "future-property:token;" }],
    display: [{ class: "d:block", css: "display:block;" }],
    padding: [
      { class: "p:2", css: "padding:0.5rem;" },
      { class: "p-t:1", css: "padding-top:0.25rem;" },
      { class: "p:1", css: "padding:0.25rem;" },
    ],
    reset: [
      { class: "reset:ul", css: "box-sizing:border-box;margin:0;padding:0;border:0 solid;list-style:none;" },
      { class: "reset:li", css: "box-sizing:border-box;margin:0;padding:0;border:0 solid;display:block;text-align:unset;" },
    ],
  },
};

describe("vocabulary merge corpus", () => {
  it("builds stable equal-footprint and containment records", () => {
    const semanticRecords = buildVocabularyMergeCorpus(tables).filter((record) => ["contained-by-later", "contains-later", "equal-footprint"].includes(record.relation));

    expect(semanticRecords).toEqual([
      { relation: "contained-by-later", input: ["p-t:1", "p:1"], baselineOutput: "p:1" },
      { relation: "contained-by-later", input: ["p-t:1", "p:2"], baselineOutput: "p:2" },
      { relation: "contains-later", input: ["p:1", "p-t:1"], baselineOutput: "p:1 p-t:1" },
      { relation: "contains-later", input: ["p:2", "p-t:1"], baselineOutput: "p:2 p-t:1" },
      { relation: "equal-footprint", input: ["p:1", "p:2"], baselineOutput: "p:2" },
      { relation: "equal-footprint", input: ["p:2", "p:1"], baselineOutput: "p:1" },
    ]);
    expect(Object.keys(semanticRecords[0])).toEqual(["relation", "input", "baselineOutput"]);
  });

  it("is deterministic when table and row insertion order changes", () => {
    const reversedTables = {
      sample: {
        custom: [{ class: "future:token", css: "future-property:token;" }],
        display: [{ class: "d:block", css: "display:block;" }],
        padding: [
          { class: "p:1", css: "padding:0.25rem;" },
          { class: "p-t:1", css: "padding-top:0.25rem;" },
          { class: "p:2", css: "padding:0.5rem;" },
        ],
        reset: [
          { class: "reset:li", css: "box-sizing:border-box;margin:0;padding:0;border:0 solid;display:block;text-align:unset;" },
          { class: "reset:ul", css: "box-sizing:border-box;margin:0;padding:0;border:0 solid;list-style:none;" },
        ],
      },
    };

    expect(buildVocabularyMergeCorpus(reversedTables)).toEqual(buildVocabularyMergeCorpus(tables));
  });

  it("includes reset family, reset boundary, sequence, and icon audit records", () => {
    const corpus = buildVocabularyMergeCorpus(tables);

    expect(corpus.find((record) => record.relation === "reset-family" && record.input.join(" ") === "reset:ul reset:li")).toEqual({ relation: "reset-family", input: ["reset:ul", "reset:li"], baselineOutput: "reset:li" });
    expect(corpus.find((record) => record.relation === "reset-boundary" && record.input.join(" ") === "d:block reset:li")).toEqual({ relation: "reset-boundary", input: ["d:block", "reset:li"], baselineOutput: "d:block reset:li" });
    expect(corpus.find((record) => record.relation === "reset-boundary" && record.input.join(" ") === "future:token reset:ul")).toEqual({ relation: "reset-boundary", input: ["future:token", "reset:ul"], baselineOutput: "future:token reset:ul" });
    expect(corpus.find((record) => record.relation === "reset-boundary" && record.input.join(" ") === "reset:ul future:token")).toEqual({ relation: "reset-boundary", input: ["reset:ul", "future:token"], baselineOutput: "reset:ul future:token" });
    expect(corpus.find((record) => record.relation === "sequence" && record.input[0] === "filter:invalid!")).toEqual({ relation: "sequence", input: ["filter:invalid!", "brightness:50", "blur:2!"], baselineOutput: "brightness:50 blur:2!" });
    expect(corpus.find((record) => record.relation === "icon-canonical" && record.input[0] === "icon:not-real-name")).toEqual({ relation: "icon-canonical", input: ["icon:not-real-name", "icon:also-not-real"], baselineOutput: "icon:also-not-real" });
    expect(corpus.find((record) => record.relation === "icon-opaque" && record.input[1] === "icon:test:tea")).toEqual({ relation: "icon-opaque", input: ["icon:carbon-sun", "icon:test:tea"], baselineOutput: "icon:carbon-sun icon:test:tea" });
    expect(corpus.find((record) => record.relation === "icon-opaque" && record.input.join(" ") === "icon p:1 icon")).toEqual({ relation: "icon-opaque", input: ["icon", "p:1", "icon"], baselineOutput: "p:1 icon" });
  });
});

describe("vocabulary merge audit", () => {
  it("checks the current baseline across local, cached, and repeated calls", () => {
    const record = { relation: "reset-boundary", input: ["d:block", "reset:li"], baselineOutput: "d:block reset:li" };
    const current = () => "d:block reset:li";
    const result = auditVocabularyMergeCorpus([record], {
      standardLocal: current,
      iconLocal: current,
      variants: [{ name: "cache-enabled", merge: current }],
    });

    expect(result).toEqual({
      corpusCount: 1,
      comparisonCount: 4,
      mismatchCount: 0,
      repeatMismatchCount: 0,
      details: [],
    });
  });

  it("reports output that differs from the current baseline", () => {
    const record = { relation: "reset-boundary", input: ["d:block", "reset:li"], baselineOutput: "d:block reset:li" };
    const stale = () => "reset:li";
    const result = auditVocabularyMergeCorpus([record], { standardLocal: stale, iconLocal: stale, variants: [] });

    expect(result.mismatchCount).toEqual(2);
    expect(result.repeatMismatchCount).toEqual(0);
    expect(result.details).toEqual(['standard-local first returned "reset:li" for d:block reset:li; expected "d:block reset:li"', 'standard-local repeat returned "reset:li" for d:block reset:li; expected "d:block reset:li"']);
  });

  it("checks the full corpus without importing it into the test process", () => {
    const result = spawnSync("bun", ["run", "scripts/vocab-merge-audit.mjs", "--check"], { encoding: "utf8" });
    const output = `${result.stdout}${result.stderr}`;

    expect(result.status).toEqual(0);
    expect(output.includes("reset-boundary=594300")).toEqual(true);
    expect(output.includes("reset-family=210")).toEqual(true);
    expect(output.includes("comparisons=11194008")).toEqual(true);
    expect(output.includes("mismatches=0 repeat-mismatches=0")).toEqual(true);
  }, 30_000);
});
