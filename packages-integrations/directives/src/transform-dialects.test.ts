import { expect, it } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import MagicString from "magic-string";
import * as sass from "sass";
import { transformDirectives } from "./transform";

const P = "padding:calc(var(--spacing) * 4);";
const M = "margin:calc(var(--spacing) * 2);";

const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>], theme: { colors: { brand: "#abcdef" } } as never });

async function transform(id: string, css: string): Promise<string> {
  const code = new MagicString(css);
  await transformDirectives(code, generator, {}, id);
  return code.toString();
}

function expectOutputs(title: string, rows: readonly (readonly [id: string, css: string, expected: string])[]) {
  it(title, async () => {
    for (const [id, css, expected] of rows) expect([id, css, await transform(id, css)]).toEqual([id, css, expected]);
  });
}

expectOutputs("an @apply in an at-rule nested in a pseudo-element rule keeps the element last", [
  ["a.css", ".a::before { @media (x) { @apply m:2 p:4@hover; } }", `.a::before { @media (x) { ${M} } }@media (x){.a:hover::before{${P}}}`],
  ["a.css", ".a::placeholder { @supports (x:y) { @media (x) { @apply p:4@hover; } } }", `.a::placeholder { @supports (x:y) { @media (x) {  } } }@supports (x:y){@media (x){.a:hover::placeholder{${P}}}}`],
  ["a.scss", ".a::before { @screen md { @apply p:4@hover; } }", `.a::before { @media (min-width: 1024px){  } }@media (min-width: 1024px){.a:hover::before{${P}}}`],
  ["a.css", ".x { &::before { @media (x) { @apply p:4@hover; } } }", `.x { &::before { @media (x) {  } }@media (x){&:hover::before{${P}}} }`],
  ["a.css", ".a::before { @media (x) { @apply p:4@::after; } }", ".a::before { @media (x) {  } }"],
]);

expectOutputs("rules moved after a pseudo-element rule keep the cascade order", [
  ["a.css", ".a::before { @media (x) { @apply p:4@hover; } @apply m:2@hover; }", `.a::before { @media (x) {  }  }@media (x){.a:hover::before{${P}}}.a:hover::before{${M}}`],
  ["a.css", ".a::before { @apply m:2@hover; @media (x) { @apply p:4@hover; } }", `.a::before {  @media (x) {  } }@media (x){.a:hover::before{${P}}}.a:hover::before{${M}}`],
  ["a.css", ".a::before { @media (x) { @apply m:2@hover; @supports (y:z) { @apply p:4@hover; } } }", `.a::before { @media (x) {  @supports (y:z) {  } } }@media (x){@supports (y:z){.a:hover::before{${P}}}.a:hover::before{${M}}}`],
  ["a.css", ".a::before { @media (x) { @apply p:4@hover; } @media (y) { @apply m:2@hover; } }", `.a::before { @media (x) {  } @media (y) {  } }@media (x){.a:hover::before{${P}}}@media (y){.a:hover::before{${M}}}`],
]);

expectOutputs("an @apply in a rule nested in a pseudo-element rule keeps the element last", [
  ["a.css", ".a::before { &{ @apply p:4@hover; } }", `.a::before {  }.a:hover::before{${P}}`],
  ["a.css", ".a::before { &{ @apply m:2 p:4@hover; } }", `.a::before { &{ ${M} } }.a:hover::before{${P}}`],
  ["a.css", ".a::before { &.b { @apply p:4@hover; } }", `.a::before {  }.a.b:hover::before{${P}}`],
  ["a.css", ".a::before { @media (x) { &{ @apply p:4@hover; } } }", `.a::before { @media (x) {  } }@media (x){.a:hover::before{${P}}}`],
  ["a.css", ".a::before { &.b { @media (x) { @apply p:4@hover; } @apply m:2@hover; } }", `.a::before { &.b { @media (x) {  }  } }@media (x){.a.b:hover::before{${P}}}.a.b:hover::before{${M}}`],
  ["a.css", ".a::before { @media (x) { @apply p:4@hover; } &{ @apply m:2@hover; } }", `.a::before { @media (x) {  }  }@media (x){.a:hover::before{${P}}}.a:hover::before{${M}}`],
  ["a.css", ".a::before { &{ @apply m:2@hover; } @media (x) { @apply p:4@hover; } }", `.a::before {  @media (x) {  } }.a:hover::before{${M}}@media (x){.a:hover::before{${P}}}`],
  ["a.css", ".a::before { &{ @apply p:4@hover; } @apply m:2@hover; }", `.a::before {   }.a:hover::before{${P}}.a:hover::before{${M}}`],
  ["a.css", ".a::before { & .c { @apply p:4@hover; } }", `.a::before { & .c:hover{${P}} }`],
]);

expectOutputs("only selectors whose & takes the element move", [
  ["a.css", ".a::before { & .c, &.d { @apply p:4@hover; } }", `.a::before { & .c:hover{${P}} }.a.d:hover::before{${P}}`],
  ["a.css", ".a::before, .b { & .c, &.d { @apply p:4@hover; } }", `.a::before, .b { & .c:hover,&.d:hover{${P}} }.a.d:hover::before{${P}}`],
  ["a.css", ".a::before, .b { .x &, &:focus { @apply p:4@hover; } }", `.a::before, .b { .x &:hover,&:focus:hover{${P}} }.x .a:hover::before,.a:focus:hover::before{${P}}`],
  ["a.css", ".a::before, .b { & .c, &.d { @media (x) { @apply p:4@hover; } } }", `.a::before, .b { & .c, &.d { @media (x) {  &:hover{${P}}} } }@media (x){.a.d:hover::before{${P}}}`],
  ["a.css", ".a::before { &::after, &.b { @apply p:4@hover; } }", `.a::before { &:hover::after{${P}} }.a.b:hover::before{${P}}`],
  ["a.css", ".a::before { &div { @apply p:4@hover; } }", `.a::before { &div:hover{${P}} }`],
  ["a.scss", ".a::before { &-x, &__y { @apply p:4@hover; } }", `.a::before { &-x:hover,&__y:hover{${P}} }`],
  ["a.css", ".a::before { & + & { @apply p:4@hover; } }", `.a::before { &+&:hover{${P}} }`],
  ["a.css", ".card .title::before { .dark & { @apply p:4@hover; } }", `.card .title::before {  }.dark :is(.card .title):hover::before{${P}}`],
  ["a.scss", ".card .title::before { .dark & { @apply p:4@hover; } }", `.card .title::before {  }.dark .card .title:hover::before{${P}}`],
  ["a.css", ".a::before, .c::before { &.k { @apply p:4@hover; } }", `.a::before, .c::before {  }:is(.a,.c).k:hover::before{${P}}`],
  ["a.css", "div::before { .b& { @apply p:4@hover; } }", `div::before {  }.b:is(div):hover::before{${P}}`],
  ["a.css", ".a::before, .b::after { &.k { @media (x) { &.m { @apply p:4@hover; } } } }", `.a::before, .b::after { &.k { @media (x) {  } } }@media (x){.a.k{&.m:hover::before{${P}}}}@media (x){.b.k{&.m:hover::after{${P}}}}`],
]);

expectOutputs("a nested pseudo-element rule keeps its parent in moved selectors", [
  ["a.css", ".p { .a::before { .dark & { @apply p:4@hover; } } }", `.p { .a::before {  }.dark :is(& .a):hover::before{${P}} }`],
  ["a.scss", ".p { .a::before { .dark & { @apply p:4@hover; } } }", `.p { .a::before {  }.dark & .a:hover::before{${P}} }`],
  ["a.less", ".p { @media (x) { .a::before, .b::before { .dark & { @apply p:4@hover; } } } }", `.p { @media (x) { .a::before, .b::before {  }.dark & .a:hover::before,.dark & .b:hover::before{${P}} } }`],
  ["a.css", ".p { .a::before { &.k { @apply p:4@hover; } } }", `.p { .a::before {  }.a.k:hover::before{${P}} }`],
  ["a.css", ".p { .x &::before { .dark & { @apply p:4@hover; } } }", `.p { .x &::before {  }.dark :is(.x &):hover::before{${P}} }`],
]);

expectOutputs("a pseudo-element rule in @scope keeps the root in moved selectors", [
  ["a.css", "@scope (.w) { .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { .a::before {  }.dark :is(& .a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { @media (x) { .a::before { .dark & { @apply p:4@hover; } } } }", `@scope (.w) { @media (x) { .a::before {  }.dark :is(& .a):hover::before{${P}} } }`],
  ["a.css", "@scope (.w) { @apply p:4; .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { ${P} .a::before {  }.dark :is(& .a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { .a::before { &.k { @apply p:4@hover; } } }", `@scope (.w) { .a::before {  }.a.k:hover::before{${P}} }`],
  ["a.scss", "@scope (.w) { .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { .a::before {  }.dark .a:hover::before{${P}} }`],
]);

expectOutputs("a pseudo-element rule naming :scope keeps its selector in @scope", [
  ["a.css", "@scope (.w) { :scope > .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :scope > .a::before {  }.dark :is(:scope>.a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :scope::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :scope::before {  }.dark :scope:hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :scope .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :scope .a::before {  }.dark :is(:scope .a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :is(:scope > .a)::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :is(:scope > .a)::before {  }.dark :is(:scope>.a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :where(.b, :scope) .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :where(.b, :scope) .a::before {  }.dark :is(:where(.b,:scope) .a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :SC\\6f pe > .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :SC\\6f pe > .a::before {  }.dark :is(:SC\\6f pe>.a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) to (.x) { :scope > .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) to (.x) { :scope > .a::before {  }.dark :is(:scope>.a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { @scope (.v) { :scope > .a::before { .dark & { @apply p:4@hover; } } } }", `@scope (.w) { @scope (.v) { :scope > .a::before {  }.dark :is(:scope>.a):hover::before{${P}} } }`],
  ["a.css", "@layer l { @scope (.w) { @media (x) { :scope > .a::before { .dark & { @apply p:4@hover; } } } } }", `@layer l { @scope (.w) { @media (x) { :scope > .a::before {  }.dark :is(:scope>.a):hover::before{${P}} } } }`],
  ["a.module.css", "@scope (.w) { :scope > .a::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :scope > .a::before {  }.dark :is(:scope>.a):hover::before{${P}} }`],
  ["a.css", "@scope (.w) { :scope > .a::before, .b::before { .dark & { @apply p:4@hover; } } }", `@scope (.w) { :scope > .a::before, .b::before {  }.dark :is(:scope>.a,& .b):hover::before{${P}} }`],
  ["a.css", '@scope (.w) { [data-x=":scope"] .a::before { .dark & { @apply p:4@hover; } } }', `@scope (.w) { [data-x=":scope"] .a::before {  }.dark :is(& [data-x=":scope"] .a):hover::before{${P}} }`],
  ["a.css", ".p { :scope > .a::before { .dark & { @apply p:4@hover; } } }", `.p { :scope > .a::before {  }.dark :is(& :scope>.a):hover::before{${P}} }`],
]);

expectOutputs("a Less mixin, guard or extend hosts @apply as &", [
  ["a.less", ".m() { @apply p:4@hover; }\n.b { .m(); }", `.m() {  &:hover{${P}}}\n.b { .m(); }`],
  ["a.less", ".m(@a; @b) when (@a > 1) { @apply p:4@hover; }", `.m(@a; @b) when (@a > 1) {  &:hover{${P}}}`],
  ["a.less", "#ns { .m() { @apply p:4@hover; } }", `#ns { .m() {  &:hover{${P}}} }`],
  ["a.less", ".a when (@mode = dark) { @apply p:4@hover; }", `.a when (@mode = dark) {  &:hover{${P}}}`],
  ["a.less", ".a:extend(.b all) { @apply p:4@hover; }", `.a:extend(.b all) {  &:hover{${P}}}`],
  ["a.styl", "m() { @apply p:4@hover; }", `m() {  &:hover{${P}}}`],
  ["a.less", ".m() { @apply p:4; }", `.m() { ${P} }`],
  ["a.less", ".a:not(.b) { @apply p:4@hover; }", `.a:not(.b):hover{${P}}`],
  ["a.less", '.a[data-tip="Show when hovered"]::after { @apply p:4@hover; }', `.a[data-tip="Show when hovered"]:hover::after{${P}}`],
  ["a.scss", ".a[title=':extend(x)']::before /* when (x) */ { @apply p:4@hover; }", `.a[title=":extend(x)"]:hover::before{${P}}`],
]);

expectOutputs("a host with comments or interpolation takes conditions per selector", [
  ["a.css", ".a, /* legacy */\n.b { @apply p:4@hover; }", `.a:hover,.b:hover{${P}}`],
  ["a.css", ".a /* x */ { @apply p:4@hover; }", `.a:hover{${P}}`],
  ["a.css", ".a/* x */.b { @apply p:4@hover; }", `.a.b:hover{${P}}`],
  ["a.scss", ".a-#{$n}::before, .b { @apply p:4@hover; }", `.a-#{$n}:hover::before,.b:hover{${P}}`],
  ["a.less", ".a-@{n}, @{m} { @apply p:4@hover; }", `.a-@{n}:hover,@{m}:hover{${P}}`],
  ["a.scss", '.a-#{f("}x")}::before { @apply p:4@hover; }', `.a-#{f("}x")}:hover::before{${P}}`],
  ["a.scss", ".a-#{f('{x')}::before { @apply p:4@hover; }", `.a-#{f('{x')}:hover::before{${P}}`],
]);

expectOutputs("a preprocessor moves the plain selectors of a mixed list too", [
  ["a.scss", ".a::before, .q { &.k { @apply p:4@hover; } }", `.a::before, .q {  }.a.k:hover::before{${P}}.q.k:hover{${P}}`],
  ["a.less", ".a::before, .q { &.k { @apply p:4@hover; } }", `.a::before, .q {  }.a.k:hover::before{${P}}.q.k:hover{${P}}`],
  ["a.scss", ".a::before, .q { &.k, & .c { @apply p:4@hover; } }", `.a::before, .q { & .c:hover{${P}} }.a.k:hover::before{${P}}.q.k:hover{${P}}`],
  ["a.less", ".a::before, .q { &.k, & .c { @apply p:4@hover; } }", `.a::before, .q { & .c:hover{${P}} }.a.k:hover::before{${P}}.q.k:hover{${P}}`],
  ["a.scss", ".a::before, .q { &.k { @media (x) { @apply p:4@hover; } } }", `.a::before, .q { &.k { @media (x) {  } } }@media (x){.a.k:hover::before{${P}}}@media (x){.q.k:hover{${P}}}`],
  ["a.less", ".a::before, .q { &.k { @media (x) { @apply p:4@hover; } } }", `.a::before, .q { &.k { @media (x) {  } } }@media (x){.a.k:hover::before{${P}}}@media (x){.q.k:hover{${P}}}`],
]);

expectOutputs("a Less detached ruleset holds directives", [
  ["a.less", "@l: a, b;\neach(@l, { .s-@{value} { @apply p:4; } });", `@l: a, b;\neach(@l, { .s-@{value} { ${P} } });`],
  ["a.less", ".a { each(@l, { @apply p:4; }); }", `.a { each(@l, { ${P} }); }`],
  ["a.less", ".m({ @apply p:4; }, { color: f(1); @apply m:2; });", `.m({ ${P} }, { color: f(1); ${M} });`],
  ["a.less", "@r: { @apply p:4; };", `@r: { ${P} };`],
  ["a.less", ".a { @apply m:2; .m({ @apply p:4; }); }", `.a { ${M} .m({ ${P} }); }`],
  ["a.less", "@r: { @apply m:2@hover; };", `@r: {  &:hover{${M}}};`],
]);

expectOutputs("a Sass mixin or content block holds directives", [
  ["a.scss", "@mixin m { @apply p:4; }", `@mixin m { ${P} }`],
  ["a.scss", "@mixin m($c) { @apply p:4; color: $c; }", `@mixin m($c) { ${P} color: $c; }`],
  ["a.scss", "@include mq(md) { @apply p:4; }", `@include mq(md) { ${P} }`],
  ["a.scss", ".a { @include mq(md) using ($x) { @apply p:4; } }", `.a { @include mq(md) using ($x) { ${P} } }`],
  ["a.scss", ".a { @each $k in a, b { @apply p:4; } }", `.a { @each $k in a, b { ${P} } }`],
  ["a.scss", ".a { @if $x { @apply p:4; } @else { @apply p:4; } }", `.a { @if $x { ${P} } @else { ${P} } }`],
  ["a.scss", ".a { @for $i from 1 through 2 { @apply p:4; } }", `.a { @for $i from 1 through 2 { ${P} } }`],
  ["a.scss", ".a { @while $i > 0 { @apply p:4; } }", `.a { @while $i > 0 { ${P} } }`],
  ["a.scss", "@mixin m { @each $k in a { @apply p:4; } }", `@mixin m { @each $k in a { ${P} } }`],
]);

expectOutputs("line comments and preprocessor statements around a directive stay as written", [
  ["a.scss", "$r: 4px;\n.a { @apply p:4; border-radius: $r; }", `$r: 4px;\n.a { ${P} border-radius: $r; }`],
  ["a.scss", "$m: (a: 1, b: 2);\n.a { @apply p:4; }", `$m: (a: 1, b: 2);\n.a { ${P} }`],
  ["a.scss", ".a-#{$x} { @apply p:4; }", `.a-#{$x} { ${P} }`],
  ["a.scss", ".a { #{$prop}: 1px; @apply p:4; }", `.a { #{$prop}: 1px; ${P} }`],
  ["a.scss", "@media #{$mq} { .a { @apply p:4; } }", `@media #{$mq} { .a { ${P} } }`],
  ["a.scss", "@each $k, $v in $map { .t-#{$k} { color: $v; } }\n.a { @include m(red); @apply p:4; }", `@each $k, $v in $map { .t-#{$k} { color: $v; } }\n.a { @include m(red); ${P} }`],
  ["a.less", ".mixin() { color: red; }\n.a { .mixin(); @apply p:4; }", `.mixin() { color: red; }\n.a { .mixin(); ${P} }`],
  ["a.less", ".a { .b; .m() !important; #ns > .m(); @apply p:4; }", `.a { .b; .m() !important; #ns > .m(); ${P} }`],
  ["a.less", ".@{name} { @apply p:4; }", `.@{name} { ${P} }`],
  ["a.less", "@{sel} { @{prop}-color: red; @apply p:4; }", `@{sel} { @{prop}-color: red; ${P} }`],
  ["a.less", ".a { @r: { color: red; }; @r(); @apply p:4; };", `.a { @r: { color: red; }; @r(); ${P} };`],
  ["App.vue?vue&type=style&index=0&lang.scss", "$c: red;\n.a { @apply p:4; color: $c; }", `$c: red;\n.a { ${P} color: $c; }`],
  ["/p/a.scss", ".a {\n  // note; more\n  @apply p:4; // tail; x\n  background: url(//cdn/a.png);\n}", `.a {\n  // note; more\n  ${P} // tail; x\n  background: url(//cdn/a.png);\n}`],
  ["/p/a.scss", "// don't\n.a {\n  $m: (a: 1, // isn't\n    b: 2);\n  @apply p:4;\n}", `// don't\n.a {\n  $m: (a: 1, // isn't\n    b: 2);\n  ${P}\n}`],
  ["/p/x.scss", ".a { b: url(#{fn($a)}//img.png); @apply p:4; }", `.a { b: url(#{fn($a)}//img.png); ${P} }`],
]);

expectOutputs("escapes outside strings and empty custom properties do not end a statement", [
  ["a.css", ".a\\{b { @apply p:4; }", `.a\\{b { ${P} }`],
  ["a.css", ".a\\;b { --x:; @apply p:4; }", `.a\\;b { --x:; ${P} }`],
]);

expectOutputs("a preprocessor variable reads theme()", [
  ["a.scss", "$brand: theme('colors.brand');\n.a { color: $brand; }", "$brand: #abcdef;\n.a { color: $brand; }"],
  ["a.scss", "$brand: theme('colors.brand') !default;", "$brand: #abcdef !default;"],
]);

expectOutputs("a @screen head after any whitespace or comment", [
  ["a.css", ".a{@screen\tmd{color:red}}", ".a{@media (min-width: 1024px){color:red}}"],
  ["a.css", ".a{@screen\nmd{color:red}}", ".a{@media (min-width: 1024px){color:red}}"],
  ["a.css", ".a{@screen /* c */ md{color:red}}", ".a{@media (min-width: 1024px){color:red}}"],
]);

expectOutputs("a @screen block leaves its comments and strings alone, and a nested @screen takes its own breakpoint", [
  ["a.css", '@screen md {\n  /* @screen lg */\n  .a { content: "@screen lg" }\n}', '@media (min-width: 1024px){\n  /* @screen lg */\n  .a { content: "@screen lg" }\n}'],
  ["a.css", "@screen md {\n@screen at-xl {.a{color:red}}\n}", "@media (min-width: 1024px){\n@media (min-width: 1440px){.a{color:red}}\n}"],
]);

expectOutputs("a Less variable named like a directive is not one", [
  ["a.less", "@screen: 768px;\n.a { @apply p:4; }", `@screen: 768px;\n.a { ${P} }`],
  ["a.less", "@apply: x;\n.a { @apply p:4; }", `@apply: x;\n.a { ${P} }`],
]);

it("reads `@apply: x;` in plain CSS as the directive", async () => {
  expect(transform("a.css", "@apply: x;")).rejects.toThrow("is outside a style rule or @scope");
});

it("rejects indented Sass that uses a directive", async () => {
  for (const id of ["a.sass", "App.vue?vue&type=style&index=0&lang.sass"]) expect(transform(id, ".a\n  @apply p:4\n")).rejects.toThrow("indented Sass");
  expect(await transform("a.sass", ".a\n  color: red\n")).toBe(".a\n  color: red\n");
});

it("reports a preprocessor directive outside any host", async () => {
  for (const [id, css] of [
    ["a.scss", "@function f() { @apply p:4; @return 1; }"],
    ["a.scss", "@each $k in a, b { @apply p:4; }"],
    ["a.scss", "@if $x { @apply p:4; }"],
    ["a.css", "@mixin m { @apply p:4; }"],
  ]) {
    expect(transform(id, css)).rejects.toThrow("is outside a style rule or @scope");
  }
});

it("takes only plain declarations in a keyframe block", async () => {
  expect(await transform("a.css", "@keyframes k { from { @apply p:4; } }")).toBe(`@keyframes k { from { ${P} } }`);
  expect(transform("a.css", "@keyframes k { 50% { @apply p:4@hover; } }")).rejects.toThrow('[@teacss] @apply: "p:4@hover" needs a selector or condition, which a @keyframes block cannot hold in a.css');
  expect(transform("a.css", "@-webkit-keyframes k { to { @apply {p:4}@hover; } }")).rejects.toThrow("cannot hold");
  for (const css of ["@keyframes k { @apply p:4; }", ".a { @keyframes k { @apply p:4; } }"]) expect(transform("a.css", css)).rejects.toThrow("is outside a style rule or @scope");
});

it("grows linearly with the rules nested in a pseudo-element rule", async () => {
  const output = (levels: number, id: string, open: string) => transform(id, `.a::before{${open.repeat(levels)}@apply m:2@hover;${"}".repeat(levels)}}`);
  expect(await output(2, "a.css", "&.k,&.m{")).toBe(`.a::before{&.k,&.m{}}.a.k,.a.m{&.k:hover::before,&.m:hover::before{${M}}}`);
  for (const id of ["a.css", "a.scss"]) {
    for (const open of ["&.k,&.m{", "&.k,&.m{@apply p:4@hover;"]) {
      const [small, medium, large] = await Promise.all([20, 40, 60].map(async (levels) => (await output(levels, id, open)).length));
      expect(large - medium).toBe(medium - small);
    }
  }
});

it("copies each at-rule head once for deep at-rules in a pseudo-element rule", async () => {
  const head = `@media (min-width: ${"1".repeat(100)}px)`;
  const levels = 200;
  const css = await transform("a.css", `.a::before{${`${head}{@apply p:4@hover;`.repeat(levels)}${"}".repeat(levels)}}`);
  expect(css.split(head).length - 1).toBe(2 * levels);
  expect(css.split(".a:hover::before").length - 1).toBe(levels);
});

it("orders shortcut members as the classes do", async () => {
  const official = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
  const fontWeights = (css: string, selectors: readonly string[]) =>
    css
      .split("}")
      .flatMap((rule) => {
        const [head, body] = rule.split("{").slice(-2);
        return body !== undefined && selectors.includes(head.split("\n").at(-1)!.trim()) ? body.split(";") : [];
      })
      .filter((declaration) => declaration.startsWith("font-weight:"));
  for (const [base, modifier] of [
    ["btn", "btn--large"],
    ["btn", "label-1x"],
    ["btn", "label-3x"],
  ]) {
    const { css: sheet } = await official.generate(new Set([base, modifier]), { preflights: false });
    const code = new MagicString(`.x{@apply ${base} ${modifier};}`);
    await transformDirectives(code, official, {}, "test.css");
    const classes = fontWeights(sheet, [`.${base}`, `.${modifier}`]);
    expect(classes.length).toBeGreaterThan(1);
    expect(fontWeights(code.toString(), [".x"]).at(-1)).toBe(classes.at(-1)!);
  }
});

expectOutputs("theme() resolves in at-rule preludes and preprocessor values", [
  ["a.css", "@media (min-width: theme('breakpoint.md')) { .a { color: red } }", "@media (min-width: 1024px) { .a { color: red } }"],
  ["a.css", "@container (width > theme('breakpoint.md')) { .a { color: red } }", "@container (width > 1024px) { .a { color: red } }"],
  ["a.css", "@supports (color: theme('colors.blue.500')) { .a { color: red } }", "@supports (color: oklch(86.4% 0.069 243.182)) { .a { color: red } }"],
  ["a.css", "@custom-media --md (min-width: theme('breakpoint.md'));", "@custom-media --md (min-width: 1024px);"],
  ["a.css", "@import url(\"x.css\") (min-width: theme('breakpoint.md'));\n.a { color: red }", '@import url("x.css") (min-width: 1024px);\n.a { color: red }'],
  ["a.css", ".a::before { @media (min-width: theme('breakpoint.md')) { @apply p:4@hover; } }", `.a::before { @media (min-width: 1024px) {  } }@media (min-width: 1024px){.a:hover::before{${P}}}`],
  ["a.less", "@x: theme('breakpoint.md');\n.a { @y: theme('breakpoint.md'); }", "@x: 1024px;\n.a { @y: 1024px; }"],
  ["a.scss", "@include m(theme('breakpoint.md'));\n@function f() { @return theme('breakpoint.md'); }", "@include m(1024px);\n@function f() { @return 1024px; }"],
  ["a.scss", "@media (min-width: theme('breakpoint.md')) { .a { color: red } }", "@media (min-width: 1024px) { .a { color: red } }"],
  ["a.scss", "@if theme('breakpoint.md') == 1 { .a { color: red } }", "@if 1024px == 1 { .a { color: red } }"],
  ["a.scss", "@each $w in theme('breakpoint.md') { .a { color: red } }", "@each $w in 1024px { .a { color: red } }"],
  ["a.scss", ".a-#{theme('breakpoint.md')} { color: red }", ".a-#{1024px} { color: red }"],
  ["a.scss", ".a-#{theme('breakpoint.md')} { @apply p:4@hover; }", `.a-#{1024px}:hover{${P}}`],
  ["a.scss", "@mixin m($k: theme('colors.brand')) { color: $k; }", "@mixin m($k: #abcdef) { color: $k; }"],
  ["a.scss", "@include m(theme('colors.brand', #{$x}));", "@include m(theme('colors.brand', #{$x}));"],
  ["a.less", ".m(@c: theme('colors.brand')) {}", ".m(@c: #abcdef) {}"],
  ["a.less", ".a { .m(theme('breakpoint.md')); }", ".a { .m(1024px); }"],
  ["a.styl", ".a\n  width theme('breakpoint.md')\n", ".a\n  width 1024px\n"],
]);

expectOutputs("a preprocessor's own theme name is left alone", [
  ["a.scss", "@function theme($key) { @return map-get($theme, $key); }", "@function theme($key) { @return map-get($theme, $key); }"],
  ["a.scss", "@mixin theme($mode) { color: red; }\n.a { @include theme('dark'); }", "@mixin theme($mode) { color: red; }\n.a { @include theme('dark'); }"],
  ["a.scss", "@if theme($key) { .a { color: red } }", "@if theme($key) { .a { color: red } }"],
  ["a.less", ".theme('dark');\n.theme(@a) { color: red }", ".theme('dark');\n.theme(@a) { color: red }"],
]);

it("rejects theme() where it stays unsupported", async () => {
  for (const [id, css] of [
    ["a.css", "@layer theme('breakpoint.md') { .a { color: red } }"],
    ["a.css", ".a:nth-child(theme('breakpoint.md')) { color: red }"],
  ] as const) {
    await expect(transform(id, css)).rejects.toThrow(`theme() cannot be resolved in`);
  }
});

it("rejects icon() in a plain CSS at-rule prelude", async () => {
  for (const css of ["@layer icon('lucide-house') { .a { color: red } }", "@media (x: icon('lucide-house')) { .a { color: red } }", '@supports (background: icon("lucide-house")) { .a { color: red } }', "@import 'a.css' supports(background: icon('lucide-house'));"]) {
    await expect(transform("a.css", css)).rejects.toThrow("icon() cannot be resolved in");
  }
});

it("rejects icon() in a plain CSS selector, as it does theme()", async () => {
  for (const css of [".a:is(icon('lucide-house')) { color: red }", '.a[x="y"]:nth-child(icon("lucide-house")) { color: red }']) {
    await expect(transform("a.css", css)).rejects.toThrow("icon() cannot be resolved in");
  }
});

expectOutputs("a custom property's // text is no comment, and a // comment ends at any line break", [
  ["a.scss", ":root { --cdn: //cdn.example.com/x; }\n.a { @apply p:4; }", `:root { --cdn: //cdn.example.com/x; }\n.a { ${P} }`],
  ["a.scss", ".a { --x: //y; @apply p:4; }", `.a { --x: //y; ${P} }`],
  ["a.scss", "// note\r.a { @apply p:4; }", `// note\r.a { ${P} }`],
  ["a.scss", "// note\f.a { @apply p:4; }", `// note\f.a { ${P} }`],
]);

expectOutputs("an apply variable's quoted list may span lines and take a // comment in Sass and Less", [
  ["a.scss", '.a {\n  --at-apply: "p:4\n    m:2";\n}\n', `.a {\n  ${P}${M}\n}\n`],
  ["a.less", '.a {\n  --at-apply: "p:4\n    m:2";\n}\n', `.a {\n  ${P}${M}\n}\n`],
  ["a.scss", ".a {\n  --at-apply: p:4 m:2 // spacing\n}\n", `.a {\n  ${P}${M}}\n`],
]);

expectOutputs("a selector or argument that holds --name: is no custom property, so a // comment after it stays a comment", [
  ["a.scss", ".btn {\n  &--primary:hover {\n    // hover state\n    @apply p:4;\n  }\n}\n", `.btn {\n  &--primary:hover {\n    // hover state\n    ${P}\n  }\n}\n`],
  ["a.less", ".btn {\n  &--primary:hover { color: red; } // don't touch\n  @apply p:4;\n}\n", `.btn {\n  &--primary:hover { color: red; } // don't touch\n  ${P}\n}\n`],
  ["a.scss", "@container style(--x: y) { // note\n  .a { @apply p:4; }\n}", `@container style(--x: y) { // note\n  .a { ${P} }\n}`],
  ["a.less", ".btn {\n  @{b}--primary:hover {\n    // hover state\n    @apply m:2;\n  }\n}\n", `.btn {\n  @{b}--primary:hover {\n    // hover state\n    ${M}\n  }\n}\n`],
]);

// teacss-rs reads `--primary:` after an interpolation's `}` as a custom property, whose value runs to the block's `}`.
expectOutputs("a custom property after a Sass interpolation keeps its value, as teacss-rs reads it", [["a.scss", ".btn {\n  $b: &;\n  #{$b}--primary:hover {\n    // hover state\n    @apply m:2;\n  }\n}\n", ".btn {\n  $b: &;\n  #{$b}--primary:hover {\n    // hover state\n    @apply m:2;\n  }\n}\n"]]);

expectOutputs("a stray Stylus directive without a semicolon is stripped up to its line break", [["a.styl", '$gap = 4px\n@source "./src"\n.a\n  color: red;\n.b\n  color blue\n', "$gap = 4px\n\n.a\n  color: red;\n.b\n  color blue\n"]]);

expectOutputs("a stray directive after a Stylus line without a semicolon is still stripped", [["a.styl", 'brand = #f00\n@shortcut btn "p:4";\n.a\n  color brand', "brand = #f00\n\n.a\n  color brand"]]);

expectOutputs("a Sass callee after a comment stays the callee", [
  ["a.scss", "@mixin theme($k) { width: 1px; }\n.a { @include /* c */ theme('breakpoint.md'); }", "@mixin theme($k) { width: 1px; }\n.a { @include /* c */ theme('breakpoint.md'); }"],
  ["a.scss", "@mixin theme($k) { width: 1px; }\n.a { @include /* a */ /* b */\n  theme('breakpoint.md'); }", "@mixin theme($k) { width: 1px; }\n.a { @include /* a */ /* b */\n  theme('breakpoint.md'); }"],
  ["a.scss", "@function /* c */ theme($k) { @return $k; }", "@function /* c */ theme($k) { @return $k; }"],
]);

expectOutputs("a selector's icon() is left alone where it is no TeaCSS call", [
  ["a.scss", ".a:is(icon('dark')) { color: red }", ".a:is(icon('dark')) { color: red }"],
  ["a.less", ".a:is(icon('dark')) { color: red }", ".a:is(icon('dark')) { color: red }"],
  ["a.css", ".a[data-x=\"icon('dark')\"] { color: red }", ".a[data-x=\"icon('dark')\"] { color: red }"],
  ["a.css", ".my-icon:is(.b) { color: red }", ".my-icon:is(.b) { color: red }"],
]);

expectOutputs("an at-rule prelude's icon() is left alone where it is no TeaCSS call", [
  ["a.scss", "@if icon('dark') == 1 { .a { color: red } }", "@if icon('dark') == 1 { .a { color: red } }"],
  ["a.scss", "@media (x: icon('dark')) { .a { color: red } }", "@media (x: icon('dark')) { .a { color: red } }"],
  ["a.scss", "@mixin icon($name) { color: red; }\n.a { @include icon('dark'); }", "@mixin icon($name) { color: red; }\n.a { @include icon('dark'); }"],
  ["a.less", "@media (x: icon('dark')) { .a { color: red } }", "@media (x: icon('dark')) { .a { color: red } }"],
  ["a.styl", "@media (x: icon('dark')) { .a { color: red } }", "@media (x: icon('dark')) { .a { color: red } }"],
  ["a.css", "@import \"icon('dark').css\"; .a { color: red }", "@import \"icon('dark').css\"; .a { color: red }"],
  ["a.css", "@media (x: my-icon('dark')) { .a { color: red } }", "@media (x: my-icon('dark')) { .a { color: red } }"],
]);

const unresolved = [
  "@if theme('dark') == 1 { .a { color: red } }",
  "@each $k in theme('dark'), theme('light') { .a { color: red } }",
  ".x-#{theme('dark')} { color: red }",
  "@include box(theme('light'));",
  "@function f() { @return theme('light'); }",
  "@media (min-width: theme('nope.x')) { .a { color: red } }",
  "@if theme('colors.' + $k) { .a { color: red } }",
  ".a-#{theme('colors.' + $k)} { color: red }",
  "@include box(theme('colors.' + $k));",
  "@mixin m($k: theme('dark', $x)) { color: $k; }",
];

it("leaves a preprocessor's own theme() as written where its key is no theme key", async () => {
  for (const css of unresolved) expect([css, await transform("a.scss", css)]).toEqual([css, css]);
  for (const css of [".m(@c: theme('dark')) {}", "@c: theme('dark');", ".a { .m(theme('dark')); }", ".a { .m(theme('colors.' + @k)); }"]) expect([css, await transform("a.less", css)]).toEqual([css, css]);
  for (const id of ["a.styl", "App.vue?vue&type=style&lang.stylus"]) expect(await transform(id, ".a\n  width theme('dark')\n")).toEqual(".a\n  width theme('dark')\n");
  await expect(transform("a.scss", ".a { color: theme('dark'); }")).rejects.toThrow('theme("dark") was not found');
  await expect(transform("a.css", "@media (min-width: theme('dark')) { .a { color: red } }")).rejects.toThrow('theme("dark") was not found');
});

it("hands Sass its own theme() through the transform", async () => {
  const header = "@use 'sass:map';\n$t: (dark: 1, light: 2);\n@function theme($k) { @return map.get($t, $k); }\n@mixin box($v) { z-index: $v; }\n";
  const rows = [
    [`@if theme('dark') == 1 { .if { color: red } }`, ".if"],
    [`@each $k in theme('dark'), theme('light') { .each-#{$k} { color: red } }`, ".each-2"],
    [`.x-#{theme('dark')} { color: red }`, ".x-1"],
    [`.inc { @include box(theme('light')); }`, "z-index: 2"],
    [`@function f() { @return theme('light'); }\n.ret { z-index: f(); }`, "z-index: 2"],
    [`@mixin m($k: theme('colors.brand')) { color: $k; }\n.def { @include m; }`, "#abcdef"],
  ] as const;
  for (const [css, expected] of rows) expect(sass.compileString(await transform("a.scss", header + css)).css).toContain(expected);
});

it("hands Less its own theme() through the transform", async () => {
  const { default: less } = await import("less" as string);
  const render = async (css: string): Promise<string> => (await less.render(await transform("a.less", css))).css;
  expect(await render(".m(@c: theme('colors.brand')) { color: @c; }\n.a { .m(); }")).toContain("#abcdef");
  expect(await render("@c: theme('dark');\n.a { color: @c; }")).toContain("theme('dark')");
});

it("rejects a directive in indented Stylus", async () => {
  for (const css of [".a\n  @apply p:4\n", ".a\n  --at-apply: p:4\n", ".a\n  @apply flex;\n", ".a {\n  .b\n    @apply p:4\n}\n", "@media (x)\n  .a\n    @apply p:4\n", ".a { color: red }\n.b\n  @apply p:4\n", ".a\n  /* one\n  two */\n  @apply p:4\n"]) {
    for (const id of ["a.styl", "App.vue?vue&type=style&lang.stylus"]) await expect(transform(id, css)).rejects.toThrow(`TeaCSS directives need braces; indented Stylus is not supported, write it with braces in ${id}`);
  }
});

expectOutputs("Stylus with braces keeps its directives", [
  ["a.styl", ".a {\n  @apply p:4;\n}\n", `.a {\n  ${P}\n}\n`],
  ["a.styl", "/* one\n   @apply p:4 */\n.a {\n  .m();\n  @apply p:4;\n}\n", `/* one\n   @apply p:4 */\n.a {\n  .m();\n  ${P}\n}\n`],
  ["a.styl", ".a\n  color red\n", ".a\n  color red\n"],
  ["a.styl", "$x = 1\n/*\n@apply is documented here\n*/\n.a {\n  @apply p:4;\n}", `$x = 1\n/*\n@apply is documented here\n*/\n.a {\n  ${P}\n}`],
  ["a.styl", "/*\n--at-apply note\n*/", "/*\n--at-apply note\n*/"],
  ["a.styl", ".b\n  color red\n  --at-apply-x: 1", ".b\n  color red\n  --at-apply-x: 1"],
]);

expectOutputs("a directive consumes the space before its semicolon", [
  ["a.css", ".a { @apply p:4@hover ; }", `.a:hover{${P}}`],
  ["a.css", ".a { @apply p:4 /* c */ ; }", `.a { ${P} }`],
  ["a.css", ".a { @apply p:4@hover }", `.a:hover{${P}}`],
  ["a.css", ".a { @apply m:2 ; color: red; }", `.a { ${M} color: red; }`],
]);

it("a !important on --at-apply fails as it does on @apply", async () => {
  await expect(transform("a.css", ".a { @apply p:4 !important; }")).rejects.toThrow("!important");
  await expect(transform("a.css", ".a { --at-apply: p:4 !important; }")).rejects.toThrow("!important");
  expect(await transform("a.css", ".a { --at-apply: p:4!@hover; }")).toBe(`.a:hover{${P.replace(";", " !important;")}}`);
});

it("keeps a Less variable named like an entry directive", async () => {
  const css = '@primary: #00f;\n@warning : #f00;\n@success: #0f0;\n@neutral: #111;\n@source: 1px;\n@custom: 2px;\n@safelist: 3px;\n.a { color: @primary; border-color: @warning; background: @success; outline-color: @neutral; margin: @source; padding: @custom; top: @safelist; }\n@shortcut x "p:4";\n';
  for (const id of ["a.less", "App.vue?vue&type=style&index=0&lang.less"]) {
    const output = await transform(id, css);
    expect(output).not.toContain("@shortcut");
    const { default: less } = await import("less" as string);
    const rendered: { css: string } = await less.render(output);
    expect(rendered.css).toContain("color: #00f;");
    expect(rendered.css).toContain("top: 3px;");
  }
});
