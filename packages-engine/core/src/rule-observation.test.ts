import { expect, test } from "bun:test";
import { createGenerator } from "./generator";

test("static index aliases cannot bypass live registration validation", async () => {
  const generator = await createGenerator({ rules: [["color:red", { color: "red" }]] });
  await generator.generate("color:red");
  generator.config.rulesStaticMap["color:red"]![0] = "plain";
  expect(generator.config.rules[0][0]).toBe("plain");
  await expect(generator.generate("color:red")).rejects.toThrow(/ordinary rule "plain"/);
});

test("dynamic index aliases cannot replace a rule with a bare static registration", async () => {
  const generator = await createGenerator({ rules: [[/^color:red$/, () => ({ color: "red" })]] });
  await generator.generate("color:red");
  Reflect.set(generator.config.rulesDynamic[0], "0", "plain");
  await expect(generator.generate("color:red")).rejects.toThrow(/ordinary rule "plain"/);
});

test("a descriptor edit snapshots its matcher getter before caching the refreshed registration", async () => {
  const generator = await createGenerator({ rules: [["color:red", { color: "red" }]] });
  let name = "color:red";
  Object.defineProperty(generator.config.rules[0], "0", { configurable: true, get: () => name });
  expect((await generator.generate("color:red")).css).toContain("color:red;");
  name = "plain";
  // The index refresh owns a stable copy, as it does for inserted rule tuples.
  expect(generator.config.rules[0][0]).toBe("color:red");
  expect((await generator.generate("color:red")).css).toContain("color:red;");
  generator.config.rules[0][0] = "plain";
  await expect(generator.generate("color:red")).rejects.toThrow(/ordinary rule "plain"/);
});
