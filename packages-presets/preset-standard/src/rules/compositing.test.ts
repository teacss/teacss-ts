import { describe } from "bun:test";
import { assertMerge, assertRule } from "../../tests/testers";

describe("opacity (规范名,删 op)", () => {
  assertRule("opacity:50", ".opacity\\:50{opacity:50%;}");
  assertRule("opacity:.5", ".opacity\\:\\.5{opacity:.5;}");
  assertRule("opacity:+.5", ".opacity\\:\\+\\.5{opacity:+.5;}");
  assertRule("opacity:1e-1", ".opacity\\:1e-1{opacity:1e-1;}");
  assertRule("opacity:+50", ".opacity\\:\\+50{opacity:+50%;}");
  assertRule("opacity:1e2", ".opacity\\:1e2{opacity:1e2;}");
  assertRule("opacity:-.5", ".opacity\\:-\\.5{opacity:-.5;}");
  assertRule("opacity:-1e-1", ".opacity\\:-1e-1{opacity:-1e-1;}");
  assertRule("opacity:-50", ".opacity\\:-50{opacity:-50%;}");
  assertRule("opacity:-10%", ".opacity\\:-10\\%{opacity:-10%;}");
  assertRule("opacity:1.5", ".opacity\\:1\\.5{opacity:1.5;}");
  assertRule("opacity:50%", ".opacity\\:50\\%{opacity:50%;}");
  assertRule("opacity:[0.5]", ".opacity\\:\\[0\\.5\\]{opacity:0.5;}");
  assertRule("opacity:[calc(1_-_0.5)]", ".opacity\\:\\[calc\\(1_-_0\\.5\\)\\]{opacity:calc(1 - 0.5);}");
  assertRule("opacity:[1px]", "");
  assertRule("opacity:[1_2]", "");
  assertRule("opacity:$x", ".opacity\\:\\$x{opacity:var(--x);}");
  assertRule("opacity:inherit", ".opacity\\:inherit{opacity:inherit;}");

  assertRule("op:50", "");
});

describe("mix-blend-mode", () => {
  assertRule("mix-blend-mode:multiply", ".mix-blend-mode\\:multiply{mix-blend-mode:multiply;}");
  assertRule("mix-blend-mode:normal", ".mix-blend-mode\\:normal{mix-blend-mode:normal;}");
  assertRule("mix-blend-mode:plus-lighter", ".mix-blend-mode\\:plus-lighter{mix-blend-mode:plus-lighter;}");
  assertRule("mix-blend-mode:plus-darker", "");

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
  assertRule("bg-blend-mode:luminosity", ".bg-blend-mode\\:luminosity{background-blend-mode:luminosity;}");
  assertRule("bg-blend-mode:plus-lighter", ".bg-blend-mode\\:plus-lighter{background-blend-mode:plus-lighter;}");

  assertRule("bg-blend-mode:[multiply]", ".bg-blend-mode\\:\\[multiply\\]{background-blend-mode:multiply;}");
  assertRule("bg-blend-mode:$x", ".bg-blend-mode\\:\\$x{background-blend-mode:var(--x);}");
  assertRule("bg-blend-mode:inherit", ".bg-blend-mode\\:inherit{background-blend-mode:inherit;}");

  assertRule("bg-blend:multiply", "");
});

describe("merge behavior", () => {
  assertMerge(["opacity:50", "opacity:75"], "opacity:75");
  assertMerge(["mix-blend-mode:multiply", "mix-blend-mode:screen"], "mix-blend-mode:screen");
  assertMerge(["isolation:isolate", "isolation:auto"], "isolation:auto");
  assertMerge(["bg-blend-mode:multiply", "bg-blend-mode:screen"], "bg-blend-mode:screen");
  assertMerge(["mix-blend-mode:multiply", "bg-blend-mode:screen", "opacity:50"], "mix-blend-mode:multiply bg-blend-mode:screen opacity:50");
  assertMerge(["opacity:50", "opacity:[1px]"], "opacity:50 opacity:[1px]");
});
