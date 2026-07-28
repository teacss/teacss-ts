import { describe, expect, test } from "bun:test";
import { expandClassGroups, expandGroups } from "./group";

describe("expandGroups", () => {
  test("basic expansion into space-separated atomic tokens", () => {
    expect(expandGroups("{bg:red;c:white;p:4}")).toBe("bg:red c:white p:4");
  });

  test("trailing @cond is distributed to each declaration", () => {
    expect(expandGroups("{bg:red;c:white;p:4}@hover")).toBe("bg:red@hover c:white@hover p:4@hover");
  });

  test("multiple @cond all distribute to each declaration", () => {
    expect(expandGroups("{bg:red;c:white}@hover@md")).toBe("bg:red@hover@md c:white@hover@md");
  });

  test("whitespace inside the group is trimmed", () => {
    expect(expandGroups("{ bg:red ; c:white }@hover")).toBe("bg:red@hover c:white@hover");
  });

  test("text outside groups is preserved; groups expand in place", () => {
    expect(expandGroups("flex {bg:red;c:white}@hover m:4")).toBe("flex bg:red@hover c:white@hover m:4");
  });

  test("`;` inside [] is not a declaration separator", () => {
    expect(expandGroups("{content:[a;b];c:white}")).toBe("content:[a;b] c:white");
  });

  test("quoted delimiters inside [] do not terminate or split a group", () => {
    expect(expandGroups('{content:["]};"];p:4}@hover')).toEqual('content:["]};"]@hover p:4@hover');
  });

  test("`}` and `@` inside () do not terminate the group early", () => {
    expect(expandGroups("{w:calc(100%-1rem);p:4}@md")).toBe("w:calc(100%-1rem)@md p:4@md");
  });

  test("a single-declaration group still works", () => {
    expect(expandGroups("{bg:red}@hover")).toBe("bg:red@hover");
  });

  test("non-group code is returned unchanged", () => {
    expect(expandGroups("bg:red c:white@hover")).toBe("bg:red c:white@hover");
  });

  test("unbalanced { is left verbatim", () => {
    expect(expandGroups("{bg:red")).toBe("{bg:red");
  });

  test("recovers a later group after an unmatched opening", () => {
    expect(expandGroups('const x="{[{x]{p:4;m:2}@hover"')).toEqual('const x="{[{x]p:4@hover m:2@hover"');
  });

  test("does not jump across host lexical boundaries while recovering", () => {
    expect(expandGroups('{broken "x {p:4;m:2}@hover"; const obj={a:1;b:2}')).toEqual('{broken "x p:4@hover m:2@hover"; const obj={a:1;b:2}');
    expect(expandGroups('{broken /* text {inside */ const y="p:4}"; const obj={a:1;b:2}')).toEqual('{broken /* text {inside */ const y="p:4}"; const obj={a:1;b:2}');
    expect(expandGroups("{broken const re=/a{1,2}/; const obj={a:1;b:2}")).toEqual("{broken const re=/a{1,2}/; const obj={a:1;b:2}");
  });

  test("two groups in one string", () => {
    expect(expandGroups("{a:1;b:2}@hover {c:3;d:4}@md")).toBe("a:1@hover b:2@hover c:3@md d:4@md");
    expect(expandGroups("{a:1;b:2}@hover{c:3;d:4}@md")).toEqual("a:1@hover b:2@hover c:3@md d:4@md");
  });

  test("preserves host object braces while expanding a nested class group", () => {
    expect(expandGroups('const variants = { active:["{p:4;m:2}@hover"] };')).toEqual('const variants = { active:["p:4@hover m:2@hover"] };');
  });

  test("preserves nested host object braces while expanding a nested class group", () => {
    expect(expandGroups('const value={a:{b:"{p:4;m:2}@hover"}}')).toEqual('const value={a:{b:"p:4@hover m:2@hover"}}');
    expect(expandGroups('return {a:{b:"{d:flex;d:grid}@focus"}}')).toEqual('return {a:{b:"d:flex@focus d:grid@focus"}}');
    expect(expandGroups('export default {a:{b:"{m:1;m:2}@active"}}')).toEqual('export default {a:{b:"m:1@active m:2@active"}}');
    expect(expandGroups('yield {a:{b:"{p:1;p:2}@visited"}}')).toEqual('yield {a:{b:"p:1@visited p:2@visited"}}');
  });

  test("does not treat host keywords inside class strings as expression boundaries", () => {
    expect(expandGroups("const value='return {p:4;m:2}@hover'")).toEqual("const value='return p:4@hover m:2@hover'");
  });

  test("preserves host declarations and destructuring braces", () => {
    expect(expandGroups("const {a,b}=value")).toEqual("const {a,b}=value");
    expect(expandGroups("let {a,b}=value")).toEqual("let {a,b}=value");
    expect(expandGroups("var {a,b}=value")).toEqual("var {a,b}=value");
  });

  test("preserves host conditional and logical object expressions", () => {
    expect(expandGroups("ok?{a:{b:'{p:4;m:2}@hover'}}:fallback")).toEqual("ok?{a:{b:'p:4@hover m:2@hover'}}:fallback");
    expect(expandGroups("left||{a:'{p:4;m:2}@hover'}")).toEqual("left||{a:'p:4@hover m:2@hover'}");
    expect(expandGroups("left&&{a:'{p:4;m:2}@hover'}")).toEqual("left&&{a:'p:4@hover m:2@hover'}");
    expect(expandGroups("value??{a:'{p:4;m:2}@hover'}")).toEqual("value??{a:'p:4@hover m:2@hover'}");
  });

  test("preserves host statement and type body braces", () => {
    expect(expandGroups("throw {reason:'{p:4;m:2}@hover'}")).toEqual("throw {reason:'p:4@hover m:2@hover'}");
    expect(expandGroups("class Example { a='{p:4;m:2}@hover'; b=1 }")).toEqual("class Example { a='p:4@hover m:2@hover'; b=1 }");
    expect(expandGroups("interface Example { a:string; b:string }")).toEqual("interface Example { a:string; b:string }");
    expect(expandGroups("const x = new class {a=1;b=2}")).toEqual("const x = new class {a=1;b=2}");
    expect(expandGroups("const X=class Foo {a=1;b=2}")).toEqual("const X=class Foo {a=1;b=2}");
    expect(expandGroups("function f(): string {a();b()}")).toEqual("function f(): string {a();b()}");
    expect(expandGroups("function f(): {a:string;b:number} {a();b()}")).toEqual("function f(): {a:string;b:number} {a();b()}");
    expect(expandGroups("function f(x:{a:string;b:number}): string {a();b()}")).toEqual("function f(x:{a:string;b:number}): string {a();b()}");
    expect(expandGroups("function f(): /*type*/ {a:string;b:number} {a();b()}")).toEqual("function f(): /*type*/ {a:string;b:number} {a();b()}");
    expect(expandGroups("function f(): // type\n {a:string;b:number} {a();b()}")).toEqual("function f(): // type\n {a:string;b:number} {a();b()}");
    expect(expandGroups("function f(): keyof {a:string;b:number} {a();b()}")).toEqual("function f(): keyof {a:string;b:number} {a();b()}");
    expect(expandGroups("function f(): T extends U ? {a:string} : never {a();b()}")).toEqual("function f(): T extends U ? {a:string} : never {a();b()}");
    expect(expandGroups("import type {Foo, Bar} from 'x'")).toEqual("import type {Foo, Bar} from 'x'");
    expect(expandGroups("export type {Foo, Bar}")).toEqual("export type {Foo, Bar}");
    expect(expandGroups("type K = keyof {a:string;b:number}")).toEqual("type K = keyof {a:string;b:number}");
    expect(expandGroups("const x=foo as {a:string;b:number}")).toEqual("const x=foo as {a:string;b:number}");
    expect(expandGroups("declare function f(x:unknown): x is {a:string;b:number}")).toEqual("declare function f(x:unknown): x is {a:string;b:number}");
    expect(expandGroups("const ok=x instanceof {a:1;b:2}")).toEqual("const ok=x instanceof {a:1;b:2}");
    expect(expandGroups('@dec class X { value="{p:4;m:2}@h"; }')).toEqual('@dec class X { value="p:4@h m:2@h"; }');
    expect(expandGroups('<div {...props} className="{p:4;m:2}@hover" />')).toEqual('<div {...props} className="p:4@hover m:2@hover" />');
  });

  test("preserves nested host declaration bodies", () => {
    expect(expandGroups("if (ready) { class Example { a='{p:4;m:2}@hover'; b=1 } }")).toEqual("if (ready) { class Example { a='p:4@hover m:2@hover'; b=1 } }");
    expect(expandGroups("declare module 'pkg' { interface Example { a:string; b:string } }")).toEqual("declare module 'pkg' { interface Example { a:string; b:string } }");
    expect(expandGroups('try {} catch { const value="{p:4;m:2}@hover"; }')).toEqual('try {} catch { const value="p:4@hover m:2@hover"; }');
  });

  test("tracks JavaScript expressions inside template interpolations", () => {
    const interpolation = "$" + "{ready?{a:{b:'{p:4;m:2}@hover'}}:null}";
    const expectedInterpolation = "$" + "{ready?{a:{b:'p:4@hover m:2@hover'}}:null}";

    expect(expandGroups(`const tpl=\`${interpolation}\``)).toEqual(`const tpl=\`${expectedInterpolation}\``);
    expect(expandGroups("const css=`.foo { color:red; display:block }`")).toEqual("const css=`.foo { color:red; display:block }`");
  });

  test("distinguishes escaped and active template interpolations", () => {
    const unclosedInterpolation = "$" + "{unclosed";
    const objectInterpolation = "$" + "{{value:1}}";
    const source = `const x=\`\\${unclosedInterpolation}\`; const y=\`{p:4;m:2}@hover\`;`;
    const evenEscapeSource = `const x=\`\\\\${objectInterpolation}\`; const y=\`{mt:1;mb:2}@hover\`;`;

    expect(expandGroups(source)).toEqual(`const x=\`\\${unclosedInterpolation}\`; const y=\`p:4@hover m:2@hover\`;`);
    expect(expandGroups(evenEscapeSource)).toEqual(`const x=\`\\\\${objectInterpolation}\`; const y=\`mt:1@hover mb:2@hover\`;`);
  });

  test("preserves braced Unicode escapes inside host strings", () => {
    expect(expandGroups('const x="\\u{1F600}"; const y="{p:4;m:2}@hover";')).toEqual('const x="\\u{1F600}"; const y="p:4@hover m:2@hover";');
    expect(expandGroups("const x=`\\u{1F600}`; const y=`{mt:1;mb:2}@hover`;")).toEqual("const x=`\\u{1F600}`; const y=`mt:1@hover mb:2@hover`;");
  });

  test("preserves regular expressions and CSS blocks", () => {
    expect(expandGroups("const pattern=/a{1,2}/g")).toEqual("const pattern=/a{1,2}/g");
    expect(expandGroups("if (ready) /a{1,2}/.test(value)")).toEqual("if (ready) /a{1,2}/.test(value)");
    expect(expandGroups('if (foo("(")) /a{1,2}/.test(value)')).toEqual('if (foo("(")) /a{1,2}/.test(value)');
    expect(expandGroups("if (/[(]/.test(value)) /a{1,2}/.test(value)")).toEqual("if (/[(]/.test(value)) /a{1,2}/.test(value)");
    expect(expandGroups("if (ready) {} /a{1,2}/.test(value)")).toEqual("if (ready) {} /a{1,2}/.test(value)");
    expect(expandGroups("if /*comment*/ (ready) /a{1,2}/.test(value)")).toEqual("if /*comment*/ (ready) /a{1,2}/.test(value)");
    expect(expandGroups("if // comment\n (ready) /a{1,2}/.test(value)")).toEqual("if // comment\n (ready) /a{1,2}/.test(value)");
    expect(expandGroups("if (ready) /*comment*/ {} /a{1,2}/.test(value)")).toEqual("if (ready) /*comment*/ {} /a{1,2}/.test(value)");
    expect(expandGroups("label: {} /a{1,2}/.test(value)")).toEqual("label: {} /a{1,2}/.test(value)");
    expect(expandGroups('const y = (a) / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = (a) / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = "x" / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = "x" / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = x++ / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = x++ / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = x-- / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = x-- / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = x! / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = x! / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = foo<T> / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = foo<T> / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function(){} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function(){} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function(): {a:string} {a();b()} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function(): {a:string} {a();b()} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function named(x:{a:string}): {b:number} {a();b()} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function named(x:{a:string}): {b:number} {a();b()} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = class {} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = class {} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups(".foo { color:red; display:block }")).toEqual(".foo { color:red; display:block }");
    expect(expandGroups("body { color:red; display:block }")).toEqual("body { color:red; display:block }");
    expect(expandGroups("html, body { color:red; display:block }")).toEqual("html, body { color:red; display:block }");
  });

  test("preserves CSS strings, comments, selectors, and vendor at-rules", () => {
    expect(expandGroups('const css=".foo { color:red; display:block }"')).toEqual('const css=".foo { color:red; display:block }"');
    expect(expandGroups('.foo { content: "{a;b}"; color:red }')).toEqual('.foo { content: "{a;b}"; color:red }');
    expect(expandGroups('.foo { --x: "{p:4;m:2}@hover"; color:red }')).toEqual('.foo { --x: "{p:4;m:2}@hover"; color:red }');
    expect(expandGroups(".foo { /* unmatched { */ color:red }")).toEqual(".foo { /* unmatched { */ color:red }");
    expect(expandGroups('.foo { // }\n content:"{a;b}"; color:red }')).toEqual('.foo { // }\n content:"{a;b}"; color:red }');
    expect(expandGroups(".foo { background:url(http://example.com/a) } {p:4;m:2}@hover")).toEqual(".foo { background:url(http://example.com/a) } p:4@hover m:2@hover");
    expect(expandGroups(":root { color:red; display:block }")).toEqual(":root { color:red; display:block }");
    expect(expandGroups("::selection { color:red; background:blue }")).toEqual("::selection { color:red; background:blue }");
    expect(expandGroups("svg|a { fill:red; stroke:blue }")).toEqual("svg|a { fill:red; stroke:blue }");
    expect(expandGroups(".你好 { color:red; display:block }")).toEqual(".你好 { color:red; display:block }");
    expect(expandGroups(".\\31 23 { color:red; display:block }")).toEqual(".\\31 23 { color:red; display:block }");
    expect(expandGroups("组件 { color:red; display:block }")).toEqual("组件 { color:red; display:block }");
    expect(expandGroups(".foo-#{$size} { color:red; display:block }")).toEqual(".foo-#{$size} { color:red; display:block }");
    expect(expandGroups(".@{selector} { color:red; display:block }")).toEqual(".@{selector} { color:red; display:block }");
    expect(expandGroups("%placeholder { color:red; display:block }")).toEqual("%placeholder { color:red; display:block }");
    expect(expandGroups("math { color:red; display:block }")).toEqual("math { color:red; display:block }");
    expect(expandGroups("foreignObject { color:red; display:block }")).toEqual("foreignObject { color:red; display:block }");
    expect(expandGroups('const css="#{$selector} {color:red;display:block}"')).toEqual('const css="#{$selector} {color:red;display:block}"');
    expect(expandGroups('const css="@{selector} {color:red;display:block}"')).toEqual('const css="@{selector} {color:red;display:block}"');
    expect(expandGroups("@-webkit-keyframes spin { from { opacity:0 } to { opacity:1 } }")).toEqual("@-webkit-keyframes spin { from { opacity:0 } to { opacity:1 } }");
  });

  test("bounds unterminated CSS snippets to their host literal", () => {
    expect(expandGroups('const css=".foo {"; const x="{p:4;m:2}@hover"')).toEqual('const css=".foo {"; const x="p:4@hover m:2@hover"');
    expect(expandGroups('/* .foo { */ const x="{p:4;m:2}@hover"')).toEqual('/* .foo { */ const x="p:4@hover m:2@hover"');
  });

  test("preserves interpolated template CSS and resumes groups after CSS blocks", () => {
    const selectorInterpolation = "$" + "{selector}";
    const sizeInterpolation = "$" + "{size}";

    expect(expandGroups(`const css=\`${selectorInterpolation} { color:red; display:block }\``)).toEqual(`const css=\`${selectorInterpolation} { color:red; display:block }\``);
    expect(expandGroups(`const css=\`.foo-${sizeInterpolation} { color:red; display:block }\``)).toEqual(`const css=\`.foo-${sizeInterpolation} { color:red; display:block }\``);
    expect(expandGroups('const css=`.foo { content: "{"; color:red } {p:4;m:2}@hover`')).toEqual('const css=`.foo { content: "{"; color:red } p:4@hover m:2@hover`');
    expect(expandGroups("const css=`.foo { /* unmatched { */ color:red } {mt:1;mb:2}@hover`")).toEqual("const css=`.foo { /* unmatched { */ color:red } mt:1@hover mb:2@hover`");
    expect(expandGroups("const css=`.foo { color:red } {pt:1;pb:2}`")).toEqual("const css=`.foo { color:red } pt:1 pb:2`");
  });

  test("keeps expanding valid groups inside source comments", () => {
    expect(expandGroups("/* {p:4;m:2}@hover */")).toEqual("/* p:4@hover m:2@hover */");
    expect(expandGroups("// {p:4;m:2}@hover\nconst value=1")).toEqual("// p:4@hover m:2@hover\nconst value=1");
  });

  test("does not read group conditions across host literal boundaries", () => {
    const interpolation = "$" + "{state}";

    expect(expandGroups('/* {p:4;m:2}@hover*/ const x="{mt:1;mb:2}@hover"')).toEqual('/* p:4@hover m:2@hover*/ const x="mt:1@hover mb:2@hover"');
    expect(expandGroups(`const x=\`{p:4;m:2}@hover${interpolation}\``)).toEqual(`const x=\`p:4@hover m:2@hover${interpolation}\``);
    expect(expandGroups('const x="fn({p:4;m:2}@hover)"')).toEqual('const x="fn(p:4@hover m:2@hover)"');
    expect(expandGroups("{p:4;m:2}@hover/*note*/const x=1")).toEqual("p:4@hover m:2@hover/*note*/const x=1");
  });

  test("keeps a CRLF line continuation inside its host string", () => {
    const source = 'const x="before \\\r\n{"; const y="p:4}";';

    expect(expandGroups(source)).toEqual(source);
  });

  test("does not match a group across host literal boundaries", () => {
    expect(expandGroups('const first="hello {"; const second="p:4}";')).toEqual('const first="hello {"; const second="p:4}";');
    expect(expandGroups("/* { */ const value = }")).toEqual("/* { */ const value = }");
    expect(expandGroups("const value=`hello {`; const next=`p:4}`")).toEqual("const value=`hello {`; const next=`p:4}`");
  });

  test("uses an explicit trailing condition to distinguish groups from CSS blocks", () => {
    expect(expandGroups("p {m:2;pt:4}@hover")).toEqual("p m:2@hover pt:4@hover");
    expect(expandGroups("const x=`p {m:2;pt:4}@hover`")).toEqual("const x=`p m:2@hover pt:4@hover`");
  });

  test("preserves spread and unary object expressions", () => {
    expect(expandGroups("const value={...{a:{b:'{p:4;m:2}@hover'}}}")).toEqual("const value={...{a:{b:'p:4@hover m:2@hover'}}}");
    expect(expandGroups("await {a:'{p:4;m:2}@hover'}")).toEqual("await {a:'p:4@hover m:2@hover'}");
    expect(expandGroups("void {a:'{p:4;m:2}@hover'}")).toEqual("void {a:'p:4@hover m:2@hover'}");
  });

  test("preserves JSX expression containers", () => {
    expect(expandGroups("const x=<div>hello {name}</div>")).toEqual("const x=<div>hello {name}</div>");
    expect(expandGroups("const x=<>text {value}</>")).toEqual("const x=<>text {value}</>");
    expect(expandGroups('const x=<div>{ready && <span className="{p:4;m:2}@hover">{name}</span>}</div>')).toEqual('const x=<div>{ready && <span className="p:4@hover m:2@hover">{name}</span>}</div>');
    expect(expandGroups('const y=<div>{<X/> / fn("{p:4;m:2}@hover") / c}</div>')).toEqual('const y=<div>{<X/> / fn("p:4@hover m:2@hover") / c}</div>');
    expect(expandGroups('const y=<X prop={a > b} /> / fn("{p:4;m:2}@hover") / c')).toEqual('const y=<X prop={a > b} /> / fn("p:4@hover m:2@hover") / c');
    expect(expandGroups('const y=<X prop={() => 1} /> / fn("{p:4;m:2}@hover") / c')).toEqual('const y=<X prop={() => 1} /> / fn("p:4@hover m:2@hover") / c');
    expect(expandGroups('const x=<T>value; const c="{p:4;m:2}@hover"; const fake="</T>";')).toEqual('const x=<T>value; const c="p:4@hover m:2@hover"; const fake="</T>";');
    expect(expandGroups('const x=<T>value; const c="{p:4;m:2}@hover"; /* </T> */')).toEqual('const x=<T>value; const c="p:4@hover m:2@hover"; /* </T> */');
    expect(expandGroups('const x=<T>value; const c="{p:4;m:2}@hover"; const fake=`</T>`;')).toEqual('const x=<T>value; const c="p:4@hover m:2@hover"; const fake=`</T>`;');
  });

  test("starts regular-expression statements after restricted line boundaries", () => {
    expect(expandGroups("type X = Foo\n/a{1,2}/.test(value)")).toEqual("type X = Foo\n/a{1,2}/.test(value)");
    expect(expandGroups('import type {Foo} from "x"\n/a{1,2}/.test(value)')).toEqual('import type {Foo} from "x"\n/a{1,2}/.test(value)');
    expect(expandGroups("export type {Foo}\n/a{1,2}/.test(value)")).toEqual("export type {Foo}\n/a{1,2}/.test(value)");
    expect(expandGroups("debugger\n/a{1,2}/.test(value)")).toEqual("debugger\n/a{1,2}/.test(value)");
    expect(expandGroups("break\n/a{1,2}/.test(value)")).toEqual("break\n/a{1,2}/.test(value)");
    expect(expandGroups("continue\n/a{1,2}/.test(value)")).toEqual("continue\n/a{1,2}/.test(value)");
  });

  test("preserves root JSON while expanding its class string", () => {
    expect(expandGroups('{"class":"{p:4;m:2}@hover"}')).toEqual('{"class":"p:4@hover m:2@hover"}');
  });

  test("keeps deeply nested host object braces on a linear-time path", () => {
    const depth = 24_000;
    const source = `const value=${"({a:".repeat(depth)}0${"})".repeat(depth)}`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(source);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("does not impose fixed look-back limits on host and CSS syntax", () => {
    const control = `if (${"a+".repeat(5_000)}a) /x{1,2}/.test(value)`;
    const selector = `.${"a".repeat(700)} { color:red; display:block }`;
    const signature = `function f(${"a:number,".repeat(700)}last:number): string {a();b()}`;

    expect(expandGroups(control)).toEqual(control);
    expect(expandGroups(selector)).toEqual(selector);
    expect(expandGroups(signature)).toEqual(signature);
  });

  test("indexes JSX closing tags once for type-assertion-heavy source", () => {
    const source = `${"const x=<T>value;".repeat(64_000)}const classes="{p:1;m:2}"`;
    const expected = `${"const x=<T>value;".repeat(64_000)}const classes="p:1 m:2"`;
    const startedAt = performance.now();

    expect(expandGroups(source)).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps many groups in one host literal on a linear-time path", () => {
    const groups = 16_000;
    const source = `const classes="${"{p:4;m:2}@hover ".repeat(groups)}"`;
    const expected = `const classes="${"p:4@hover m:2@hover ".repeat(groups)}"`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps many unmatched group openings in one host literal on a linear-time path", () => {
    const source = `const classes="${"{".repeat(16_000)}"`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(source);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps protected closing braces after unmatched groups on a linear-time path", () => {
    const source = `const classes="${"{[".repeat(16_000)}}"`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(source);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps an arbitrary condition whole before a host quote", () => {
    expect(expandGroups('class="{p:4;m:2}@[.parent_&]"')).toEqual('class="p:4@[.parent_&] m:2@[.parent_&]"');
  });

  test("preserves host template interpolation braces", () => {
    const interpolation = "$" + "{composedBoxShadowCss}";
    const source = `const css = \`${interpolation}--T-shadow-color:color-mix(in oklab, red, transparent);\`;`;

    expect(expandGroups(source)).toEqual(source);
  });
});

describe("expandClassGroups", () => {
  test("preserves attached bracket and function literals", () => {
    expect(expandClassGroups('content:["{a;b}"] custom:fn({c;d})')).toEqual('content:["{a;b}"] custom:fn({c;d})');
    expect(expandClassGroups("custom:fn(/*)*/{a;b}) p:4")).toEqual("custom:fn(/*)*/{a;b}) p:4");
    expect(expandClassGroups("x:[/*]*/{a;b}] p:4")).toEqual("x:[/*]*/{a;b}] p:4");
  });

  test("still expands top-level groups and protects literals inside them", () => {
    expect(expandClassGroups('{content:["{a;b}"];p:4}@hover')).toEqual('content:["{a;b}"]@hover p:4@hover');
  });

  test("uses only own array slots while expanding", () => {
    const inherited = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result = "";
    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        get: () => "polluted",
        set: () => {},
      });
      result = expandClassGroups("{p:4;m:2}");
    } finally {
      if (inherited) Object.defineProperty(Array.prototype, "0", inherited);
      else Reflect.deleteProperty(Array.prototype, "0");
    }

    expect(result).toEqual("p:4 m:2");
  });
});
