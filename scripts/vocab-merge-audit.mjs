import { cssLearningDeclarations } from "../stories/_shared/cssValueLearning.ts";
import ALL_BOUNDARY_ALLOWLIST from "./vocab-merge-allowlist.json" with { type: "json" };

const GLOBAL_KEYWORDS = ["inherit", "initial", "revert", "revert-layer", "unset"];
const GLOBAL_KEYWORD_SET = new Set(GLOBAL_KEYWORDS);
const CONTAINMENT_PROPERTIES = new Set([
  "border",
  "border-color",
  "border-radius",
  "border-style",
  "border-width",
  "gap",
  "inset",
  "margin",
  "mask-edges",
  "overflow",
  "overflow-clip-margin",
  "overscroll-behavior",
  "padding",
  "rule",
  "rule-break",
  "rule-color",
  "rule-inset",
  "rule-style",
  "rule-visibility-items",
  "rule-width",
  "scroll-margin",
  "scroll-padding",
  "transition",
]);
const EXPLICIT_RECORDS = [
  { relation: "icon-canonical", input: ["icon:not-real-name", "icon:also-not-real"], baselineOutput: "icon:also-not-real" },
  { relation: "icon-canonical", input: ["icon:carbon-sun?mask", "icon:carbon-moon?bg"], baselineOutput: "icon:carbon-moon?bg" },
  { relation: "icon-canonical", input: ["icon:carbon-sun@dark", "icon:carbon-moon@dark"], baselineOutput: "icon:carbon-moon@dark" },
  { relation: "icon-canonical", input: ["icon:carbon-sun@dark", "icon:carbon-moon@light"], baselineOutput: "icon:carbon-sun@dark icon:carbon-moon@light" },
  { relation: "icon-canonical", input: ["icon:carbon-sun!", "icon:carbon-moon"], baselineOutput: "icon:carbon-sun!" },
  { relation: "icon-opaque", input: ["icon", "icon:carbon-sun"], baselineOutput: "icon icon:carbon-sun" },
  { relation: "icon-opaque", input: ["icon", "p:1", "icon"], baselineOutput: "p:1 icon" },
  { relation: "icon-opaque", input: ["icon:carbon-sun", "icon:carbon"], baselineOutput: "icon:carbon-sun icon:carbon" },
  { relation: "icon-opaque", input: ["icon:carbon-sun", "icon:test:tea"], baselineOutput: "icon:carbon-sun icon:test:tea" },
  { relation: "icon-opaque", input: ["icon:carbon-sun", "icon:test-tea?bogus"], baselineOutput: "icon:carbon-sun icon:test-tea?bogus" },
  { relation: "icon-opaque", input: ["icon:test:tea", "p:1", "icon:test:tea"], baselineOutput: "p:1 icon:test:tea" },
  { relation: "sequence", input: ["backdrop-filter:none!", "backdrop-brightness:50", "backdrop-blur:2!"], baselineOutput: "backdrop-brightness:50 backdrop-blur:2!" },
  { relation: "sequence", input: ["brightness:20", "filter:invalid!", "brightness:50", "blur:2!"], baselineOutput: "brightness:50 blur:2!" },
  { relation: "sequence", input: ["filter:invalid!", "brightness:50", "blur:2!"], baselineOutput: "brightness:50 blur:2!" },
  { relation: "sequence", input: ["filter:none!", "brightness:50", "blur:2!"], baselineOutput: "brightness:50 blur:2!" },
  { relation: "sequence", input: ["shadow:inherit!", "inset-shadow:1x", "shadow-outline-width:1!"], baselineOutput: "inset-shadow:1x shadow-outline-width:1!" },
];

function compareText(left, right) {
  return left < right ? -1 : left > right ? 1 : 0;
}

function tokenParts(className) {
  const separator = className.indexOf(":");
  if (separator < 0) return { prefix: className, value: undefined };
  return { prefix: className.slice(0, separator), value: className.slice(separator + 1).replace(/!$/, "") };
}

function valueKind(value) {
  if (value != null && GLOBAL_KEYWORD_SET.has(value)) return "global";
  if (value?.startsWith("[")) return "arbitrary";
  if (value?.startsWith("$")) return "variable";
  return "direct";
}

function declarationProperties(css) {
  return [...new Set(cssLearningDeclarations(css).map(({ property }) => property))].sort(compareText);
}

function bracketComponentCount(value) {
  if (!value.startsWith("[") || !value.endsWith("]")) return null;
  const body = value.slice(1, -1);
  let count = 0;
  let depth = 0;
  let quote;
  let hasContent = false;

  for (let index = 0; index < body.length; index++) {
    const char = body[index];
    if (quote) {
      hasContent = true;
      if (char === "\\") index++;
      else if (char === quote) quote = undefined;
    } else if (char === '"' || char === "'") {
      quote = char;
      hasContent = true;
    } else if (char === "(") {
      depth++;
      hasContent = true;
    } else if (char === ")") {
      depth = Math.max(0, depth - 1);
      hasContent = true;
    } else if (depth === 0 && (char === "_" || /\s/.test(char))) {
      if (hasContent) count++;
      hasContent = false;
    } else {
      hasContent = true;
    }
  }

  return count + (hasContent ? 1 : 0);
}

function shapeDiscriminator(prefix, value) {
  if (prefix !== "translate" && prefix !== "scale") return "";
  const inner = value?.startsWith("[") && value.endsWith("]") ? value.slice(1, -1).trim() : undefined;
  const directRoot = value === "none" || (value != null && GLOBAL_KEYWORD_SET.has(value)) || value?.startsWith("$") || inner === "none" || (inner != null && (GLOBAL_KEYWORD_SET.has(inner) || inner.startsWith("var(")));
  if (directRoot) return "xyz";
  const count = value == null ? null : bracketComponentCount(value);
  if (prefix === "translate") return count != null && count >= 3 ? "xyz" : count === 2 ? "xy" : "x";
  return count != null && count >= 3 ? "xyz" : "xy";
}

function containsAll(left, right) {
  return right.every((property) => left.includes(property));
}

function relationFor(left, right) {
  const leftContainsRight = containsAll(left, right);
  const rightContainsLeft = containsAll(right, left);
  if (leftContainsRight && rightContainsLeft) return "equal-footprint";
  if (rightContainsLeft) return "contained-by-later";
  if (leftContainsRight) return "contains-later";
  return null;
}

function baselineOutput(relation, left, right) {
  return relation === "contains-later" ? `${left} ${right}` : right;
}

function addRecord(records, record) {
  const key = `${record.relation}\0${record.input.join("\0")}`;
  const previous = records.get(key);
  if (previous != null && previous.baselineOutput !== record.baselineOutput) throw new Error(`conflicting vocabulary merge baseline for ${record.input.join(" ")}`);
  if (previous == null) records.set(key, { relation: record.relation, input: [...record.input], baselineOutput: record.baselineOutput });
}

function addPageRecords(records, property, rows, vocabularyTokens) {
  const sortedRows = [...rows].sort((left, right) => compareText(left.class, right.class));
  const pageProperties = [...new Set(sortedRows.flatMap((row) => declarationProperties(row.css)))].sort(compareText);
  const groups = new Map();

  for (const row of sortedRows) {
    vocabularyTokens.add(row.class);
    const token = tokenParts(row.class);
    const ownProperties = declarationProperties(row.css);
    const footprint = ownProperties.includes(property) ? [...new Set([...ownProperties, ...pageProperties])].sort(compareText) : ownProperties;
    if (footprint.length === 0) continue;
    const key = `${token.prefix}\0${shapeDiscriminator(token.prefix, token.value)}\0${ownProperties.join("|")}`;
    const group = groups.get(key) ?? { footprint, entries: [] };
    group.entries.push({ raw: row.class, kind: valueKind(token.value) });
    groups.set(key, group);
  }

  const orderedGroups = [...groups.entries()].sort(([left], [right]) => compareText(left, right)).map(([, group]) => group);
  for (const group of orderedGroups) {
    const representatives = new Map();
    for (const entry of group.entries) if (!representatives.has(entry.kind)) representatives.set(entry.kind, entry);
    group.representatives = [...representatives.values()].sort((left, right) => compareText(left.raw, right.raw));
  }

  for (const group of orderedGroups) {
    for (const entry of group.entries) {
      for (const otherGroup of orderedGroups) {
        if (group !== otherGroup && !CONTAINMENT_PROPERTIES.has(property)) continue;
        const forwardRelation = relationFor(group.footprint, otherGroup.footprint);
        if (forwardRelation == null) continue;
        if (group !== otherGroup && forwardRelation === "equal-footprint") continue;
        for (const representative of otherGroup.representatives) {
          if (entry.raw === representative.raw) continue;
          addRecord(records, { relation: forwardRelation, input: [entry.raw, representative.raw], baselineOutput: baselineOutput(forwardRelation, entry.raw, representative.raw) });
          const reverseRelation = relationFor(otherGroup.footprint, group.footprint);
          addRecord(records, { relation: reverseRelation, input: [representative.raw, entry.raw], baselineOutput: baselineOutput(reverseRelation, representative.raw, entry.raw) });
        }
      }
    }
  }
}

function addAllBoundaryRecords(records, vocabularyTokens) {
  const approvedBaselines = new Map(ALL_BOUNDARY_ALLOWLIST.map((entry) => [allowlistInputKey(entry.input), entry.before]));
  const tokens = [...vocabularyTokens].filter((token) => !token.startsWith("reset:")).sort(compareText);

  for (const token of tokens) {
    for (const keyword of GLOBAL_KEYWORDS) {
      const allToken = `reset:${keyword}`;
      const input = [token, allToken];
      addRecord(records, { relation: "all-boundary", input, baselineOutput: approvedBaselines.get(allowlistInputKey(input)) ?? `${token} ${allToken}` });
      addRecord(records, { relation: "all-boundary", input: [allToken, token], baselineOutput: `${allToken} ${token}` });
    }
  }
}

/** Build the deterministic semantic corpus consumed by the vocabulary merge audit. */
export function buildVocabularyMergeCorpus(tables) {
  const records = new Map();
  const vocabularyTokens = new Set();
  for (const record of EXPLICIT_RECORDS) addRecord(records, record);

  const categories = Object.entries(tables).sort(([left], [right]) => compareText(left, right));
  for (const [, pages] of categories) {
    const orderedPages = Object.entries(pages).sort(([left], [right]) => compareText(left, right));
    for (const [property, rows] of orderedPages) addPageRecords(records, property, rows, vocabularyTokens);
  }
  addAllBoundaryRecords(records, vocabularyTokens);

  return [...records.values()].sort((left, right) => compareText(left.relation, right.relation) || compareText(left.input.join(" "), right.input.join(" ")) || compareText(left.baselineOutput, right.baselineOutput));
}

function allowlistInputKey(input) {
  return input.join("\0");
}

/** Validate exact, sorted all-boundary approvals against a generated corpus. */
export function validateVocabularyMergeAllowlist(allowlist, corpus) {
  if (!Array.isArray(allowlist)) return { entryCount: 0, acceptedTokenCount: 0, usedEntryCount: 0, errors: ["vocabulary merge allowlist must be an array"] };

  const errors = [];
  const acceptedTokens = new Set();
  const corpusRecords = new Map(corpus.filter((record) => record.relation === "all-boundary").map((record) => [allowlistInputKey(record.input), record]));
  const seen = new Set();
  let previousSortKey;
  let usedEntryCount = 0;

  for (const [index, entry] of allowlist.entries()) {
    const keys = entry != null && typeof entry === "object" && !Array.isArray(entry) ? Object.keys(entry) : [];
    if (keys.join("\0") !== "input\0before\0after\0reason") errors.push(`allowlist entry ${index} must use stable keys input, before, after, reason`);
    const input = Array.isArray(entry?.input) ? entry.input : [];
    if (input.length !== 2 || !input.every((token) => typeof token === "string")) errors.push(`allowlist entry ${index} must contain exactly two raw input tokens`);
    const [token, allToken] = input;
    if (typeof token === "string") acceptedTokens.add(token);
    if (entry?.reason !== "v02-all-boundary") errors.push(`allowlist entry ${index} must use reason "v02-all-boundary"`);
    if (input.some((raw) => typeof raw === "string" && raw.includes("*"))) errors.push(`allowlist entry ${index} contains a forbidden wildcard token`);
    if (typeof token !== "string" || typeof allToken !== "string" || !GLOBAL_KEYWORD_SET.has(allToken.slice(6)) || !allToken.startsWith("reset:") || token.startsWith("reset:")) errors.push(`allowlist entry ${index} must describe one vocabulary token followed by one reset:* token emitting CSS all`);
    if (entry?.before !== allToken || entry?.after !== `${token} ${allToken}`) errors.push(`allowlist entry ${index} must record the exact before and after output`);

    const inputKey = allowlistInputKey(input);
    const sortKey = input.join(" ");
    if (previousSortKey != null && compareText(previousSortKey, sortKey) > 0) errors.push(`allowlist entry ${index} is not sorted by joined raw input`);
    previousSortKey = sortKey;
    if (seen.has(inputKey)) errors.push(`allowlist entry ${index} duplicates ${input.join(" ")}`);
    seen.add(inputKey);

    const record = corpusRecords.get(inputKey);
    if (record == null || record.baselineOutput !== entry?.before) errors.push(`allowlist entry ${index} does not match a generated all-boundary corpus record`);
    else usedEntryCount++;
  }

  return { entryCount: allowlist.length, acceptedTokenCount: acceptedTokens.size, usedEntryCount, errors };
}

function mergerOutput(merge, input) {
  try {
    const output = merge(...input);
    return typeof output === "string" ? { output } : { error: `returned ${typeof output}` };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}

/** Compare a corpus across local and composed mergers, including repeat calls. */
export function auditVocabularyMergeCorpus(corpus, mergers, allowlist = ALL_BOUNDARY_ALLOWLIST) {
  const allowlistSummary = validateVocabularyMergeAllowlist(allowlist, corpus);
  const approvals = new Map(allowlist.map((entry) => [allowlistInputKey(entry.input), entry]));
  const details = [];
  let comparisonCount = 0;
  let baselineChangeCount = 0;
  let mismatchCount = 0;
  let unallowlistedChangeCount = 0;
  let repeatMismatchCount = 0;

  function compareOutput(record, variant, phase, result, expected, approval, firstOutput) {
    comparisonCount++;
    const label = `${variant.name} ${phase}`;
    if (result.error != null) {
      mismatchCount++;
      if (details.length < 50) details.push(`${label} threw/failed for ${record.input.join(" ")}: ${result.error}`);
      return;
    }
    if (result.output !== expected) {
      mismatchCount++;
      if (details.length < 50) details.push(`${label} returned ${JSON.stringify(result.output)} for ${record.input.join(" ")}; expected ${JSON.stringify(expected)}`);
    }
    if (result.output !== record.baselineOutput && (approval == null || result.output !== approval.after)) {
      unallowlistedChangeCount++;
      if (details.length < 50) details.push(`${label} produced unallowlisted baseline change for ${record.input.join(" ")}`);
    }
    if (phase === "repeat" && result.output !== firstOutput) {
      repeatMismatchCount++;
      if (details.length < 50) details.push(`${label} was not repeatable for ${record.input.join(" ")}`);
    }
  }

  for (const record of corpus) {
    const inputKey = allowlistInputKey(record.input);
    const candidateApproval = approvals.get(inputKey);
    const approval = candidateApproval?.before === record.baselineOutput ? candidateApproval : undefined;
    const expected = approval?.after ?? record.baselineOutput;
    if (expected !== record.baselineOutput) baselineChangeCount++;
    const local = record.relation.startsWith("icon-") ? { name: "icon-local", merge: mergers.iconLocal } : { name: "standard-local", merge: mergers.standardLocal };
    const variants = [local, ...mergers.variants];

    for (const variant of variants) {
      const first = mergerOutput(variant.merge, record.input);
      compareOutput(record, variant, "first", first, expected, approval);
      const repeat = mergerOutput(variant.merge, record.input);
      compareOutput(record, variant, "repeat", repeat, expected, approval, first.output);
    }
  }

  return {
    corpusCount: corpus.length,
    comparisonCount,
    baselineChangeCount,
    mismatchCount,
    unallowlistedChangeCount,
    repeatMismatchCount,
    allowlist: allowlistSummary,
    details,
  };
}

async function loadOfficialMergers() {
  const [{ createMerger }, standard, icons, unified] = await Promise.all([import("../packages-engine/merge/src/index.ts"), import("../packages-presets/preset-standard/src/merge.ts"), import("../packages-presets/preset-icons/src/merge.ts"), import("../packages-integrations/teacss/src/index.ts")]);
  const plugins = [standard.standardMergePlugin, icons.iconMergePlugin];
  return {
    standardLocal: standard.cn,
    iconLocal: icons.cn,
    variants: [
      { name: "explicit-composition", merge: createMerger({ plugins }) },
      { name: "unified", merge: unified.cn },
      { name: "official-standard-icon-order", merge: createMerger({ plugins, cache: false }) },
      { name: "official-icon-standard-order", merge: createMerger({ plugins: [...plugins].reverse(), cache: false }) },
      { name: "cache-enabled", merge: createMerger({ plugins }) },
      { name: "cache-disabled", merge: createMerger({ plugins, cache: false }) },
    ],
  };
}

export async function auditVocabularyMergeTables(tables) {
  const corpus = buildVocabularyMergeCorpus(tables);
  const mergers = await loadOfficialMergers();
  return { corpus, result: auditVocabularyMergeCorpus(corpus, mergers) };
}

export async function runVocabularyMergeAuditCheck() {
  const tables = (await import("../stories/_vocab/tables.generated.ts")).default;
  const { corpus, result } = await auditVocabularyMergeTables(tables);
  const relationCounts = {};
  for (const record of corpus) relationCounts[record.relation] = (relationCounts[record.relation] ?? 0) + 1;
  const relations = Object.entries(relationCounts)
    .sort(([left], [right]) => compareText(left, right))
    .map(([relation, count]) => `${relation}=${count}`)
    .join(" ");
  const unusedAllowlistEntries = result.allowlist.entryCount - result.allowlist.usedEntryCount;

  console.log(`vocabulary merge corpus records=${result.corpusCount} ${relations}`);
  console.log(`allowlist entries=${result.allowlist.entryCount} accepted-tokens=${result.allowlist.acceptedTokenCount} used=${result.allowlist.usedEntryCount} unused=${unusedAllowlistEntries}`);
  console.log(`comparisons=${result.comparisonCount} baseline-changes=${result.baselineChangeCount} mismatches=${result.mismatchCount} unallowlisted=${result.unallowlistedChangeCount} repeat-mismatches=${result.repeatMismatchCount}`);

  const failed = result.allowlist.errors.length > 0 || result.mismatchCount > 0 || result.unallowlistedChangeCount > 0 || result.repeatMismatchCount > 0 || unusedAllowlistEntries !== 0;
  if (failed) {
    for (const error of result.allowlist.errors) console.error(`  - ${error}`);
    for (const detail of result.details) console.error(`  - ${detail}`);
    return false;
  }
  console.log("✓ vocabulary merge audit: every local/composed/order/cache/repeat comparison matches its approved baseline");
  return true;
}

if (import.meta.main) {
  if (!process.argv.includes("--check")) {
    console.error("Usage: bun run scripts/vocab-merge-audit.mjs --check");
    process.exitCode = 1;
  } else if (!(await runVocabularyMergeAuditCheck())) {
    process.exitCode = 1;
  }
}
