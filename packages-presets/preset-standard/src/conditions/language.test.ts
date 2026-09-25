import { describe, expect, test } from "bun:test";
import { parseCondition } from "@teacss/core";
import { createTester } from "../../tests/tester";
import { assertMatched, assertMerge, assertRule, testerPromise } from "../../tests/testers";
import { presetStandard } from "../index";
import { languageConditionResolver } from "./language";

describe("root language conditions", () => {
  assertRule("p:10@lang-zh", '.p\\:10\\@lang-zh:is(:where(html:root)[lang="zh" i],:where(html:root)[lang="zh" i] *){padding:calc(var(--spacing) * 10);}');
  assertRule("d:block@lang-en", '.d\\:block\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
  assertRule("d:block@lang-cmn", '.d\\:block\\@lang-cmn:is(:where(html:root)[lang="cmn" i],:where(html:root)[lang="cmn" i] *){display:block;}');
  assertRule("p:10@lang-zh-cn", '.p\\:10\\@lang-zh-cn:is(:where(html:root)[lang="zh-cn" i],:where(html:root)[lang="zh-cn" i] *){padding:calc(var(--spacing) * 10);}');
  assertRule("p:10@lang-zh-hans", '.p\\:10\\@lang-zh-hans:is(:where(html:root)[lang="zh-hans" i],:where(html:root)[lang="zh-hans" i] *){padding:calc(var(--spacing) * 10);}');
  assertRule("p:10@lang-zh-CN", '.p\\:10\\@lang-zh-CN:is(:where(html:root)[lang="zh-cn" i],:where(html:root)[lang="zh-cn" i] *){padding:calc(var(--spacing) * 10);}');
  assertRule("p:10@lang-zh-Hans", '.p\\:10\\@lang-zh-Hans:is(:where(html:root)[lang="zh-hans" i],:where(html:root)[lang="zh-hans" i] *){padding:calc(var(--spacing) * 10);}');
  assertRule("d:none!@!lang-zh-Hans-CN", '.d\\:none\\!\\@\\!lang-zh-Hans-CN:not(:is(:where(html:root)[lang="zh-hans-cn" i],:where(html:root)[lang="zh-hans-cn" i] *)){display:none !important;}');
  assertRule("d:none!@!lang-zh-hans-cn", '.d\\:none\\!\\@\\!lang-zh-hans-cn:not(:is(:where(html:root)[lang="zh-hans-cn" i],:where(html:root)[lang="zh-hans-cn" i] *)){display:none !important;}');
  assertRule("d:block@!lang-en", '.d\\:block\\@\\!lang-en:not(:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *)){display:block;}');
  assertRule("d:block!@lang-en@md", '@media (min-width: 1024px){.d\\:block\\!\\@lang-en\\@md:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block !important;}}');

  assertMatched("d:block@lang-ja d:block@lang-fr d:block@lang-qaa", ["d:block@lang-ja", "d:block@lang-fr", "d:block@lang-qaa"]);
  assertMatched("d:block@lang-zh-hk d:block@lang-zh-hant-hk d:block@lang-es-419 d:block@lang-zh-cmn-hans-cn", ["d:block@lang-zh-hk", "d:block@lang-zh-hant-hk", "d:block@lang-es-419", "d:block@lang-zh-cmn-hans-cn"]);
  assertMatched("d:block@lang-de-ch-1901 d:block@lang-sl-rozaj-biske-1994 d:block@lang-en-u-ca-gregory d:block@lang-en-a-aaa-b-bbb-x-private", ["d:block@lang-de-ch-1901", "d:block@lang-sl-rozaj-biske-1994", "d:block@lang-en-u-ca-gregory", "d:block@lang-en-a-aaa-b-bbb-x-private"]);
  assertMatched("d:block@lang-x-product d:block@lang-x-a-a d:block@lang-en-x-a d:block@lang-en-0-abc d:block@lang-abcd d:block@lang-abcdefgh-12345678", ["d:block@lang-x-product", "d:block@lang-x-a-a", "d:block@lang-en-x-a", "d:block@lang-en-0-abc", "d:block@lang-abcd", "d:block@lang-abcdefgh-12345678"]);
  assertMatched("d:block@lang-en-gb-oed d:block@lang-i-klingon d:block@lang-sgn-be-fr d:block@lang-zh-min-nan", ["d:block@lang-en-gb-oed", "d:block@lang-i-klingon", "d:block@lang-sgn-be-fr", "d:block@lang-zh-min-nan"]);
  assertMatched("d:block@lang-zh-HK d:block@lang-zh-Hant-HK d:block@lang-ZH d:block@!lang-EN d:block@lang-en-u-ca-Gregory", ["d:block@lang-zh-HK", "d:block@lang-zh-Hant-HK", "d:block@lang-ZH", "d:block@!lang-EN", "d:block@lang-en-u-ca-Gregory"]);
  assertMatched("d:block@lang-EN-u-CA-gregory d:block@lang-X-Product d:block@lang-I-KLINGON d:block@lang-sgn-BE-FR d:block@lang-ZH-cmn-Hans-CN", ["d:block@lang-EN-u-CA-gregory", "d:block@lang-X-Product", "d:block@lang-I-KLINGON", "d:block@lang-sgn-BE-FR", "d:block@lang-ZH-cmn-Hans-CN"]);
  assertMatched("d:block@lang-a d:block@lang-x d:block@lang-i-product d:block@lang-en-us-hans d:block@lang-en-a d:block@lang-en-a-b", []);
  assertMatched("d:block@lang-en-1234-1234 d:block@lang-sl-rozaj-rozaj d:block@lang-en-u-ca-gregory-u-nu-latn", []);
  assertMatched("d:block@lang-sl-rozaj-ROZAJ d:block@lang-en-u-ca-gregory-U-nu-latn d:block@lang-EN-US-Hans", []);
  assertMatched("d:block@zh-HK d:block@Lang-en", []);
  assertMatched("d:block@lang- d:block@lang-zh_HK d:block@lang-zh--HK d:block@lang-*", []);
  assertMatched("d:block@lang-abcdefghi d:block@lang-en-123456789 d:block@lang-1en d:block@lang-en-", []);
  assertMatched("d:block@lang-en_US d:block@lang-中文 d:block@lang-[en] d:block@!lang-zh_HK", []);
  assertMatched("d:block@lang-Ka d:block@lang-en-x-K d:block@lang-ſg d:block@lang-İn", []);

  test("rejects raw whitespace, escapes and injection before selector assembly", () => {
    for (const tag of ["en\n", "en\r", "en\t", "en\u2028", "en\u0000", " en", "en us", "e\\6e", 'en"]', "en/*x*/", "zh-cn\n", "x-private\n", 'zh-cn"]', "en-u-ca-gregory\u0000"]) {
      expect(languageConditionResolver(parseCondition(`lang-${tag}`), { conditions: [] })).toBeUndefined();
    }
    expect(languageConditionResolver({ raw: "lang-en", value: "lang-en", kind: "arbitrary", negate: false }, { conditions: [] })).toBeUndefined();
  });

  test("language names cannot fall through to custom breakpoints", async () => {
    const tester = await createTester({
      preset: presetStandard,
      config: { theme: { breakpoint: { "lang-en": "10px", "lang-": "20px", "lang-zh_HK": "30px", "lang-en-": "40px", "lang-zh-hk": "50px", "lang-ZH": "60px" } } },
      generate: { minify: true },
    });
    await tester.assertRule("d:block@lang-en", '.d\\:block\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
    await tester.assertRule("d:block@lang-zh-hk", '.d\\:block\\@lang-zh-hk:is(:where(html:root)[lang="zh-hk" i],:where(html:root)[lang="zh-hk" i] *){display:block;}');
    await tester.assertRule("d:block@lang-ZH", '.d\\:block\\@lang-ZH:is(:where(html:root)[lang="zh" i],:where(html:root)[lang="zh" i] *){display:block;}');
    await tester.assertMatched(["d:block@lang-", "d:block@!lang-", "d:block@lang-zh_HK", "d:block@!lang-zh_HK", "d:block@lang-en-"], []);
    await tester.assertRule("d:block@max-lang-en", "@media (max-width: 10px){.d\\:block\\@max-lang-en{display:block;}}");
  });

  test("unprefixed and differently cased custom breakpoints retain their names", async () => {
    const tester = await createTester({ preset: presetStandard, config: { theme: { breakpoint: { "zh-HK": "10px", "Lang-en": "20px" } } }, generate: { minify: true } });
    await tester.assertRule("d:block@zh-HK", "@media (min-width: 10px){.d\\:block\\@zh-HK{display:block;}}");
    await tester.assertRule("d:block@Lang-en", "@media (min-width: 20px){.d\\:block\\@Lang-en{display:block;}}");
  });

  test("source groups and explicit tokens emit the same language rules", async () => {
    const tester = await testerPromise;
    const source = await tester.generate('<html lang="zh"><div class="{d:block;p:10}@lang-zh"></div></html>');
    const explicit = await tester.generate(["d:block@lang-zh", "p:10@lang-zh"]);
    expect(source.css).toBe(explicit.css);
    expect([...source.matched].sort()).toEqual([...explicit.matched].sort());
    await tester.assertMatched('<html lang="zh"><p lang="en"></p></html>', []);
  });
});

describe("language condition composition", () => {
  assertRule("d:block@lang-en@group-hover", '[data-css-group]:hover .d\\:block\\@lang-en\\@group-hover:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
  assertRule("d:block@group-hover@lang-en", '[data-css-group]:hover .d\\:block\\@group-hover\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
  assertRule("d:block@lang-en@peer-checked", '[data-css-peer]:checked ~ .d\\:block\\@lang-en\\@peer-checked:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
  assertRule("d:block@>p@lang-en@::before", '.d\\:block\\@\\>p\\@lang-en\\@\\:\\:before:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *) > p::before{display:block;}');
  assertRule("d:block@lang-en@lang-en", '.d\\:block\\@lang-en\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *):is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *){display:block;}');
  assertRule("d:block@lang-en@lang-fr", '.d\\:block\\@lang-en\\@lang-fr:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *):is(:where(html:root)[lang="fr" i],:where(html:root)[lang="fr" i] *){display:block;}');
  assertRule("d:block@lang-en@!lang-en", '.d\\:block\\@lang-en\\@\\!lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *):not(:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *)){display:block;}');
});

describe("language conditions preserve existing zero-specificity wrappers", () => {
  assertRule(
    "space-x:2@lang-en",
    ':where(.space-x\\:2\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *)>:not(:last-child)){--T-space-x-reverse:0;margin-left: calc(calc(var(--spacing) * 2) * var(--T-space-x-reverse));margin-right: calc(calc(var(--spacing) * 2) * calc(1 - var(--T-space-x-reverse)));}',
  );
  assertRule(
    "divide-x-width:1@lang-en",
    ':where(.divide-x-width\\:1\\@lang-en:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *)>:not(:last-child)){--T-divide-x-width:1px;border-right-width:var(--T-divide-x-width);border-bottom-width:var(--T-divide-y-width);border-right-style:var(--T-divide-style);border-bottom-style:var(--T-divide-style);border-right-color:var(--T-divide-color);border-bottom-color:var(--T-divide-color);}',
  );
  assertRule("d:block@lang-en@[:where(&)]", ':where(.d\\:block\\@lang-en\\@\\[\\:where\\(\\&\\)\\]:is(:where(html:root)[lang="en" i],:where(html:root)[lang="en" i] *)){display:block;}');
});

describe("language conditions merge case-insensitively without reordering", () => {
  assertMerge(["p:2@lang-en", "p:4@lang-en"], "p:4@lang-en");
  assertMerge(["p:2@lang-en", "p:4@lang-zh"], "p:2@lang-en p:4@lang-zh");
  assertMerge(["p:2", "p:4@lang-en"], "p:2 p:4@lang-en");
  assertMerge(["p:1@lang-zh-HK", "p:2@lang-zh-hk"], "p:2@lang-zh-hk");
  assertMerge(["p:1@lang-zh-cn", "p:2@lang-zh-CN"], "p:2@lang-zh-CN");
  assertMerge(["p:1@lang-ZH", "p:2@lang-zh"], "p:2@lang-zh");
  assertMerge(["p:1!@!lang-ZH", "p:2@!lang-zh"], "p:1!@!lang-ZH");
  assertMerge(["p:2@lang-en@hover", "p:4@hover@lang-en"], "p:2@lang-en@hover p:4@hover@lang-en");
  assertMerge(["p:2@lang-en", "p:4@!lang-en"], "p:2@lang-en p:4@!lang-en");
});
