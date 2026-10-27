// Pure comparison logic for `check:rust-parity`: normalizes what the TS
// generator and the Rust engine emit for each token and for the assembled
// sheet, classifies the differences, and diffs the result against the
// reviewed baseline. No I/O and no engine access, so it is unit-testable.
import { createHash } from "node:crypto";

export const UNREVIEWED = "TODO";

const I32_MIN = -2147483648;
const I32_MAX = 2147483647;

/**
 * Rust stores `sort` as an i32 and maps the TS infinities to its bounds, so
 * both spellings of "first" and "last" compare equal.
 */
function normalizeSort(sort) {
  if (sort == null) return null;
  if (sort <= I32_MIN) return I32_MIN;
  if (sort >= I32_MAX) return I32_MAX;
  return sort;
}

/**
 * The index just past an escape, string or comment starting at `index`, or
 * -1 when none starts there. Their contents never count as CSS structure.
 */
function skipOpaque(text, index) {
  const char = text[index];
  if (char === "\\") return index + 2;
  if (char === '"' || char === "'") {
    let end = index + 1;
    while (end < text.length && text[end] !== char) end += text[end] === "\\" ? 2 : 1;
    return end + 1;
  }
  if (char === "/" && text[index + 1] === "*") {
    const end = text.indexOf("*/", index + 2);
    return end === -1 ? text.length : end + 2;
  }
  return -1;
}

function scanCss(text, visit) {
  let parens = 0;
  for (let index = 0; index < text.length; ) {
    const skipped = skipOpaque(text, index);
    if (skipped !== -1) {
      index = skipped;
      continue;
    }
    const char = text[index];
    if (char === "(") parens++;
    else if (char === ")") parens--;
    visit(char, parens, index);
    index++;
  }
}

export function normalizeWhitespace(text) {
  let out = "";
  let space = false;
  for (let index = 0; index < text.length; ) {
    const skipped = skipOpaque(text, index);
    const isComment = skipped !== -1 && text[index] === "/";
    if (isComment || (skipped === -1 && /\s/.test(text[index]))) {
      space = true;
      index = isComment ? skipped : index + 1;
      continue;
    }
    const end = skipped === -1 ? index + 1 : Math.min(skipped, text.length);
    if (space && out) out += " ";
    space = false;
    out += text.slice(index, end);
    index = end;
  }
  return out;
}

export function normalizeSelector(selector) {
  return selector == null ? null : normalizeWhitespace(selector).replace(/\s*,\s*/g, ",");
}

function splitTopLevel(text, separator) {
  const parts = [];
  let start = 0;
  scanCss(text, (char, parens, index) => {
    if (char === separator && parens === 0) {
      parts.push(text.slice(start, index));
      start = index + 1;
    }
  });
  parts.push(text.slice(start));
  return parts.map(normalizeWhitespace).filter(Boolean);
}

function normalizeDeclaration(declaration) {
  const colon = declaration.indexOf(":");
  if (colon === -1) return declaration;
  const property = declaration.slice(0, colon).trim();
  const value = declaration
    .slice(colon + 1)
    .trim()
    .replace(/\s*!\s*important$/i, " !important");
  return `${property}:${value}`;
}

/**
 * Declarations in emitted order. Order is kept because it decides the cascade
 * inside a block whenever a property repeats (fallbacks) or a shorthand and
 * its longhand meet; telling a harmless reorder from those needs property
 * knowledge, so a reorder is reported as its own kind for review instead.
 */
export function normalizeDeclarations(body) {
  return splitTopLevel(body, ";").map(normalizeDeclaration);
}

/**
 * The fields of one stringified utility that decide emitted CSS. `index`
 * (rule position) is engine-internal and differs by design; the context and
 * autocomplete metadata do not reach the stylesheet.
 */
export function normalizeRule({ selector, body, parent, layer, sort, noMerge }) {
  return {
    layer: layer ?? "default",
    sort: normalizeSort(sort),
    noMerge: noMerge === true,
    parent: parent == null ? null : normalizeWhitespace(parent),
    selector: normalizeSelector(selector),
    declarations: normalizeDeclarations(body),
  };
}

/** TS `StringifiedUtil` tuple: [index, selector, body, parent, meta, context, noMerge]. */
export function fromTsUtil(util) {
  const meta = util[4];
  return normalizeRule({ selector: util[1], body: util[2], parent: util[3], layer: meta?.layer, sort: meta?.sort, noMerge: util[6] ?? meta?.noMerge });
}

export function fromRustUtil(util) {
  return normalizeRule({ selector: util.selector, body: util.body, parent: util.parent, layer: util.meta?.layer, sort: util.meta?.sort, noMerge: util.noMerge ?? util.meta?.noMerge });
}

const RULE_FIELDS = ["layer", "sort", "noMerge", "parent", "selector"];

function sameJson(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function differenceKinds(tsRules, rustRules) {
  if (tsRules.length !== rustRules.length) return ["rule-count"];
  const kinds = new Set();
  for (let index = 0; index < tsRules.length; index++) {
    const ts = tsRules[index];
    const rust = rustRules[index];
    for (const field of RULE_FIELDS) {
      if (!sameJson(ts[field], rust[field])) kinds.add(field);
    }
    if (!sameJson(ts.declarations, rust.declarations)) {
      kinds.add(sameJson([...ts.declarations].sort(), [...rust.declarations].sort()) ? "declaration-order" : "declarations");
    }
  }
  if (kinds.size > 0) {
    const key = (rule) => JSON.stringify(rule);
    if (sameJson(tsRules.map(key).sort(), rustRules.map(key).sort())) return ["rule-order"];
  }
  return [...kinds].sort();
}

export function fingerprint(tsRules, rustRules) {
  return createHash("sha256")
    .update(JSON.stringify([tsRules, rustRules]))
    .digest("hex")
    .slice(0, 12);
}

/**
 * Classifies every token. `tsOutputs` and `rustOutputs` map a token to its
 * normalized rules; a token absent from a map (or with no rules) emitted
 * nothing on that side.
 */
export function compareTokens(tokens, tsOutputs, rustOutputs) {
  const results = [];
  for (const token of tokens) {
    const ts = tsOutputs.get(token) ?? [];
    const rust = rustOutputs.get(token) ?? [];
    if (ts.length === 0 && rust.length === 0) results.push({ token, status: "unmatched" });
    else if (rust.length === 0) results.push({ token, status: "ts-only", fingerprint: fingerprint(ts, rust) });
    else if (ts.length === 0) results.push({ token, status: "rust-only", fingerprint: fingerprint(ts, rust) });
    else {
      const kinds = differenceKinds(ts, rust);
      if (kinds.length === 0) results.push({ token, status: "equal" });
      else results.push({ token, status: "different", kinds, fingerprint: fingerprint(ts, rust) });
    }
  }
  return results;
}

/**
 * Flattens a stylesheet into leaf blocks: each style rule (or declaration
 * block of an at-rule such as `@property`) with the preludes of the at-rules
 * that enclose it, normalized into one comparable string.
 */
export function parseBlocks(css) {
  const blocks = [];
  const frames = [{ prelude: null, pending: 0, lastSemicolon: -1, declarations: "", hasChildren: false }];
  scanCss(css, (char, parens, index) => {
    if (parens !== 0) return;
    const frame = frames.at(-1);
    if (char === ";") frame.lastSemicolon = index;
    else if (char === "{") {
      const split = Math.max(frame.pending, frame.lastSemicolon + 1);
      frame.declarations += css.slice(frame.pending, split);
      frame.hasChildren = true;
      frames.push({ prelude: normalizeSelector(css.slice(split, index)), pending: index + 1, lastSemicolon: -1, declarations: "", hasChildren: false });
    } else if (char === "}" && frames.length > 1) {
      frames.pop();
      const declarations = normalizeDeclarations(frame.declarations + css.slice(frame.pending, index));
      if (!frame.hasChildren || declarations.length > 0) {
        const preludes = [...frames.slice(1).map((enclosing) => enclosing.prelude), frame.prelude];
        blocks.push(`${preludes.join(" ")}{${declarations.join(";")}}`);
      }
      const enclosing = frames.at(-1);
      enclosing.pending = index + 1;
      enclosing.lastSemicolon = -1;
    }
  });
  return blocks;
}

function longestIncreasingSubsequence(values) {
  const tails = [];
  const previous = new Array(values.length);
  for (let index = 0; index < values.length; index++) {
    let low = 0;
    let high = tails.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (values[tails[middle]] < values[index]) low = middle + 1;
      else high = middle;
    }
    previous[index] = low > 0 ? tails[low - 1] : -1;
    tails[low] = index;
  }
  const kept = new Set();
  for (let index = tails.at(-1) ?? -1; index !== -1; index = previous[index]) kept.add(index);
  return kept;
}

function numberOccurrences(blocks) {
  const seen = new Map();
  return blocks.map((block) => {
    const count = seen.get(block) ?? 0;
    seen.set(block, count + 1);
    return count === 0 ? block : `${block}#${count + 1}`;
  });
}

/**
 * Compares the assembled sheet layer by layer. A block present on one side
 * only is `ts-only`/`rust-only` (typically a different selector merge); among
 * the shared blocks, those outside one longest common ordering are `moved`.
 */
export function compareSheets(tsLayers, rustLayers) {
  const entries = [];
  const names = [...new Set([...tsLayers.keys(), ...rustLayers.keys()])];
  for (const layer of names) {
    const ts = numberOccurrences(parseBlocks(tsLayers.get(layer) ?? ""));
    const rust = numberOccurrences(parseBlocks(rustLayers.get(layer) ?? ""));
    const tsSet = new Set(ts);
    const rustPositions = new Map(rust.map((block, index) => [block, index]));
    for (const block of ts) if (!rustPositions.has(block)) entries.push({ layer, kind: "ts-only", block });
    for (const block of rust) if (!tsSet.has(block)) entries.push({ layer, kind: "rust-only", block });
    const shared = ts.filter((block) => rustPositions.has(block));
    const kept = longestIncreasingSubsequence(shared.map((block) => rustPositions.get(block)));
    shared.forEach((block, index) => {
      if (!kept.has(index)) entries.push({ layer, kind: "moved", block });
    });
  }
  return entries;
}

export function sheetEntryKey({ layer, kind, block }) {
  return `${layer}\u0000${kind}\u0000${block}`;
}

/**
 * Diffs current results against the baseline. `drift` lists what the
 * baseline does not cover (a new difference, or a recorded token whose
 * status or output changed); `resolved` lists baseline entries that no
 * longer differ; `unreviewed` lists entries still carrying the placeholder.
 */
export function diffBaseline({ tokens, sheet }, baseline) {
  const baselineTokens = baseline.tokens ?? {};
  const drift = { tokens: [], sheet: [] };
  const resolved = { tokens: [], sheet: [] };
  const differing = tokens.filter((result) => result.status !== "equal" && result.status !== "unmatched");
  const differingNames = new Set(differing.map((result) => result.token));
  for (const result of differing) {
    const recorded = baselineTokens[result.token];
    if (!recorded || recorded.status !== result.status || recorded.fingerprint !== result.fingerprint) drift.tokens.push(result);
  }
  for (const token of Object.keys(baselineTokens)) if (!differingNames.has(token)) resolved.tokens.push(token);

  const baselineSheet = new Map((baseline.sheet ?? []).map((entry) => [sheetEntryKey(entry), entry]));
  const currentSheet = new Set(sheet.map(sheetEntryKey));
  for (const entry of sheet) if (!baselineSheet.has(sheetEntryKey(entry))) drift.sheet.push(entry);
  for (const [key, entry] of baselineSheet) if (!currentSheet.has(key)) resolved.sheet.push(entry);

  const unreviewed = [
    ...Object.entries(baselineTokens)
      .filter(([, entry]) => entry.reason === UNREVIEWED)
      .map(([token]) => token),
    ...(baseline.sheet ?? []).filter((entry) => entry.reason === UNREVIEWED).map((entry) => `${entry.layer} ${entry.kind} ${entry.block}`),
  ];
  return { drift, resolved, unreviewed };
}

/**
 * The baseline for the current results. Reasons already reviewed for an
 * unchanged entry carry over; anything new gets the placeholder.
 */
export function buildBaseline({ tokens, sheet }, previous = {}) {
  const nextTokens = {};
  for (const result of tokens) {
    if (result.status === "equal" || result.status === "unmatched") continue;
    const recorded = previous.tokens?.[result.token];
    const reason = recorded && recorded.status === result.status && recorded.fingerprint === result.fingerprint ? recorded.reason : (recorded?.reason ?? UNREVIEWED);
    nextTokens[result.token] = { status: result.status, reason, fingerprint: result.fingerprint };
  }
  const previousSheet = new Map((previous.sheet ?? []).map((entry) => [sheetEntryKey(entry), entry]));
  const nextSheet = sheet.map((entry) => ({ ...entry, reason: previousSheet.get(sheetEntryKey(entry))?.reason ?? UNREVIEWED })).sort((left, right) => (sheetEntryKey(left) < sheetEntryKey(right) ? -1 : 1));
  return { tokens: Object.fromEntries(Object.entries(nextTokens).sort(([left], [right]) => (left < right ? -1 : 1))), sheet: nextSheet };
}
