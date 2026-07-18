import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { auditVocabularyMergeCorpus, buildVocabularyMergeCorpus, validateVocabularyMergeAllowlist } from "./vocab-merge-audit.mjs";

const tables = {
  sample: {
    custom: [{ class: "future:token", css: "future-property:token;" }],
    display: [{ class: "d:block", css: "display:block;" }],
    padding: [
      { class: "p:2", css: "padding:0.5rem;" },
      { class: "p-t:1", css: "padding-top:0.25rem;" },
      { class: "p:1", css: "padding:0.25rem;" },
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
      },
    };

    expect(buildVocabularyMergeCorpus(reversedTables)).toEqual(buildVocabularyMergeCorpus(tables));
  });

  it("includes explicit all, sequence, and icon audit records", () => {
    const corpus = buildVocabularyMergeCorpus(tables);

    expect(corpus.find((record) => record.relation === "all-boundary" && record.input.join(" ") === "d:block reset:unset")).toEqual({ relation: "all-boundary", input: ["d:block", "reset:unset"], baselineOutput: "reset:unset" });
    expect(corpus.find((record) => record.relation === "all-boundary" && record.input.join(" ") === "future:token reset:unset")).toEqual({ relation: "all-boundary", input: ["future:token", "reset:unset"], baselineOutput: "future:token reset:unset" });
    expect(corpus.find((record) => record.relation === "all-boundary" && record.input.join(" ") === "reset:unset future:token")).toEqual({ relation: "all-boundary", input: ["reset:unset", "future:token"], baselineOutput: "reset:unset future:token" });
    expect(corpus.find((record) => record.relation === "sequence" && record.input[0] === "filter:invalid!")).toEqual({ relation: "sequence", input: ["filter:invalid!", "brightness:50", "blur:2!"], baselineOutput: "brightness:50 blur:2!" });
    expect(corpus.find((record) => record.relation === "icon-canonical" && record.input[0] === "icon:not-real-name")).toEqual({ relation: "icon-canonical", input: ["icon:not-real-name", "icon:also-not-real"], baselineOutput: "icon:also-not-real" });
    expect(corpus.find((record) => record.relation === "icon-opaque" && record.input[1] === "icon:test:tea")).toEqual({ relation: "icon-opaque", input: ["icon:carbon-sun", "icon:test:tea"], baselineOutput: "icon:carbon-sun icon:test:tea" });
    expect(corpus.find((record) => record.relation === "icon-opaque" && record.input.join(" ") === "icon p:1 icon")).toEqual({ relation: "icon-opaque", input: ["icon", "p:1", "icon"], baselineOutput: "p:1 icon" });
  });
});

describe("vocabulary merge audit", () => {
  it("accepts an exact all-boundary change across local, cached, and repeated calls", () => {
    const record = { relation: "all-boundary", input: ["d:block", "reset:unset"], baselineOutput: "reset:unset" };
    const allowlist = [{ input: ["d:block", "reset:unset"], before: "reset:unset", after: "d:block reset:unset", reason: "v02-all-boundary" }];
    const current = () => "d:block reset:unset";
    const result = auditVocabularyMergeCorpus(
      [record],
      {
        standardLocal: current,
        iconLocal: current,
        variants: [{ name: "cache-enabled", merge: current }],
      },
      allowlist,
    );

    expect(result).toEqual({
      corpusCount: 1,
      comparisonCount: 4,
      baselineChangeCount: 1,
      mismatchCount: 0,
      unallowlistedChangeCount: 0,
      repeatMismatchCount: 0,
      allowlist: { entryCount: 1, acceptedTokenCount: 1, usedEntryCount: 1, errors: [] },
      details: [],
    });
  });

  it("rejects wildcard and stale allowlist entries", () => {
    const record = { relation: "all-boundary", input: ["d:block", "reset:unset"], baselineOutput: "reset:unset" };
    const invalidAllowlist = [{ input: ["d:*", "reset:unset"], before: "reset:unset", after: "d:* reset:unset", reason: "v02 changes" }];

    expect(validateVocabularyMergeAllowlist(invalidAllowlist, [record])).toEqual({
      entryCount: 1,
      acceptedTokenCount: 1,
      usedEntryCount: 0,
      errors: ['allowlist entry 0 must use reason "v02-all-boundary"', "allowlist entry 0 contains a forbidden wildcard token", "allowlist entry 0 does not match a generated all-boundary corpus record"],
    });
  });

  it("checks the full corpus without importing it into the test process", () => {
    const result = spawnSync("bun", ["run", "scripts/vocab-merge-audit.mjs", "--check"], { encoding: "utf8" });
    const output = `${result.stdout}${result.stderr}`;

    expect(result.status).toEqual(0);
    expect(output.includes("all-boundary=198100")).toEqual(true);
    expect(output.includes("allowlist entries=16150 accepted-tokens=3230 used=16150 unused=0")).toEqual(true);
    expect(output.includes("mismatches=0 unallowlisted=0 repeat-mismatches=0")).toEqual(true);
  }, 15_000);
});
