import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("opacity (规范名,删 op)", () => {
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("opacity:0", ".opacity\\:0{opacity:0%;}");
  assertRule("opacity:100", ".opacity\\:100{opacity:100%;}");

  assertRule("opacity:0.5", ".opacity\\:0\\.5{opacity:0.5;}");
  assertRule("opacity:.5", ".opacity\\:\\.5{opacity:.5;}");
  assertRule("opacity:0.05", ".opacity\\:0\\.05{opacity:0.05;}");

  assertRule("opacity:50%", ".opacity\\:50\\%{opacity:50%;}");
  assertRule("opacity:[0.5]", ".opacity\\:\\[0\\.5\\]{opacity:0.5;}");
  assertRule("opacity:$x", ".opacity\\:\\$x{opacity:var(--x);}");
  assertRule("opacity:inherit", ".opacity\\:inherit{opacity:inherit;}");

  assertRule("op:50", "");
});

describe("mix-blend-mode", () => {
  assertRule("mix-blend-mode:multiply", ".mix-blend-mode\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend-mode:normal", ".mix-blend-mode\\:normal{mix-blend-mode:normal;}");
  assertRule("mix-blend-mode:luminosity", ".mix-blend-mode\\:luminosity{mix-blend-mode:luminosity;}");
  assertRule("mix-blend-mode:plus-darker", ".mix-blend-mode\\:plus-darker{mix-blend-mode:plus-darker;}");
  assertRule("mix-blend-mode:plus-lighter", ".mix-blend-mode\\:plus-lighter{mix-blend-mode:plus-lighter;}");
  assertRule("mix-blend-mode:screen", ".mix-blend-mode\\:screen{mix-blend-mode:screen;}");

  assertRule("mix-blend-mode:[multiply]", ".mix-blend-mode\\:\\[multiply\\]{mix-blend-mode:multiply;}");
  assertRule("mix-blend-mode:$x", ".mix-blend-mode\\:\\$x{mix-blend-mode:var(--x);}");
  assertRule("mix-blend-mode:inherit", ".mix-blend-mode\\:inherit{mix-blend-mode:inherit;}");

  assertRule("mix-blend:multiply", "");
});

describe("isolation", () => {
  assertRule("isolation:isolate", ".isolation\\:isolate{isolation:isolate;}");
  assertRule("isolation:auto", ".isolation\\:auto{isolation:auto;}");
  assertRule("isolation:inherit", ".isolation\\:inherit{isolation:inherit;}");
  assertRule("isolation:foo", "");

  assertRule("iso:isolate", "");
});

describe("background-blend-mode", () => {
  assertRule("bg-blend-mode:normal", ".bg-blend-mode\\:normal{background-blend-mode:normal;}");
  assertRule("bg-blend-mode:multiply", ".bg-blend-mode\\:multiply{background-blend-mode:multiply;}");
  assertRule("bg-blend-mode:screen", ".bg-blend-mode\\:screen{background-blend-mode:screen;}");
  assertRule("bg-blend-mode:overlay", ".bg-blend-mode\\:overlay{background-blend-mode:overlay;}");
  assertRule("bg-blend-mode:darken", ".bg-blend-mode\\:darken{background-blend-mode:darken;}");
  assertRule("bg-blend-mode:lighten", ".bg-blend-mode\\:lighten{background-blend-mode:lighten;}");
  assertRule("bg-blend-mode:color-dodge", ".bg-blend-mode\\:color-dodge{background-blend-mode:color-dodge;}");
  assertRule("bg-blend-mode:color-burn", ".bg-blend-mode\\:color-burn{background-blend-mode:color-burn;}");
  assertRule("bg-blend-mode:hard-light", ".bg-blend-mode\\:hard-light{background-blend-mode:hard-light;}");
  assertRule("bg-blend-mode:soft-light", ".bg-blend-mode\\:soft-light{background-blend-mode:soft-light;}");
  assertRule("bg-blend-mode:difference", ".bg-blend-mode\\:difference{background-blend-mode:difference;}");
  assertRule("bg-blend-mode:exclusion", ".bg-blend-mode\\:exclusion{background-blend-mode:exclusion;}");
  assertRule("bg-blend-mode:hue", ".bg-blend-mode\\:hue{background-blend-mode:hue;}");
  assertRule("bg-blend-mode:saturation", ".bg-blend-mode\\:saturation{background-blend-mode:saturation;}");
  assertRule("bg-blend-mode:color", ".bg-blend-mode\\:color{background-blend-mode:color;}");
  assertRule("bg-blend-mode:luminosity", ".bg-blend-mode\\:luminosity{background-blend-mode:luminosity;}");

  assertRule("bg-blend-mode:[multiply]", ".bg-blend-mode\\:\\[multiply\\]{background-blend-mode:multiply;}");
  assertRule("bg-blend-mode:$x", ".bg-blend-mode\\:\\$x{background-blend-mode:var(--x);}");
  assertRule("bg-blend-mode:inherit", ".bg-blend-mode\\:inherit{background-blend-mode:inherit;}");

  assertRule("bg-blend:multiply", "");
});

describe("merge behavior", () => {
  assertMerge(["opacity:50", "opacity:75"], "opacity:75");
  assertMerge(["opacity:50!", "opacity:75"], "opacity:50!");
  assertMerge(["opacity:50@hover", "opacity:75"], "opacity:50@hover opacity:75");
  assertMerge(["opacity:50@hover", "opacity:75@hover"], "opacity:75@hover");

  assertMerge(["mix-blend-mode:multiply", "mix-blend-mode:screen"], "mix-blend-mode:screen");
  assertMerge(["isolation:isolate", "isolation:auto"], "isolation:auto");
  assertMerge(["bg-blend-mode:multiply", "bg-blend-mode:screen"], "bg-blend-mode:screen");
  assertMerge(["mix-blend-mode:multiply", "bg-blend-mode:screen", "opacity:50"], "mix-blend-mode:multiply bg-blend-mode:screen opacity:50");
});
