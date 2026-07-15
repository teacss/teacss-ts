import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("justify-content (justify-content)", () => {
  assertRule("justify-c:center", "");

  assertRule("justify-content:center", ".justify-content\\:center{justify-content:center;}");
  assertRule("justify-content:safe-center", ".justify-content\\:safe-center{justify-content:safe center;}");
  assertRule("justify-content:start", ".justify-content\\:start{justify-content:flex-start;}");
  assertRule("justify-content:end", ".justify-content\\:end{justify-content:flex-end;}");
  assertRule("justify-content:safe-end", ".justify-content\\:safe-end{justify-content:safe flex-end;}");
  assertRule("justify-content:normal", ".justify-content\\:normal{justify-content:normal;}");
  assertRule("justify-content:between", "");
  assertRule("justify-content:around", "");
  assertRule("justify-content:evenly", "");
  assertRule("justify-content:space-between", ".justify-content\\:space-between{justify-content:space-between;}");
  assertRule("justify-content:space-around", ".justify-content\\:space-around{justify-content:space-around;}");
  assertRule("justify-content:space-evenly", ".justify-content\\:space-evenly{justify-content:space-evenly;}");
  assertRule("justify-content:stretch", ".justify-content\\:stretch{justify-content:stretch;}");
  assertRule("justify-content:[safe_start]", ".justify-content\\:\\[safe_start\\]{justify-content:safe start;}");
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
  assertRule("justify-i:center", "");

  assertRule("justify-items:center", ".justify-items\\:center{justify-items:center;}");
  assertRule("justify-items:safe-center", ".justify-items\\:safe-center{justify-items:safe center;}");
  assertRule("justify-items:start", ".justify-items\\:start{justify-items:start;}");
  assertRule("justify-items:end", ".justify-items\\:end{justify-items:end;}");
  assertRule("justify-items:safe-end", ".justify-items\\:safe-end{justify-items:safe end;}");
  assertRule("justify-items:normal", ".justify-items\\:normal{justify-items:normal;}");
  assertRule("justify-items:stretch", ".justify-items\\:stretch{justify-items:stretch;}");
  assertRule("justify-items:$alignment", ".justify-items\\:\\$alignment{justify-items:var(--alignment);}");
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
  assertRule("justify-s:center", "");

  assertRule("justify-self:auto", ".justify-self\\:auto{justify-self:auto;}");
  assertRule("justify-self:center", ".justify-self\\:center{justify-self:center;}");
  assertRule("justify-self:safe-center", ".justify-self\\:safe-center{justify-self:safe center;}");
  assertRule("justify-self:start", ".justify-self\\:start{justify-self:start;}");
  assertRule("justify-self:end", ".justify-self\\:end{justify-self:end;}");
  assertRule("justify-self:safe-end", ".justify-self\\:safe-end{justify-self:safe end;}");
  assertRule("justify-self:stretch", ".justify-self\\:stretch{justify-self:stretch;}");
  assertRule("justify-self:[self-start]", ".justify-self\\:\\[self-start\\]{justify-self:self-start;}");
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
  assertRule("align-c:center", "");

  assertRule("align-content:center", ".align-content\\:center{align-content:center;}");
  assertRule("align-content:start", ".align-content\\:start{align-content:flex-start;}");
  assertRule("align-content:end", ".align-content\\:end{align-content:flex-end;}");
  assertRule("align-content:normal", ".align-content\\:normal{align-content:normal;}");
  assertRule("align-content:between", "");
  assertRule("align-content:around", "");
  assertRule("align-content:evenly", "");
  assertRule("align-content:space-between", ".align-content\\:space-between{align-content:space-between;}");
  assertRule("align-content:space-around", ".align-content\\:space-around{align-content:space-around;}");
  assertRule("align-content:space-evenly", ".align-content\\:space-evenly{align-content:space-evenly;}");
  assertRule("align-content:baseline", ".align-content\\:baseline{align-content:baseline;}");
  assertRule("align-content:stretch", ".align-content\\:stretch{align-content:stretch;}");
  assertRule("align-content:$alignment", ".align-content\\:\\$alignment{align-content:var(--alignment);}");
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
  assertRule("align-i:center", "");

  assertRule("align-items:center", ".align-items\\:center{align-items:center;}");
  assertRule("align-items:safe-center", ".align-items\\:safe-center{align-items:safe center;}");
  assertRule("align-items:start", ".align-items\\:start{align-items:flex-start;}");
  assertRule("align-items:end", ".align-items\\:end{align-items:flex-end;}");
  assertRule("align-items:safe-end", ".align-items\\:safe-end{align-items:safe flex-end;}");
  assertRule("align-items:baseline", ".align-items\\:baseline{align-items:baseline;}");
  assertRule("align-items:last", ".align-items\\:last{align-items:last baseline;}");
  assertRule("align-items:stretch", ".align-items\\:stretch{align-items:stretch;}");
  assertRule("align-items:[unsafe_end]", ".align-items\\:\\[unsafe_end\\]{align-items:unsafe end;}");
  assertRule("align-items:inherit", ".align-items\\:inherit{align-items:inherit;}");
  assertRule("align-items:initial", ".align-items\\:initial{align-items:initial;}");
  assertRule("align-items:revert", ".align-items\\:revert{align-items:revert;}");
  assertRule("align-items:revert-layer", ".align-items\\:revert-layer{align-items:revert-layer;}");
  assertRule("align-items:unset", ".align-items\\:unset{align-items:unset;}");

  assertRule("items:center", "");

  assertMerge(["align-items:center", "align-items:start"], "align-items:start");
  assertMerge(["align-items:center!", "align-items:start"], "align-items:center!");
  assertMerge(["align-items:center@hover", "align-items:start"], "align-items:center@hover align-items:start");
  assertMerge(["align-items:center@hover", "align-items:start@hover"], "align-items:start@hover");
});

describe("align-self (align-self)", () => {
  assertRule("align-s:center", "");

  assertRule("align-self:auto", ".align-self\\:auto{align-self:auto;}");
  assertRule("align-self:center", ".align-self\\:center{align-self:center;}");
  assertRule("align-self:safe-center", ".align-self\\:safe-center{align-self:safe center;}");
  assertRule("align-self:start", ".align-self\\:start{align-self:flex-start;}");
  assertRule("align-self:end", ".align-self\\:end{align-self:flex-end;}");
  assertRule("align-self:safe-end", ".align-self\\:safe-end{align-self:safe flex-end;}");
  assertRule("align-self:baseline", ".align-self\\:baseline{align-self:baseline;}");
  assertRule("align-self:last", ".align-self\\:last{align-self:last baseline;}");
  assertRule("align-self:stretch", ".align-self\\:stretch{align-self:stretch;}");
  assertRule("align-self:$alignment", ".align-self\\:\\$alignment{align-self:var(--alignment);}");
  assertRule("align-self:inherit", ".align-self\\:inherit{align-self:inherit;}");
  assertRule("align-self:initial", ".align-self\\:initial{align-self:initial;}");
  assertRule("align-self:revert", ".align-self\\:revert{align-self:revert;}");
  assertRule("align-self:revert-layer", ".align-self\\:revert-layer{align-self:revert-layer;}");
  assertRule("align-self:unset", ".align-self\\:unset{align-self:unset;}");

  assertRule("self:end", "");

  assertMerge(["align-self:center", "align-self:start"], "align-self:start");
  assertMerge(["align-self:center!", "align-self:start"], "align-self:center!");
  assertMerge(["align-self:center@hover", "align-self:start"], "align-self:center@hover align-self:start");
  assertMerge(["align-self:center@hover", "align-self:start@hover"], "align-self:start@hover");
});

describe("place-content (place-content)", () => {
  assertRule("place-c:center", "");

  assertRule("place-content:center", ".place-content\\:center{place-content:center;}");
  assertRule("place-content:safe-center", ".place-content\\:safe-center{place-content:safe center;}");
  assertRule("place-content:start", ".place-content\\:start{place-content:start;}");
  assertRule("place-content:end", ".place-content\\:end{place-content:end;}");
  assertRule("place-content:safe-end", ".place-content\\:safe-end{place-content:safe end;}");
  assertRule("place-content:between", "");
  assertRule("place-content:around", "");
  assertRule("place-content:evenly", "");
  assertRule("place-content:space-between", ".place-content\\:space-between{place-content:space-between;}");
  assertRule("place-content:space-around", ".place-content\\:space-around{place-content:space-around;}");
  assertRule("place-content:space-evenly", ".place-content\\:space-evenly{place-content:space-evenly;}");
  assertRule("place-content:stretch", ".place-content\\:stretch{place-content:stretch;}");
  assertRule("place-content:[center_space-between]", ".place-content\\:\\[center_space-between\\]{place-content:center space-between;}");
  assertRule("place-content:baseline", "");
  assertRule("place-content:inherit", ".place-content\\:inherit{place-content:inherit;}");
  assertRule("place-content:initial", ".place-content\\:initial{place-content:initial;}");
  assertRule("place-content:revert", ".place-content\\:revert{place-content:revert;}");
  assertRule("place-content:revert-layer", ".place-content\\:revert-layer{place-content:revert-layer;}");
  assertRule("place-content:unset", ".place-content\\:unset{place-content:unset;}");

  assertMerge(["place-content:center", "align-content:start"], "place-content:center align-content:start");
  assertMerge(["align-content:start", "place-content:center"], "place-content:center");
  assertMerge(["place-content:center", "justify-content:start"], "place-content:center justify-content:start");
  assertMerge(["justify-content:start", "place-content:center"], "place-content:center");
  assertMerge(["place-content:center", "place-content:start"], "place-content:start");
  assertMerge(["place-content:center!", "align-content:start"], "place-content:center!");
  assertMerge(["align-content:start", "place-content:center!"], "place-content:center!");
  assertMerge(["place-content:center@hover", "align-content:start"], "place-content:center@hover align-content:start");
  assertMerge(["place-content:center@hover", "align-content:start@hover"], "place-content:center@hover align-content:start@hover");
});

describe("place-items (place-items)", () => {
  assertRule("place-i:center", "");
  assertRule("place-items:center", ".place-items\\:center{place-items:center;}");
  assertRule("place-items:safe-center", ".place-items\\:safe-center{place-items:safe center;}");
  assertRule("place-items:start", ".place-items\\:start{place-items:start;}");
  assertRule("place-items:end", ".place-items\\:end{place-items:end;}");
  assertRule("place-items:safe-end", ".place-items\\:safe-end{place-items:safe end;}");
  assertRule("place-items:baseline", ".place-items\\:baseline{place-items:baseline;}");
  assertRule("place-items:stretch", ".place-items\\:stretch{place-items:stretch;}");
  assertRule("place-items:$alignment", ".place-items\\:\\$alignment{place-items:var(--alignment);}");
  assertRule("place-items:inherit", ".place-items\\:inherit{place-items:inherit;}");
  assertRule("place-items:initial", ".place-items\\:initial{place-items:initial;}");
  assertRule("place-items:revert", ".place-items\\:revert{place-items:revert;}");
  assertRule("place-items:revert-layer", ".place-items\\:revert-layer{place-items:revert-layer;}");
  assertRule("place-items:unset", ".place-items\\:unset{place-items:unset;}");

  assertMerge(["place-items:center", "align-items:start"], "place-items:center align-items:start");
  assertMerge(["align-items:start", "place-items:center"], "place-items:center");
  assertMerge(["place-items:center", "justify-items:start"], "place-items:center justify-items:start");
  assertMerge(["justify-items:start", "place-items:center"], "place-items:center");
  assertMerge(["place-items:center", "place-items:start"], "place-items:start");
  assertMerge(["place-items:center!", "align-items:start"], "place-items:center!");
  assertMerge(["align-items:start", "place-items:center!"], "place-items:center!");
  assertMerge(["place-items:center@hover", "align-items:start"], "place-items:center@hover align-items:start");
  assertMerge(["place-items:center@hover", "align-items:start@hover"], "place-items:center@hover align-items:start@hover");
});

describe("place-self (place-self)", () => {
  assertRule("place-s:center", "");
  assertRule("place-self:auto", ".place-self\\:auto{place-self:auto;}");
  assertRule("place-self:center", ".place-self\\:center{place-self:center;}");
  assertRule("place-self:safe-center", ".place-self\\:safe-center{place-self:safe center;}");
  assertRule("place-self:start", ".place-self\\:start{place-self:start;}");
  assertRule("place-self:end", ".place-self\\:end{place-self:end;}");
  assertRule("place-self:safe-end", ".place-self\\:safe-end{place-self:safe end;}");
  assertRule("place-self:stretch", ".place-self\\:stretch{place-self:stretch;}");
  assertRule("place-self:[auto_center]", ".place-self\\:\\[auto_center\\]{place-self:auto center;}");
  assertRule("place-self:inherit", ".place-self\\:inherit{place-self:inherit;}");
  assertRule("place-self:initial", ".place-self\\:initial{place-self:initial;}");
  assertRule("place-self:revert", ".place-self\\:revert{place-self:revert;}");
  assertRule("place-self:revert-layer", ".place-self\\:revert-layer{place-self:revert-layer;}");
  assertRule("place-self:unset", ".place-self\\:unset{place-self:unset;}");

  assertMerge(["place-self:center", "align-self:start"], "place-self:center align-self:start");
  assertMerge(["align-self:start", "place-self:center"], "place-self:center");
  assertMerge(["place-self:center", "justify-self:start"], "place-self:center justify-self:start");
  assertMerge(["justify-self:start", "place-self:center"], "place-self:center");
  assertMerge(["place-self:center", "place-self:start"], "place-self:start");
  assertMerge(["place-self:center!", "align-self:start"], "place-self:center!");
  assertMerge(["align-self:start", "place-self:center!"], "place-self:center!");
  assertMerge(["place-self:center@hover", "align-self:start"], "place-self:center@hover align-self:start");
  assertMerge(["place-self:center@hover", "align-self:start@hover"], "place-self:center@hover align-self:start@hover");
});
