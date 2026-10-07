import { describe, expect, it } from "bun:test";
import { createGenerator, type UserConfig } from "@teacss/core";

async function setup() {
  const body = ["pad:1"];
  const config: UserConfig = {
    rules: [[/^pad:(\d)$/, ([, n]) => ({ padding: `${n}px` })]],
    shortcuts: [["box", body]],
  };
  const generator = await createGenerator();
  await generator.setConfig(config);
  const css = async () => (await generator.generate("box", { preflights: false, minify: true })).css;
  return { body: generator.config.shortcuts[0][1] as string[], css };
}

describe("in-place shortcut body mutations", () => {
  it("expand the edited element", async () => {
    const { body, css } = await setup();
    expect(await css()).toContain("padding:1px");
    body[0] = "pad:2";
    expect(await css()).toContain("padding:2px");
  });

  it("expand an appended element", async () => {
    const { body, css } = await setup();
    await css();
    body.push("pad:3");
    expect(await css()).toContain("padding:3px");
  });

  it("expand through an accessor installed on an element", async () => {
    const { body, css } = await setup();
    await css();
    Object.defineProperty(body, 0, { configurable: true, enumerable: true, get: () => "pad:4" });
    expect(await css()).toContain("padding:4px");
  });

  it("expand after the body is truncated and refilled", async () => {
    const { body, css } = await setup();
    await css();
    body.length = 0;
    body.push("pad:5");
    expect(await css()).toContain("padding:5px");
  });
});
