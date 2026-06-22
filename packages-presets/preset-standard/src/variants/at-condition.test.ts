import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

/**
 * Integration: the `@` condition axis (#02–#11) wired into the live generator.
 * `assertRule` checks the default (rule) layer; media/at-rule conditions wrap the
 * whole rule, so those also surface there.
 */
describe("@ condition axis — live generator integration", () => {
  // pseudo-class (#05)
  assertRule("text-color:red-06@hover", ".text-color\\:red-06\\@hover:hover{color:var(--color-red-06);}");
  assertRule("p:4@hover", ".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");

  // NOT prefix (#07)
  assertRule("text-color:red-06@!disabled", ".text-color\\:red-06\\@\\!disabled:not(:disabled){color:var(--color-red-06);}");

  // relational (#06)
  assertRule("text-color:red-06@group-hover", ".group:hover .text-color\\:red-06\\@group-hover{color:var(--color-red-06);}");

  // attribute (#06)
  assertRule("text-color:red-06@data-[state=open]", '.text-color\\:red-06\\@data-\\[state\\=open\\][data-state="open"]{color:var(--color-red-06);}');

  // direction (#06)
  assertRule("text-color:red-06@rtl", '[dir="rtl"] .text-color\\:red-06\\@rtl{color:var(--color-red-06);}');

  // target combinator (#02)
  assertRule("text-color:red-06@>li", ".text-color\\:red-06\\@\\>li > li{color:var(--color-red-06);}");

  // breakpoint at-rule (#08)
  assertRule("text-color:red-06@md", "@media (min-width: 48rem){.text-color\\:red-06\\@md{color:var(--color-red-06);}}");

  // container query (#11)
  assertRule("text-color:red-06@container-sm", "@container (min-width: 24rem){.text-color\\:red-06\\@container-sm{color:var(--color-red-06);}}");

  // arbitrary at-rule (#10)
  assertRule("text-color:red-06@supports(display:grid)", "@supports (display:grid){.text-color\\:red-06\\@supports\\(display\\:grid\\){color:var(--color-red-06);}}");

  // mode dark (#16) — default class trigger
  assertRule("text-color:red-06@dark", ".dark .text-color\\:red-06\\@dark{color:var(--color-red-06);}");

  // stacked, selector-first normalization (#02): write order does not change output
  assertRule("text-color:red-06@hover@group-hover", ".group:hover .text-color\\:red-06\\@hover\\@group-hover:hover{color:var(--color-red-06);}");
  assertRule("text-color:red-06@group-hover@hover", ".group:hover .text-color\\:red-06\\@group-hover\\@hover:hover{color:var(--color-red-06);}");
});
