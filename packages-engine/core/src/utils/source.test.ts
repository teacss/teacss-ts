import { describe, expect, it } from "bun:test";
import { getPath, hash, isCssId, replaceAsync, restoreSkipCode, transformSkipCode } from "./source";

describe("getPath", () => {
  it("strips the query string", () => {
    expect(getPath("a.css?x=1")).toBe("a.css");
    expect(getPath("a.css?x=1&y=2")).toBe("a.css");
  });

  it("leaves paths without a query untouched", () => {
    expect(getPath("a.css")).toBe("a.css");
    expect(getPath("/abs/path/file.ts")).toBe("/abs/path/file.ts");
  });

  it("strips the whole query even when it contains line terminators", () => {
    expect(getPath("a.css?value=first\nsecond")).toEqual("a.css");
    expect(getPath("a.css?value=first\r\nsecond")).toEqual("a.css");
    expect(getPath("a.css?value=first\u2028second\u2029third")).toEqual("a.css");
    expect(getPath("a.css?value=first\n")).toEqual("a.css");
  });

  it("preserves line terminators in the path itself", () => {
    expect(getPath("/line\nbreak.css?inline\n")).toEqual("/line\nbreak.css");
    expect(getPath("/line\nbreak.css")).toEqual("/line\nbreak.css");
  });
});

describe("isCssId", () => {
  it("matches css-like ids with or without query", () => {
    expect(isCssId("a.css")).toBe(true);
    expect(isCssId("a.css?v=1")).toBe(true);
    expect(isCssId("a.scss")).toBe(true);
  });

  it("rejects non-css ids", () => {
    expect(isCssId("a.ts")).toBe(false);
    expect(isCssId("a.tsx")).toBe(false);
  });
});

describe("hash", () => {
  it("is deterministic", () => {
    expect(hash("hello")).toBe(hash("hello"));
  });

  it("always returns a 6-character base36 string", () => {
    expect(hash("hello")).toHaveLength(6);
    expect(hash("")).toHaveLength(6);
    expect(hash("a-very-long-string-value-to-hash")).toHaveLength(6);
  });

  it("produces different hashes for different input", () => {
    expect(hash("a")).not.toBe(hash("b"));
  });
});

describe("transformSkipCode / restoreSkipCode", () => {
  it("round-trips skipped code back to the original", () => {
    const SKIP_RE = /@skip\([^)]*\)/g;
    const code = `start @skip(a) middle @skip(b) end`;
    const map = new Map<string, string>();

    const transformed = transformSkipCode(code, map, SKIP_RE, "TEA_SKIP_");
    expect(transformed).not.toContain("@skip(a)");
    expect(transformed).not.toContain("@skip(b)");
    expect(map.size).toBe(2);

    expect(restoreSkipCode(transformed, map)).toBe(code);
  });

  it("is a no-op when nothing matches", () => {
    const map = new Map<string, string>();
    const code = "nothing to skip here";
    const transformed = transformSkipCode(code, map, /@skip\([^)]*\)/g, "TEA_SKIP_");
    expect(transformed).toBe(code);
    expect(map.size).toBe(0);
  });

  it("round-trips distinct skipped values that share a hash", () => {
    const first = "@skip(1jp9hx8-dqr)";
    const second = "@skip(cvrmgl-13sm)";
    expect(hash(first)).toEqual(hash(second));

    const code = `${first} ${second}`;
    const map = new Map<string, string>();
    const transformed = transformSkipCode(code, map, /@skip\([^)]*\)/g, "TEA_SKIP_");

    expect(map.size).toEqual(2);
    expect(restoreSkipCode(transformed, map)).toEqual(code);
  });

  it("reuses one placeholder for repeated identical skipped values", () => {
    const code = "@skip(a) @skip(a) @skip(a)";
    const map = new Map<string, string>();
    const transformed = transformSkipCode(code, map, /@skip\([^)]*\)/g, "TEA_SKIP_");

    expect(map.size).toEqual(1);
    expect(restoreSkipCode(transformed, map)).toEqual(code);
  });

  it("does not reuse placeholder text that already exists in the source", () => {
    const skipped = "@skip(a)";
    const placeholder = `TEA_SKIP_${hash(skipped)}`;
    const code = `${placeholder} ${skipped}`;
    const map = new Map<string, string>();

    const transformed = transformSkipCode(code, map, /@skip\([^)]*\)/g, "TEA_SKIP_");

    expect(restoreSkipCode(transformed, map)).toEqual(code);
  });

  it("replaces the matched occurrence instead of earlier identical text", () => {
    const code = "@skip(a) target:@skip(a)";
    const map = new Map<string, string>();

    const transformed = transformSkipCode(code, map, /(?<=target:)@skip\([^)]*\)/g, "TEA_SKIP_");

    expect(transformed.startsWith("@skip(a) target:TEA_SKIP_")).toEqual(true);
    expect(restoreSkipCode(transformed, map)).toEqual(code);
  });

  it("restores overlapping hash keys for alphanumeric and empty key flags", () => {
    const matcher = /@skip\([^)]*\)/g;
    const alphanumericCode = "a@skip(z)";
    const alphanumericMap = new Map<string, string>();
    const emptyCode = "x@skip(z)";
    const emptyMap = new Map<string, string>();

    const alphanumericTransformed = transformSkipCode(alphanumericCode, alphanumericMap, matcher, "a");
    const emptyTransformed = transformSkipCode(emptyCode, emptyMap, matcher, "");

    expect(restoreSkipCode(alphanumericTransformed, alphanumericMap)).toEqual(alphanumericCode);
    expect(restoreSkipCode(emptyTransformed, emptyMap)).toEqual(emptyCode);
  });

  it("restores caller-provided maps that do not use generated hash keys", () => {
    const map = new Map([
      ["A", "first"],
      ["AA", "second"],
    ]);

    expect(restoreSkipCode("AA A", map)).toEqual("second first");
  });

  it("restores caller-provided replacements in one pass", () => {
    const map = new Map([
      ["A", "B"],
      ["B", "C"],
    ]);

    expect(restoreSkipCode("A B", map)).toEqual("B C");
  });
});

describe("replaceAsync", () => {
  it("observes pending replacements when another callback throws synchronously", async () => {
    const source = new URL("./source.ts", import.meta.url).href;
    const child = Bun.spawn(
      [
        process.execPath,
        "--eval",
        `
      import { replaceAsync } from ${JSON.stringify(source)};
      const unhandled = [];
      process.on("unhandledRejection", (error) => unhandled.push(error.message));
      let rejectPending;
      const pending = new Promise((_, reject) => { rejectPending = reject; });
      let message;
      try {
        await replaceAsync("ab", /./g, (value) => {
          if (value === "a") return pending;
          throw new Error("callback failed");
        });
      } catch (error) {
        message = error.message;
      }
      rejectPending(new Error("pending failed"));
      await new Promise((resolve) => setTimeout(resolve, 10));
      console.log(JSON.stringify({ message, unhandled }));
    `,
      ],
      { stdout: "pipe", stderr: "pipe" },
    );
    const output = await new Response(child.stdout).text();
    const errors = await new Response(child.stderr).text();

    expect(await child.exited).toEqual(0);
    expect(errors).toEqual("");
    expect(JSON.parse(output)).toEqual({ message: "callback failed", unhandled: [] });
  });

  it("replaces matches with the resolved replacer values", async () => {
    const result = await replaceAsync("a1 b2 c3", /\d/g, async (digit) => `<${digit}>`);
    expect(result).toBe("a<1> b<2> c<3>");
  });

  it("returns the original string when there are no matches", async () => {
    const result = await replaceAsync("abc", /\d/g, async (d) => d);
    expect(result).toBe("abc");
  });

  it("passes the numeric match offset to the replacer", async () => {
    const result = await replaceAsync("a1 b2", /\d/g, async (digit, offset) => `${digit}@${offset}`);

    expect(result).toBe("a1@1 b2@4");
  });

  it("preserves named captures, missing captures, offsets, and original input", async () => {
    const result = await replaceAsync("a ab", /(?<letter>a)(b)?/g, async (_match, _letter, suffix, offset, input, groups) => `${groups.letter}:${suffix ?? "-"}:${offset}:${input.length}`);

    expect(result).toEqual("a:-:0:4 a:b:2:4");
  });

  it("advances zero-width Unicode matches by code point while keeping UTF-16 offsets", async () => {
    const result = await replaceAsync("😀a", /(?:)/gu, async (_match, offset) => `<${offset}>`);

    expect(result).toEqual("<0>😀<2>a<3>");
  });

  it("honors Unicode sticky lastIndex and retains literal replacement markers", async () => {
    const matcher = /./uy;
    matcher.lastIndex = 2;

    const result = await replaceAsync("😀ab", matcher, async (_match, offset) => `${offset}[$&]`);

    expect(result).toEqual("😀2[$&]b");
    expect(matcher.lastIndex).toEqual(3);
  });

  it("resets global sticky lastIndex and stops at the first unmatched position", async () => {
    const matcher = /a/gy;
    matcher.lastIndex = 2;

    const result = await replaceAsync("a-a", matcher, async () => "X");

    expect(result).toEqual("X-a");
    expect(matcher.lastIndex).toEqual(0);
  });

  it("assembles replacement text in match order when promises settle in reverse", async () => {
    const first = Promise.withResolvers<string>();
    const second = Promise.withResolvers<string>();
    const pending = replaceAsync("a-a", /a/g, (_match, offset) => (offset === 0 ? first.promise : second.promise));
    second.resolve("second");
    await Promise.resolve();
    first.resolve("first");

    expect(await pending).toEqual("first-second");
  });

  it("uses the original match set when the caller mutates the RegExp while replacements are pending", async () => {
    let release!: () => void;
    const paused = new Promise<void>((resolve) => {
      release = resolve;
    });
    const matcher = /a/g;
    const pending = replaceAsync("a-a", matcher, async () => {
      await paused;
      return "x";
    });

    matcher.compile("b", "g");
    release();

    expect(await pending).toEqual("x-x");
  });

  it("matches native replacement behavior for overlapping custom exec results", async () => {
    const matcher = /./g;
    let call = 0;
    Object.defineProperty(matcher, "exec", {
      configurable: true,
      value() {
        if (call++ === 0) return Object.assign(["ab"], { index: 0, input: "abc" });
        if (call === 2) return Object.assign(["bc"], { index: 1, input: "abc" });
        return null;
      },
    });
    let replacements = 0;

    const result = await replaceAsync("abc", matcher, async () => `R${++replacements}`);

    expect(result).toEqual("R1c");
    expect(replacements).toEqual(2);
  });
});
