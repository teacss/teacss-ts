import { describe, expect, test } from "bun:test";
import { hasFragileSelector } from "./selector-fragility";

describe("hasFragileSelector", () => {
  const fragile = [
    ".a::before:hover",
    ".a:AFTER:focus",
    ".a::marker/**/:hover",
    ".a::part(x)::before:hover",
    ".a::slotted(p):hover",
    ":host::slotted(:hover):focus",
    ".a::part(x):first-child",
    ".a::part(x):nth-of-type(2)",
    ".a::part(x):EMPTY",
    ".a::part(x):has(b)",
    ".a::part(x):root",
    ".a::part(x):host",
    ".a::part(x):hover:only-child",
    ".a::part(x):not(:last-child)",
    ".a::part(x):is(:hover)",
    String.raw`.a::part(x)/**/:\66 irst-child`,
    ".a > li:lang(en,fr)",
    '.a:lang("en")',
    ".a:LANG(en/**/, fr)",
    '.a > li[data-x="a" s]',
    ".a[x=a S]",
    '.a:not([x="b"]):is([x="a" s])',
  ];
  const portable = [
    ".a::part(tab):hover",
    ":host::slotted(:hover)",
    ".a::slotted(:nth-child(2))::before",
    ".a::part(x):focus-visible:checked",
    ".a::part(x):dir(rtl)",
    ".a:first-child::part(x)",
    ".a:hover::before",
    ".a:lang(en)",
    String.raw`.a:lang(\*-CH)`,
    String.raw`.a:lang(en\,fr)`,
    ".a:lang(en):is(.b,.c)",
    '.a[x="a" i]',
    '.a[title="[x=a s]"]',
    ".a[s]",
    String.raw`.a\[x\=a\ s\]`,
  ];
  for (const selector of fragile) test(selector, () => expect(hasFragileSelector(selector)).toEqual(true));
  for (const selector of portable) test(selector, () => expect(hasFragileSelector(selector)).toEqual(false));
});
