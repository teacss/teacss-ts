import { describe, expect, it } from "bun:test";
import { declsOf } from "./declsOf";

describe("declsOf", () => {
  it("preserves a standalone keyframes rule instead of truncating its final frame", () => {
    expect(declsOf("/* layer: utilities */\n@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}\n}")).toEqual("@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)} }");
  });

  it("still extracts the utility when generated CSS also contains keyframes", () => {
    expect(declsOf("/* layer: utilities */\n@keyframes spin{to{transform:rotate(360deg)}}\n.animation\\:spin{animation:spin 1s infinite;}")).toEqual("animation:spin 1s infinite;");
  });

  it("still extracts declarations from a generated utility rule", () => {
    expect(declsOf(".opacity\\:50{opacity:.5;}")).toEqual("opacity:.5;");
  });
});
