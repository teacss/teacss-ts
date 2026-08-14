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
      { class: "reset:ul", css: "list-style:none;" },
      { class: "reset:li", css: "display:block;text-align:unset;" },
    ],
    transition: [
      { class: "transition-all", css: "transition-property:all;transition-duration:150ms;transition-timing-function:ease;", kind: "composite" },
      { class: "transition:$value", css: "transition:var(--value);" },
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
          { class: "reset:li", css: "display:block;text-align:unset;" },
          { class: "reset:ul", css: "list-style:none;" },
        ],
        transition: [
          { class: "transition:$value", css: "transition:var(--value);" },
          { class: "transition-all", css: "transition-property:all;transition-duration:150ms;transition-timing-function:ease;", kind: "composite" },
        ],
      },
    };

    expect(buildVocabularyMergeCorpus(reversedTables)).toEqual(buildVocabularyMergeCorpus(tables));
  });

  it("treats preset-owned bare composite shortcuts as cross-layer opaque", () => {
    const corpus = buildVocabularyMergeCorpus(tables);

    expect(corpus.some((record) => record.input.includes("transition-all") && ["contained-by-later", "contains-later", "equal-footprint"].includes(record.relation))).toEqual(false);
    expect(corpus.find((record) => record.relation === "shortcut-boundary" && record.input.join(" ") === "transition-all transition:$value")).toEqual({ relation: "shortcut-boundary", input: ["transition-all", "transition:$value"], baselineOutput: "transition-all transition:$value" });
    expect(corpus.find((record) => record.relation === "shortcut-boundary" && record.input.join(" ") === "transition:$value transition-all")).toEqual({ relation: "shortcut-boundary", input: ["transition:$value", "transition-all"], baselineOutput: "transition:$value transition-all" });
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

  // This spawn is the only place the full corpus check runs (the verify chain has
  // no standalone vocab-merge-audit step), so it must stay. Exact corpus counters
  // are intentionally not asserted: they change with every vocabulary change and
  // carry no signal beyond the mismatch counts.
  it("checks the full corpus without importing it into the test process", () => {
    const result = spawnSync("bun", ["run", "scripts/vocab-merge-audit.mjs", "--check"], { encoding: "utf8" });
    const output = `${result.stdout}${result.stderr}`;

    expect(result.status).toEqual(0);
    expect(/comparisons=[1-9]\d* mismatches=0 repeat-mismatches=0/.test(output)).toEqual(true);
  }, 30_000);
});
