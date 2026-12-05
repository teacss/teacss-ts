import { expect, test } from "bun:test";
import { createGenerator } from "../src";

const tone = () => createGenerator({ rules: [["tone:red", { color: "red" }]] });

test("code with a NUL byte in its first 8 KiB yields no tokens", async () => {
  const generator = await tone();

  expect([...(await generator.applyExtractors("\0 tone:red", "photo.jpg"))]).toEqual([]);
  expect((await generator.generate("\xff\xd8\xff\xe0\0\x10JFIF\0 tone:red", { preflights: false })).css).toEqual("");
  expect([...(await generator.applyExtractors(" tone:red", "page.ts"))]).toContain("tone:red");
});

test("only the first 8 KiB of the code's UTF-8 decide whether it is binary", async () => {
  const generator = await tone();
  const tokens = async (code: string) => [...(await generator.applyExtractors(`${code}\0 tone:red`, "page.ts"))];

  expect(await tokens("a".repeat(8191))).not.toContain("tone:red");
  expect(await tokens("a".repeat(8192))).toContain("tone:red");
  // "é" is two UTF-8 bytes: both NULs sit at string index 4096, at bytes 8191 and 8192.
  expect(await tokens(`${"é".repeat(4095)}a`)).not.toContain("tone:red");
  expect(await tokens("é".repeat(4096))).toContain("tone:red");
});
