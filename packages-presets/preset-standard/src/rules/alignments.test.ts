import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

// ── Alignment ─────────────────────────────────────────────────────────────────
// One block per property; every value is asserted for BOTH the short prefix and the
// full-name alias, including all five global keywords and negatives.
// justify-content + all align-* use the align map (start/end → flex-start/flex-end);
// justify-items/justify-self and all place-* keep start/end (place map).

describe("justify-content (justify-content)", () => {
  // `justify-c:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("justify-c:center", "");
  // full-name
  assertRule("justify-content:center", ".justify-content\\:center{justify-content:center;}");
  assertRule("justify-content:center-safe", ".justify-content\\:center-safe{justify-content:safe center;}");
  assertRule("justify-content:start", ".justify-content\\:start{justify-content:flex-start;}");
  assertRule("justify-content:end", ".justify-content\\:end{justify-content:flex-end;}");
  assertRule("justify-content:end-safe", ".justify-content\\:end-safe{justify-content:safe flex-end;}");
  assertRule("justify-content:normal", ".justify-content\\:normal{justify-content:normal;}");
  assertRule("justify-content:between", ".justify-content\\:between{justify-content:space-between;}");
  assertRule("justify-content:around", ".justify-content\\:around{justify-content:space-around;}");
  assertRule("justify-content:evenly", ".justify-content\\:evenly{justify-content:space-evenly;}");
  assertRule("justify-content:stretch", ".justify-content\\:stretch{justify-content:stretch;}");
  assertRule("justify-content:baseline", "");
  assertRule("justify-content:inherit", ".justify-content\\:inherit{justify-content:inherit;}");
  assertRule("justify-content:initial", ".justify-content\\:initial{justify-content:initial;}");
  assertRule("justify-content:revert", ".justify-content\\:revert{justify-content:revert;}");
  assertRule("justify-content:revert-layer", ".justify-content\\:revert-layer{justify-content:revert-layer;}");
  assertRule("justify-content:unset", ".justify-content\\:unset{justify-content:unset;}");

  assertMerge(["justify-content:center", "justify-content:start"], "justify-content:start");
  assertMerge(["justify-content:center!", "justify-content:start"], "justify-content:center!");
  assertMerge(["justify-content:center@hover", "justify-content:start"], "justify-content:center@hover justify-content:start");
  assertMerge(["justify-content:center@hover", "justify-content:start@hover"], "justify-content:start@hover");
});

describe("justify-items (justify-items)", () => {
  // `justify-i:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("justify-i:center", "");
  // full-name
  assertRule("justify-items:center", ".justify-items\\:center{justify-items:center;}");
  assertRule("justify-items:center-safe", ".justify-items\\:center-safe{justify-items:safe center;}");
  assertRule("justify-items:start", ".justify-items\\:start{justify-items:start;}");
  assertRule("justify-items:end", ".justify-items\\:end{justify-items:end;}");
  assertRule("justify-items:end-safe", ".justify-items\\:end-safe{justify-items:safe end;}");
  assertRule("justify-items:normal", ".justify-items\\:normal{justify-items:normal;}");
  assertRule("justify-items:stretch", ".justify-items\\:stretch{justify-items:stretch;}");
  assertRule("justify-items:inherit", ".justify-items\\:inherit{justify-items:inherit;}");
  assertRule("justify-items:initial", ".justify-items\\:initial{justify-items:initial;}");
  assertRule("justify-items:revert", ".justify-items\\:revert{justify-items:revert;}");
  assertRule("justify-items:revert-layer", ".justify-items\\:revert-layer{justify-items:revert-layer;}");
  assertRule("justify-items:unset", ".justify-items\\:unset{justify-items:unset;}");

  assertMerge(["justify-items:center", "justify-items:start"], "justify-items:start");
  assertMerge(["justify-items:center!", "justify-items:start"], "justify-items:center!");
  assertMerge(["justify-items:center@hover", "justify-items:start"], "justify-items:center@hover justify-items:start");
  assertMerge(["justify-items:center@hover", "justify-items:start@hover"], "justify-items:start@hover");
});

describe("justify-self (justify-self)", () => {
  // `justify-s:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("justify-s:center", "");
  // full-name
  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
  assertRule("justify-self:center", ".justify-self\\:center{justify-self:center;}");
  assertRule("justify-self:center-safe", ".justify-self\\:center-safe{justify-self:safe center;}");
  assertRule("justify-self:start", ".justify-self\\:start{justify-self:start;}");
  assertRule("justify-self:end", ".justify-self\\:end{justify-self:end;}");
  assertRule("justify-self:end-safe", ".justify-self\\:end-safe{justify-self:safe end;}");
  assertRule("justify-self:stretch", ".justify-self\\:stretch{justify-self:stretch;}");
  assertRule("justify-self:inherit", ".justify-self\\:inherit{justify-self:inherit;}");
  assertRule("justify-self:initial", ".justify-self\\:initial{justify-self:initial;}");
  assertRule("justify-self:revert", ".justify-self\\:revert{justify-self:revert;}");
  assertRule("justify-self:revert-layer", ".justify-self\\:revert-layer{justify-self:revert-layer;}");
  assertRule("justify-self:unset", ".justify-self\\:unset{justify-self:unset;}");

  assertMerge(["justify-self:center", "justify-self:start"], "justify-self:start");
  assertMerge(["justify-self:center!", "justify-self:start"], "justify-self:center!");
  assertMerge(["justify-self:center@hover", "justify-self:start"], "justify-self:center@hover justify-self:start");
  assertMerge(["justify-self:center@hover", "justify-self:start@hover"], "justify-self:start@hover");
});

describe("align-content (align-content)", () => {
  // `align-c:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("align-c:center", "");
  // full-name
  assertRule("align-content:center", ".align-content\\:center{align-content:center;}");
  assertRule("align-content:start", ".align-content\\:start{align-content:flex-start;}");
  assertRule("align-content:end", ".align-content\\:end{align-content:flex-end;}");
  assertRule("align-content:normal", ".align-content\\:normal{align-content:normal;}");
  assertRule("align-content:between", ".align-content\\:between{align-content:space-between;}");
  assertRule("align-content:around", ".align-content\\:around{align-content:space-around;}");
  assertRule("align-content:evenly", ".align-content\\:evenly{align-content:space-evenly;}");
  assertRule("align-content:baseline", ".align-content\\:baseline{align-content:baseline;}");
  assertRule("align-content:stretch", ".align-content\\:stretch{align-content:stretch;}");
  assertRule("align-content:inherit", ".align-content\\:inherit{align-content:inherit;}");
  assertRule("align-content:initial", ".align-content\\:initial{align-content:initial;}");
  assertRule("align-content:revert", ".align-content\\:revert{align-content:revert;}");
  assertRule("align-content:revert-layer", ".align-content\\:revert-layer{align-content:revert-layer;}");
  assertRule("align-content:unset", ".align-content\\:unset{align-content:unset;}");

  assertMerge(["align-content:center", "align-content:start"], "align-content:start");
  assertMerge(["align-content:center!", "align-content:start"], "align-content:center!");
  assertMerge(["align-content:center@hover", "align-content:start"], "align-content:center@hover align-content:start");
  assertMerge(["align-content:center@hover", "align-content:start@hover"], "align-content:start@hover");
});

describe("align-items (align-items)", () => {
  // `align-i:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("align-i:center", "");
  // full-name
  assertRule("align-items:center", ".align-items\\:center{align-items:center;}");
  assertRule("align-items:center-safe", ".align-items\\:center-safe{align-items:safe center;}");
  assertRule("align-items:start", ".align-items\\:start{align-items:flex-start;}");
  assertRule("align-items:end", ".align-items\\:end{align-items:flex-end;}");
  assertRule("align-items:end-safe", ".align-items\\:end-safe{align-items:safe flex-end;}");
  assertRule("align-items:baseline", ".align-items\\:baseline{align-items:baseline;}");
  assertRule("align-items:baseline-last", ".align-items\\:baseline-last{align-items:last baseline;}");
  assertRule("align-items:stretch", ".align-items\\:stretch{align-items:stretch;}");
  assertRule("align-items:inherit", ".align-items\\:inherit{align-items:inherit;}");
  assertRule("align-items:initial", ".align-items\\:initial{align-items:initial;}");
  assertRule("align-items:revert", ".align-items\\:revert{align-items:revert;}");
  assertRule("align-items:revert-layer", ".align-items\\:revert-layer{align-items:revert-layer;}");
  assertRule("align-items:unset", ".align-items\\:unset{align-items:unset;}");
  // legacy `items:` prefix removed in favour of align-i:
  assertRule("items:center", "");

  assertMerge(["align-items:center", "align-items:start"], "align-items:start");
  assertMerge(["align-items:center!", "align-items:start"], "align-items:center!");
  assertMerge(["align-items:center@hover", "align-items:start"], "align-items:center@hover align-items:start");
  assertMerge(["align-items:center@hover", "align-items:start@hover"], "align-items:start@hover");
});

describe("align-self (align-self)", () => {
  // `align-s:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("align-s:center", "");
  // full-name
  assertRule("align-self:auto", ".align-self\\:auto{align-self:auto;}");
  assertRule("align-self:center", ".align-self\\:center{align-self:center;}");
  assertRule("align-self:center-safe", ".align-self\\:center-safe{align-self:safe center;}");
  assertRule("align-self:start", ".align-self\\:start{align-self:flex-start;}");
  assertRule("align-self:end", ".align-self\\:end{align-self:flex-end;}");
  assertRule("align-self:end-safe", ".align-self\\:end-safe{align-self:safe flex-end;}");
  assertRule("align-self:baseline", ".align-self\\:baseline{align-self:baseline;}");
  assertRule("align-self:baseline-last", ".align-self\\:baseline-last{align-self:last baseline;}");
  assertRule("align-self:stretch", ".align-self\\:stretch{align-self:stretch;}");
  assertRule("align-self:inherit", ".align-self\\:inherit{align-self:inherit;}");
  assertRule("align-self:initial", ".align-self\\:initial{align-self:initial;}");
  assertRule("align-self:revert", ".align-self\\:revert{align-self:revert;}");
  assertRule("align-self:revert-layer", ".align-self\\:revert-layer{align-self:revert-layer;}");
  assertRule("align-self:unset", ".align-self\\:unset{align-self:unset;}");
  // legacy `self:` prefix removed in favour of align-s:
  assertRule("self:end", "");

  assertMerge(["align-self:center", "align-self:start"], "align-self:start");
  assertMerge(["align-self:center!", "align-self:start"], "align-self:center!");
  assertMerge(["align-self:center@hover", "align-self:start"], "align-self:center@hover align-self:start");
  assertMerge(["align-self:center@hover", "align-self:start@hover"], "align-self:start@hover");
});

describe("place-content (place-content)", () => {
  // `place-c:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("place-c:center", "");
  // full-name
  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-content:center-safe", ".place-content\\:center-safe{place-content:safe center;}");
  assertRule("place-content:start", ".place-content\\:start{place-content:start;}");
  assertRule("place-content:end", ".place-content\\:end{place-content:end;}");
  assertRule("place-content:end-safe", ".place-content\\:end-safe{place-content:safe end;}");
  assertRule("place-content:between", ".place-content\\:between{place-content:space-between;}");
  assertRule("place-content:around", ".place-content\\:around{place-content:space-around;}");
  assertRule("place-content:evenly", ".place-content\\:evenly{place-content:space-evenly;}");
  assertRule("place-content:stretch", ".place-content\\:stretch{place-content:stretch;}");
  assertRule("place-content:baseline", "");
  assertRule("place-content:inherit", ".place-content\\:inherit{place-content:inherit;}");
  assertRule("place-content:initial", ".place-content\\:initial{place-content:initial;}");
  assertRule("place-content:revert", ".place-content\\:revert{place-content:revert;}");
  assertRule("place-content:revert-layer", ".place-content\\:revert-layer{place-content:revert-layer;}");
  assertRule("place-content:unset", ".place-content\\:unset{place-content:unset;}");

  for (const narrow of ["align-content:start", "justify-content:start"]) {
    assertMerge(["place-content:center", narrow], `place-content:center ${narrow}`);
    assertMerge([narrow, "place-content:center"], "place-content:center");
  }
  assertMerge(["place-content:center", "place-content:start"], "place-content:start");
  assertMerge(["place-content:center!", "align-content:start"], "place-content:center!");
  assertMerge(["align-content:start", "place-content:center!"], "place-content:center!");
  assertMerge(["place-content:center@hover", "align-content:start"], "place-content:center@hover align-content:start");
  assertMerge(["place-content:center@hover", "align-content:start@hover"], "place-content:center@hover align-content:start@hover");
});

describe("place-items (place-items)", () => {
  // `place-i:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("place-i:center", "");
  // full-name
  assertRule("place-items:center", ".place-items\\:center{place-items:center;}");
  assertRule("place-items:center-safe", ".place-items\\:center-safe{place-items:safe center;}");
  assertRule("place-items:start", ".place-items\\:start{place-items:start;}");
  assertRule("place-items:end", ".place-items\\:end{place-items:end;}");
  assertRule("place-items:end-safe", ".place-items\\:end-safe{place-items:safe end;}");
  assertRule("place-items:baseline", ".place-items\\:baseline{place-items:baseline;}");
  assertRule("place-items:stretch", ".place-items\\:stretch{place-items:stretch;}");
  assertRule("place-items:inherit", ".place-items\\:inherit{place-items:inherit;}");
  assertRule("place-items:initial", ".place-items\\:initial{place-items:initial;}");
  assertRule("place-items:revert", ".place-items\\:revert{place-items:revert;}");
  assertRule("place-items:revert-layer", ".place-items\\:revert-layer{place-items:revert-layer;}");
  assertRule("place-items:unset", ".place-items\\:unset{place-items:unset;}");

  for (const narrow of ["align-items:start", "justify-items:start"]) {
    assertMerge(["place-items:center", narrow], `place-items:center ${narrow}`);
    assertMerge([narrow, "place-items:center"], "place-items:center");
  }
  assertMerge(["place-items:center", "place-items:start"], "place-items:start");
  assertMerge(["place-items:center!", "align-items:start"], "place-items:center!");
  assertMerge(["align-items:start", "place-items:center!"], "place-items:center!");
  assertMerge(["place-items:center@hover", "align-items:start"], "place-items:center@hover align-items:start");
  assertMerge(["place-items:center@hover", "align-items:start@hover"], "place-items:center@hover align-items:start@hover");
});

describe("place-self (place-self)", () => {
  // `place-s:` short prefix is removed — yields nothing for any value (keyword or global)
  assertRule("place-s:center", "");
  // full-name
  assertRule("place-self:auto", ".place-self\\:auto{place-self:auto;}");
  assertRule("place-self:center", ".place-self\\:center{place-self:center;}");
  assertRule("place-self:center-safe", ".place-self\\:center-safe{place-self:safe center;}");
  assertRule("place-self:start", ".place-self\\:start{place-self:start;}");
  assertRule("place-self:end", ".place-self\\:end{place-self:end;}");
  assertRule("place-self:end-safe", ".place-self\\:end-safe{place-self:safe end;}");
  assertRule("place-self:stretch", ".place-self\\:stretch{place-self:stretch;}");
  assertRule("place-self:inherit", ".place-self\\:inherit{place-self:inherit;}");
  assertRule("place-self:initial", ".place-self\\:initial{place-self:initial;}");
  assertRule("place-self:revert", ".place-self\\:revert{place-self:revert;}");
  assertRule("place-self:revert-layer", ".place-self\\:revert-layer{place-self:revert-layer;}");
  assertRule("place-self:unset", ".place-self\\:unset{place-self:unset;}");

  for (const narrow of ["align-self:start", "justify-self:start"]) {
    assertMerge(["place-self:center", narrow], `place-self:center ${narrow}`);
    assertMerge([narrow, "place-self:center"], "place-self:center");
  }
  assertMerge(["place-self:center", "place-self:start"], "place-self:start");
  assertMerge(["place-self:center!", "align-self:start"], "place-self:center!");
  assertMerge(["align-self:start", "place-self:center!"], "place-self:center!");
  assertMerge(["place-self:center@hover", "align-self:start"], "place-self:center@hover align-self:start");
  assertMerge(["place-self:center@hover", "align-self:start@hover"], "place-self:center@hover align-self:start@hover");
});
