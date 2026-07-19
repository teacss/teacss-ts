import { describe } from "bun:test";
import { assertRule } from "../../tests/testers";

/**
 * Integration: the `@` condition axis wired into the live generator.
 * `assertRule` checks the default (rule) layer; media/at-rule conditions wrap the
 * whole rule, so those also surface there.
 */
describe("@ condition axis — live generator integration", () => {
  // Pseudo-class condition.
  assertRule("text-color:red-500@hover", ".text-color\\:red-500\\@hover:hover{color:var(--color-red-500);}");
  assertRule("p:4@hover", ".p\\:4\\@hover:hover{padding:calc(var(--spacing) * 4);}");

  // Condition negation.
  assertRule("text-color:red-500@!disabled", ".text-color\\:red-500\\@\\!disabled:not(:disabled){color:var(--color-red-500);}");

  // Relational condition.
  assertRule("text-color:red-500@group-hover", ".group:hover .text-color\\:red-500\\@group-hover{color:var(--color-red-500);}");

  // Attribute condition.
  assertRule("text-color:red-500@data-[state=open]", '.text-color\\:red-500\\@data-\\[state\\=open\\][data-state="open"]{color:var(--color-red-500);}');

  // Writing-direction condition.
  assertRule("text-color:red-500@rtl", '[dir="rtl"] .text-color\\:red-500\\@rtl{color:var(--color-red-500);}');

  // Target combinator condition.
  assertRule("text-color:red-500@>li", ".text-color\\:red-500\\@\\>li > li{color:var(--color-red-500);}");

  // Viewport breakpoint.
  assertRule("text-color:red-500@md", "@media (min-width: 1024px){.text-color\\:red-500\\@md{color:var(--color-red-500);}}");

  // Container query.
  assertRule("text-color:red-500@container-sm", "@container (min-width: 24rem){.text-color\\:red-500\\@container-sm{color:var(--color-red-500);}}");

  // Arbitrary at-rule.
  assertRule("text-color:red-500@supports(display:grid)", "@supports (display:grid){.text-color\\:red-500\\@supports\\(display\\:grid\\){color:var(--color-red-500);}}");

  // Dark mode condition with the default class trigger.
  assertRule("text-color:red-500@dark", ".dark .text-color\\:red-500\\@dark{color:var(--color-red-500);}");

  // Stacked selector-first normalization: write order does not change output.
  assertRule("text-color:red-500@hover@group-hover", ".group:hover .text-color\\:red-500\\@hover\\@group-hover:hover{color:var(--color-red-500);}");
  assertRule("text-color:red-500@group-hover@hover", ".group:hover .text-color\\:red-500\\@group-hover\\@hover:hover{color:var(--color-red-500);}");
});
