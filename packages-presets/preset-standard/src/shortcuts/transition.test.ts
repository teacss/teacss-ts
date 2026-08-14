import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { transitions } from "../rules/transitions";
import { transitionShortcuts } from "./transition";

const generatorPromise = createGenerator({ rules: transitions, shortcuts: transitionShortcuts });

describe("transition shortcuts", () => {
  it("expands transition-none", async () => {
    const result = await (await generatorPromise).generate("transition-none", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-none{transition-property:none;transition-duration:150ms;transition-timing-function:ease;}");
  });

  it("expands transition-all", async () => {
    const result = await (await generatorPromise).generate("transition-all", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-all{transition-property:all;transition-duration:150ms;transition-timing-function:ease;}");
  });

  it("expands transition-colors", async () => {
    const result = await (await generatorPromise).generate("transition-colors", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-colors{transition-property:color, background-color, border-color, outline-color, text-decoration-color, fill, stroke;transition-duration:150ms;transition-timing-function:ease;}");
  });

  it("expands transition-opacity", async () => {
    const result = await (await generatorPromise).generate("transition-opacity", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-opacity{transition-property:opacity;transition-duration:150ms;transition-timing-function:ease;}");
  });

  it("expands transition-shadow", async () => {
    const result = await (await generatorPromise).generate("transition-shadow", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-shadow{transition-property:box-shadow;transition-duration:150ms;transition-timing-function:ease;}");
  });

  it("expands transition-transform", async () => {
    const result = await (await generatorPromise).generate("transition-transform", { minify: true, preflights: false });

    expect(result.getLayer("shortcuts")).toEqual(".transition-transform{transition-property:transform, translate, scale, rotate;transition-duration:150ms;transition-timing-function:ease;}");
  });
});
