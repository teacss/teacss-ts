import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { DEFAULT_BREAKPOINTS, DEFAULT_CONTAINERS, DIRECTIONS, MEDIA_FEATURES, MODES, PSEUDO_CLASSES, PSEUDO_FUNCTIONS, STATE_ATTRS } from "./vocabulary";

describe("condition vocabulary", () => {
  it("keeps the shared condition data available without the resolver runtime", () => {
    expect(DEFAULT_BREAKPOINTS.md).toEqual("1024px");
    expect(DEFAULT_CONTAINERS.sm).toEqual("24rem");
    expect(MODES).toEqual(["dark", "light"]);
    expect(DIRECTIONS.rtl).toEqual(':is([dir="rtl"],[dir="rtl"] *)');
    expect(MEDIA_FEATURES["forced-colors"]).toEqual("@media (forced-colors: active)");
    expect(PSEUDO_CLASSES.hover).toEqual(":hover");
    expect(PSEUDO_FUNCTIONS.nth).toEqual(":nth-child");
    expect(STATE_ATTRS.open).toEqual("[open]");
  });

  it("keeps the shared condition data browser-safe", () => {
    const source = readFileSync(new URL("./vocabulary.ts", import.meta.url), "utf8");

    expect(ts.preProcessFile(source, true, true).importedFiles.map(({ fileName }) => fileName)).toEqual(["../themes/breakpoint"]);
  });
});
