import { describe } from "bun:test";
import { assertMatched, assertMerge, assertRule } from "../../tests/testers";

describe("juc (justify-content)", () => {
  assertRule("justify-c:center", "");

  assertRule("juc:center", ".juc\\:center{justify-content:center;}");
  assertRule("juc:safe-center", ".juc\\:safe-center{justify-content:safe center;}");
  assertRule("juc:start", ".juc\\:start{justify-content:start;}");
  assertRule("juc:end", ".juc\\:end{justify-content:end;}");
  assertRule("juc:flex-start", ".juc\\:flex-start{justify-content:flex-start;}");
  assertRule("juc:flex-end", ".juc\\:flex-end{justify-content:flex-end;}");
  assertRule("juc:safe-end", ".juc\\:safe-end{justify-content:safe end;}");
  assertRule("juc:normal", ".juc\\:normal{justify-content:normal;}");
  assertRule("juc:between", "");
  assertRule("juc:around", "");
  assertRule("juc:evenly", "");
  assertRule("juc:space-between", ".juc\\:space-between{justify-content:space-between;}");
  assertRule("juc:space-around", ".juc\\:space-around{justify-content:space-around;}");
  assertRule("juc:space-evenly", ".juc\\:space-evenly{justify-content:space-evenly;}");
  assertRule("juc:stretch", ".juc\\:stretch{justify-content:stretch;}");
  assertRule("juc:[safe_start]", ".juc\\:\\[safe_start\\]{justify-content:safe start;}");
  assertRule("juc:baseline", "");
  assertRule("juc:inherit", ".juc\\:inherit{justify-content:inherit;}");

  assertMerge(["juc:center", "juc:start"], "juc:start");
});

describe("jui (justify-items)", () => {
  assertRule("justify-i:center", "");

  assertRule("jui:center", ".jui\\:center{justify-items:center;}");
  assertRule("jui:safe-center", ".jui\\:safe-center{justify-items:safe center;}");
  assertRule("jui:start", ".jui\\:start{justify-items:start;}");
  assertRule("jui:end", ".jui\\:end{justify-items:end;}");
  assertRule("jui:safe-end", ".jui\\:safe-end{justify-items:safe end;}");
  assertRule("jui:normal", ".jui\\:normal{justify-items:normal;}");
  assertRule("jui:stretch", ".jui\\:stretch{justify-items:stretch;}");
  assertRule("jui:$alignment", ".jui\\:\\$alignment{justify-items:var(--alignment);}");
  assertRule("jui:inherit", ".jui\\:inherit{justify-items:inherit;}");

  assertMerge(["jui:center", "jui:start"], "jui:start");
});

describe("jus (justify-self)", () => {
  assertRule("justify-s:center", "");

  assertRule("jus:auto", ".jus\\:auto{justify-self:auto;}");
  assertRule("jus:center", ".jus\\:center{justify-self:center;}");
  assertRule("jus:safe-center", ".jus\\:safe-center{justify-self:safe center;}");
  assertRule("jus:start", ".jus\\:start{justify-self:start;}");
  assertRule("jus:end", ".jus\\:end{justify-self:end;}");
  assertRule("jus:safe-end", ".jus\\:safe-end{justify-self:safe end;}");
  assertRule("jus:stretch", ".jus\\:stretch{justify-self:stretch;}");
  assertRule("jus:[self-start]", ".jus\\:\\[self-start\\]{justify-self:self-start;}");
  assertRule("jus:inherit", ".jus\\:inherit{justify-self:inherit;}");

  assertMerge(["jus:center", "jus:start"], "jus:start");
});

describe("alc (align-content)", () => {
  assertRule("align-c:center", "");

  assertRule("alc:center", ".alc\\:center{align-content:center;}");
  assertRule("alc:start", ".alc\\:start{align-content:start;}");
  assertRule("alc:end", ".alc\\:end{align-content:end;}");
  assertRule("alc:flex-start", ".alc\\:flex-start{align-content:flex-start;}");
  assertRule("alc:flex-end", ".alc\\:flex-end{align-content:flex-end;}");
  assertRule("alc:normal", ".alc\\:normal{align-content:normal;}");
  assertRule("alc:between", "");
  assertRule("alc:around", "");
  assertRule("alc:evenly", "");
  assertRule("alc:space-between", ".alc\\:space-between{align-content:space-between;}");
  assertRule("alc:space-around", ".alc\\:space-around{align-content:space-around;}");
  assertRule("alc:space-evenly", ".alc\\:space-evenly{align-content:space-evenly;}");
  assertRule("alc:baseline", ".alc\\:baseline{align-content:baseline;}");
  assertRule("alc:stretch", ".alc\\:stretch{align-content:stretch;}");
  assertRule("alc:$alignment", ".alc\\:\\$alignment{align-content:var(--alignment);}");
  assertRule("alc:inherit", ".alc\\:inherit{align-content:inherit;}");

  assertMerge(["alc:center", "alc:start"], "alc:start");
});

describe("ali (align-items)", () => {
  assertRule("align-i:center", "");

  assertRule("ali:center", ".ali\\:center{align-items:center;}");
  assertRule("ali:safe-center", ".ali\\:safe-center{align-items:safe center;}");
  assertRule("ali:start", ".ali\\:start{align-items:start;}");
  assertRule("ali:end", ".ali\\:end{align-items:end;}");
  assertRule("ali:flex-start", ".ali\\:flex-start{align-items:flex-start;}");
  assertRule("ali:flex-end", ".ali\\:flex-end{align-items:flex-end;}");
  assertRule("ali:safe-end", ".ali\\:safe-end{align-items:safe end;}");
  assertRule("ali:baseline", ".ali\\:baseline{align-items:baseline;}");
  assertRule("ali:last", ".ali\\:last{align-items:last baseline;}");
  assertRule("ali:stretch", ".ali\\:stretch{align-items:stretch;}");
  assertRule("ali:[unsafe_end]", ".ali\\:\\[unsafe_end\\]{align-items:unsafe end;}");
  assertRule("ali:inherit", ".ali\\:inherit{align-items:inherit;}");

  assertRule("items:center", "");

  assertMerge(["ali:center", "ali:start"], "ali:start");
});

describe("als (align-self)", () => {
  assertRule("align-s:center", "");

  assertRule("als:auto", ".als\\:auto{align-self:auto;}");
  assertRule("als:center", ".als\\:center{align-self:center;}");
  assertRule("als:safe-center", ".als\\:safe-center{align-self:safe center;}");
  assertRule("als:start", ".als\\:start{align-self:start;}");
  assertRule("als:end", ".als\\:end{align-self:end;}");
  assertRule("als:flex-start", ".als\\:flex-start{align-self:flex-start;}");
  assertRule("als:flex-end", ".als\\:flex-end{align-self:flex-end;}");
  assertRule("als:safe-end", ".als\\:safe-end{align-self:safe end;}");
  assertRule("als:baseline", ".als\\:baseline{align-self:baseline;}");
  assertRule("als:last", ".als\\:last{align-self:last baseline;}");
  assertRule("als:stretch", ".als\\:stretch{align-self:stretch;}");
  assertRule("als:$alignment", ".als\\:\\$alignment{align-self:var(--alignment);}");
  assertRule("als:inherit", ".als\\:inherit{align-self:inherit;}");

  assertRule("self:end", "");

  assertMerge(["als:center", "als:start"], "als:start");
});

describe("plc (place-content)", () => {
  assertRule("place-c:center", "");

  assertRule("plc:center", ".plc\\:center{place-content:center;}");
  assertRule("plc:safe-center", ".plc\\:safe-center{place-content:safe center;}");
  assertRule("plc:start", ".plc\\:start{place-content:start;}");
  assertRule("plc:end", ".plc\\:end{place-content:end;}");
  assertRule("plc:safe-end", ".plc\\:safe-end{place-content:safe end;}");
  assertRule("plc:between", "");
  assertRule("plc:around", "");
  assertRule("plc:evenly", "");
  assertRule("plc:space-between", ".plc\\:space-between{place-content:space-between;}");
  assertRule("plc:space-around", ".plc\\:space-around{place-content:space-around;}");
  assertRule("plc:space-evenly", ".plc\\:space-evenly{place-content:space-evenly;}");
  assertRule("plc:stretch", ".plc\\:stretch{place-content:stretch;}");
  assertRule("plc:[center_space-between]", ".plc\\:\\[center_space-between\\]{place-content:center space-between;}");
  assertRule("plc:baseline", "");
  assertRule("plc:inherit", ".plc\\:inherit{place-content:inherit;}");

  assertMerge(["plc:center", "alc:start"], "plc:center alc:start");
  assertMerge(["alc:start", "plc:center"], "plc:center");
  assertMerge(["plc:center", "juc:start"], "plc:center juc:start");
  assertMerge(["juc:start", "plc:center"], "plc:center");
  assertMerge(["plc:center", "plc:start"], "plc:start");
  assertMerge(["plc:center!", "alc:start"], "plc:center!");
  assertMerge(["alc:start", "plc:center!"], "plc:center!");
  assertMerge(["plc:center@hover", "alc:start"], "plc:center@hover alc:start");
  assertMerge(["plc:center@hover", "alc:start@hover"], "plc:center@hover alc:start@hover");
});

describe("pli (place-items)", () => {
  assertRule("place-i:center", "");
  assertRule("pli:center", ".pli\\:center{place-items:center;}");
  assertRule("pli:safe-center", ".pli\\:safe-center{place-items:safe center;}");
  assertRule("pli:start", ".pli\\:start{place-items:start;}");
  assertRule("pli:end", ".pli\\:end{place-items:end;}");
  assertRule("pli:safe-end", ".pli\\:safe-end{place-items:safe end;}");
  assertRule("pli:baseline", ".pli\\:baseline{place-items:baseline;}");
  assertRule("pli:stretch", ".pli\\:stretch{place-items:stretch;}");
  assertRule("pli:$alignment", ".pli\\:\\$alignment{place-items:var(--alignment);}");
  assertRule("pli:inherit", ".pli\\:inherit{place-items:inherit;}");

  assertMerge(["pli:center", "ali:start"], "pli:center ali:start");
  assertMerge(["ali:start", "pli:center"], "pli:center");
  assertMerge(["pli:center", "jui:start"], "pli:center jui:start");
  assertMerge(["jui:start", "pli:center"], "pli:center");
  assertMerge(["pli:center", "pli:start"], "pli:start");
  assertMerge(["pli:center!", "ali:start"], "pli:center!");
  assertMerge(["ali:start", "pli:center!"], "pli:center!");
  assertMerge(["pli:center@hover", "ali:start"], "pli:center@hover ali:start");
  assertMerge(["pli:center@hover", "ali:start@hover"], "pli:center@hover ali:start@hover");
});

describe("pls (place-self)", () => {
  assertRule("place-s:center", "");
  assertRule("pls:auto", ".pls\\:auto{place-self:auto;}");
  assertRule("pls:center", ".pls\\:center{place-self:center;}");
  assertRule("pls:safe-center", ".pls\\:safe-center{place-self:safe center;}");
  assertRule("pls:start", ".pls\\:start{place-self:start;}");
  assertRule("pls:end", ".pls\\:end{place-self:end;}");
  assertRule("pls:safe-end", ".pls\\:safe-end{place-self:safe end;}");
  assertRule("pls:stretch", ".pls\\:stretch{place-self:stretch;}");
  assertRule("pls:[auto_center]", ".pls\\:\\[auto_center\\]{place-self:auto center;}");
  assertRule("pls:inherit", ".pls\\:inherit{place-self:inherit;}");

  assertMerge(["pls:center", "als:start"], "pls:center als:start");
  assertMerge(["als:start", "pls:center"], "pls:center");
  assertMerge(["pls:center", "jus:start"], "pls:center jus:start");
  assertMerge(["jus:start", "pls:center"], "pls:center");
  assertMerge(["pls:center", "pls:start"], "pls:start");
  assertMerge(["pls:center!", "als:start"], "pls:center!");
  assertMerge(["als:start", "pls:center!"], "pls:center!");
  assertMerge(["pls:center@hover", "als:start"], "pls:center@hover als:start");
  assertMerge(["pls:center@hover", "als:start@hover"], "pls:center@hover als:start@hover");
});

describe("removed full alignment prefixes", () => {
  assertRule("justify-content:center", "");
  assertRule("justify-content:inherit", "");
  assertRule("justify-content:initial", "");
  assertRule("justify-content:unset", "");
  assertRule("justify-content:revert", "");
  assertRule("justify-content:revert-layer", "");
  assertRule("justify-content:[center]", "");
  assertRule("justify-content:$alignment", "");
  assertRule("justify-content:center!", "");
  assertRule("justify-content:center@hover", "");
  assertRule("justify-content:center!@md", "");
  assertMatched("justify-content:center juc:center", ["juc:center"]);
  assertRule("justify-items:center", "");
  assertRule("justify-items:inherit", "");
  assertRule("justify-items:initial", "");
  assertRule("justify-items:unset", "");
  assertRule("justify-items:revert", "");
  assertRule("justify-items:revert-layer", "");
  assertRule("justify-items:[center]", "");
  assertRule("justify-items:$alignment", "");
  assertRule("justify-items:center!", "");
  assertRule("justify-items:center@hover", "");
  assertRule("justify-items:center!@md", "");
  assertMatched("justify-items:center jui:center", ["jui:center"]);
  assertRule("justify-self:center", "");
  assertRule("justify-self:inherit", "");
  assertRule("justify-self:initial", "");
  assertRule("justify-self:unset", "");
  assertRule("justify-self:revert", "");
  assertRule("justify-self:revert-layer", "");
  assertRule("justify-self:[center]", "");
  assertRule("justify-self:$alignment", "");
  assertRule("justify-self:center!", "");
  assertRule("justify-self:center@hover", "");
  assertRule("justify-self:center!@md", "");
  assertMatched("justify-self:center jus:center", ["jus:center"]);
  assertRule("align-content:center", "");
  assertRule("align-content:inherit", "");
  assertRule("align-content:initial", "");
  assertRule("align-content:unset", "");
  assertRule("align-content:revert", "");
  assertRule("align-content:revert-layer", "");
  assertRule("align-content:[center]", "");
  assertRule("align-content:$alignment", "");
  assertRule("align-content:center!", "");
  assertRule("align-content:center@hover", "");
  assertRule("align-content:center!@md", "");
  assertMatched("align-content:center alc:center", ["alc:center"]);
  assertRule("align-items:center", "");
  assertRule("align-items:inherit", "");
  assertRule("align-items:initial", "");
  assertRule("align-items:unset", "");
  assertRule("align-items:revert", "");
  assertRule("align-items:revert-layer", "");
  assertRule("align-items:[center]", "");
  assertRule("align-items:$alignment", "");
  assertRule("align-items:center!", "");
  assertRule("align-items:center@hover", "");
  assertRule("align-items:center!@md", "");
  assertMatched("align-items:center ali:center", ["ali:center"]);
  assertRule("align-self:center", "");
  assertRule("align-self:inherit", "");
  assertRule("align-self:initial", "");
  assertRule("align-self:unset", "");
  assertRule("align-self:revert", "");
  assertRule("align-self:revert-layer", "");
  assertRule("align-self:[center]", "");
  assertRule("align-self:$alignment", "");
  assertRule("align-self:center!", "");
  assertRule("align-self:center@hover", "");
  assertRule("align-self:center!@md", "");
  assertMatched("align-self:center als:center", ["als:center"]);
  assertRule("place-content:center", "");
  assertRule("place-content:inherit", "");
  assertRule("place-content:initial", "");
  assertRule("place-content:unset", "");
  assertRule("place-content:revert", "");
  assertRule("place-content:revert-layer", "");
  assertRule("place-content:[center]", "");
  assertRule("place-content:$alignment", "");
  assertRule("place-content:center!", "");
  assertRule("place-content:center@hover", "");
  assertRule("place-content:center!@md", "");
  assertMatched("place-content:center plc:center", ["plc:center"]);
  assertRule("place-items:center", "");
  assertRule("place-items:inherit", "");
  assertRule("place-items:initial", "");
  assertRule("place-items:unset", "");
  assertRule("place-items:revert", "");
  assertRule("place-items:revert-layer", "");
  assertRule("place-items:[center]", "");
  assertRule("place-items:$alignment", "");
  assertRule("place-items:center!", "");
  assertRule("place-items:center@hover", "");
  assertRule("place-items:center!@md", "");
  assertMatched("place-items:center pli:center", ["pli:center"]);
  assertRule("place-self:center", "");
  assertRule("place-self:inherit", "");
  assertRule("place-self:initial", "");
  assertRule("place-self:unset", "");
  assertRule("place-self:revert", "");
  assertRule("place-self:revert-layer", "");
  assertRule("place-self:[center]", "");
  assertRule("place-self:$alignment", "");
  assertRule("place-self:center!", "");
  assertRule("place-self:center@hover", "");
  assertRule("place-self:center!@md", "");
  assertMatched("place-self:center pls:center", ["pls:center"]);
});
