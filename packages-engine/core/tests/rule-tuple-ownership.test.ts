import { expect, it } from "bun:test";
import { createGenerator, type Rule, resolveConfig, type StaticShortcut } from "@teacss/core";

it("rejects a rule whose matcher getter removes its own body before the body is read", async () => {
  const rule: Rule = ["probe:test", { color: "red" }];
  let inheritedReads = 0;
  const prototype: unknown[] = [];
  Object.defineProperty(prototype, "1", {
    get() {
      inheritedReads++;
      return { color: "blue" };
    },
  });
  Object.setPrototypeOf(rule, prototype);
  Object.defineProperty(rule, "0", {
    get() {
      Reflect.deleteProperty(rule, "1");
      return "probe:test";
    },
  });

  const outcome = await resolveConfig({ rules: [rule] }).then(
    () => "resolved",
    (error) => error.message,
  );
  expect(outcome).toEqual("[Teacss] invalid rule or shortcut entry: matcher and body must be own tuple values");
  expect(inheritedReads).toEqual(0);
});

it("rejects a shortcut whose matcher getter removes its own expansion before it is read", async () => {
  const shortcut: StaticShortcut = ["probe", "own"];
  let inheritedReads = 0;
  const prototype: unknown[] = [];
  Object.defineProperty(prototype, "1", {
    get() {
      inheritedReads++;
      return "inherited";
    },
  });
  Object.setPrototypeOf(shortcut, prototype);
  Object.defineProperty(shortcut, "0", {
    get() {
      Reflect.deleteProperty(shortcut, "1");
      return "probe";
    },
  });

  const outcome = await resolveConfig({ shortcuts: [shortcut] }).then(
    () => "resolved",
    (error) => error.message,
  );
  expect(outcome).toEqual("[Teacss] invalid rule or shortcut entry: matcher and body must be own tuple values");
  expect(inheritedReads).toEqual(0);
});

it("retains a matcher read from an own getter even when that getter deletes itself", async () => {
  const rule: Rule = ["probe:test", { color: "red" }];
  let reads = 0;
  Object.defineProperty(rule, "0", {
    configurable: true,
    get() {
      reads++;
      Reflect.deleteProperty(rule, "0");
      return "probe:test";
    },
  });
  const generator = await createGenerator({ rules: [rule] });

  expect((await generator.generate("probe:test", { minify: true })).css).toEqual(".probe\\:test{color:red;}");
  expect(reads).toEqual(1);
});
