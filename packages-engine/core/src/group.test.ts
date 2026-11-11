import { describe, expect, test } from "bun:test";
import { expandClassGroups, expandGroups, expandGroupsWithJsxPolicy } from "./group";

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
    expect(expandGroups("function f(): {a:string;b:{c:number}} {a();b()}")).toEqual("function f(): {a:string;b:{c:number}} {a();b()}");
    expect(expandGroups("function f(): {a:{c:number};b:{d:string}} {a();b()}")).toEqual("function f(): {a:{c:number};b:{d:string}} {a();b()}");
    expect(expandGroups("function f(): {a:string;b:{c:number}} { for (;;) { a() } }")).toEqual("function f(): {a:string;b:{c:number}} { for (;;) { a() } }");
    expect(expandGroups("function f(): T extends U ? {a:string} : never {a();b()}")).toEqual("function f(): T extends U ? {a:string} : never {a();b()}");
    expect(expandGroups("import type {Foo, Bar} from 'x'")).toEqual("import type {Foo, Bar} from 'x'");
    expect(expandGroups("export type {Foo, Bar}")).toEqual("export type {Foo, Bar}");
    expect(expandGroups("type K = keyof {a:string;b:number}")).toEqual("type K = keyof {a:string;b:number}");
    expect(expandGroups("const x=foo as {a:string;b:number}")).toEqual("const x=foo as {a:string;b:number}");
    expect(expandGroups("declare function f(x:unknown): x is {a:string;b:number}")).toEqual("declare function f(x:unknown): x is {a:string;b:number}");
    expect(expandGroups("const ok=x instanceof {a:1;b:2}")).toEqual("const ok=x instanceof {a:1;b:2}");
    expect(expandGroups('@dec class X { value="{p:4;m:2}@h"; }')).toEqual('@dec class X { value="p:4@h m:2@h"; }');
    expect(expandGroups('<div {...props} className="{p:4;m:2}@hover" />')).toEqual('<div {...props} className="p:4@hover m:2@hover" />');
    expect(expandGroups('function f(): {a:string;b:{c:number}} { return "{p:4;m:2}@hover" }')).toEqual('function f(): {a:string;b:{c:number}} { return "p:4@hover m:2@hover" }');
  });

  test("preserves bare JavaScript blocks at program and statement boundaries", () => {
    expect(expandGroups("{new:value;p:4}")).toEqual("new:value p:4");
    expect(expandGroups("{break:value;p:4}")).toEqual("break:value p:4");
    expect(expandGroups("{break@hover;p:4}")).toEqual("break@hover p:4");
    expect(expandGroups("{break!;p:4}")).toEqual("break! p:4");
    expect(expandGroups("{break-after:page;p:4}")).toEqual("break-after:page p:4");
    expect(expandGroups("{in;p:4}")).toEqual("in p:4");
    expect(expandGroups("{instanceof;p:4}")).toEqual("instanceof p:4");
    expect(expandGroups("{content:?;p:4}")).toEqual("content:? p:4");
    expect(expandGroups("{content:>;p:4}")).toEqual("content:> p:4");
    expect(expandGroups("{ execute(); }")).toEqual("{ execute(); }");
    expect(expandGroups("{ const value = 1; execute(value); }")).toEqual("{ const value = 1; execute(value); }");
    expect(expandGroups("{ new Example(); }")).toEqual("{ new Example(); }");
    expect(expandGroups("{ delete object.value; }")).toEqual("{ delete object.value; }");
    expect(expandGroups("{ void execute(); }")).toEqual("{ void execute(); }");
    expect(expandGroups("{ typeof value; }")).toEqual("{ typeof value; }");
    expect(expandGroups("{ await task; }")).toEqual("{ await task; }");
    expect(expandGroups("{ (execute)(); }")).toEqual("{ (execute)(); }");
    expect(expandGroups("{ value++; }")).toEqual("{ value++; }");
    expect(expandGroups("{ object.foo; object.bar; }")).toEqual("{ object.foo; object.bar; }");
    expect(expandGroups("{ object?.foo; await object.bar; }")).toEqual("{ object?.foo; await object.bar; }");
    expect(expandGroups("{ foo[bar](); baz[qux]?.(); }")).toEqual("{ foo[bar](); baz[qux]?.(); }");
    expect(expandGroups("{ foo[bar] = baz; qux[z] = y; }")).toEqual("{ foo[bar] = baz; qux[z] = y; }");
    expect(expandGroups("{ foo[bar]++; baz[qux]--; }")).toEqual("{ foo[bar]++; baz[qux]--; }");
    expect(expandGroups("{ foo[bar].baz(); qux[z].y(); }")).toEqual("{ foo[bar].baz(); qux[z].y(); }");
    expect(expandGroups("{ foo[a[b]](); bar[c[d]].value(); }")).toEqual("{ foo[a[b]](); bar[c[d]].value(); }");
    expect(expandGroups("{ foo[a[b]]; bar[c[d]]; }")).toEqual("{ foo[a[b]]; bar[c[d]]; }");
    expect(expandGroups("{ foo!.bar(); baz!(); }")).toEqual("{ foo!.bar(); baz!(); }");
    expect(expandGroups("{ [1].map(fn); [2]?.map(fn); }")).toEqual("{ [1].map(fn); [2]?.map(fn); }");
    expect(expandGroups("{ [foo].length; [bar](); }")).toEqual("{ [foo].length; [bar](); }");
    expect(expandGroups("{[foo].bar=bar;}")).toEqual("{[foo].bar=bar;}");
    expect(expandGroups("{[foo][a]+=bar;}")).toEqual("{[foo][a]+=bar;}");
    expect(expandGroups("{[foo][a]++;}")).toEqual("{[foo][a]++;}");
    expect(expandGroups("{[foo,bar].bar[a[b]]--;}")).toEqual("{[foo,bar].bar[a[b]]--;}");
    expect(expandGroups("{ 1..toString(); 2n.toString(); }")).toEqual("{ 1..toString(); 2n.toString(); }");
    expect(expandGroups("{ -1..toString(); +2n.toString(); }")).toEqual("{ -1..toString(); +2n.toString(); }");
    expect(expandGroups("{ -foo.valueOf(); +bar(); }")).toEqual("{ -foo.valueOf(); +bar(); }");
    expect(expandGroups("{ -foo[bar]; +baz[qux]; }")).toEqual("{ -foo[bar]; +baz[qux]; }");
    expect(expandGroups("{(foo)[a]=b;}")).toEqual("{(foo)[a]=b;}");
    expect(expandGroups("{(foo)[a]+=b;}")).toEqual("{(foo)[a]+=b;}");
    expect(expandGroups("{(foo)[a]++;}")).toEqual("{(foo)[a]++;}");
    expect(expandGroups("{({foo})[a]=b;}")).toEqual("{({foo})[a]=b;}");
    expect(expandGroups("{(foo)[a].bar++;}")).toEqual("{(foo)[a].bar++;}");
    expect(expandGroups("{ left + right; before < after; }")).toEqual("{ left + right; before < after; }");
    expect(expandGroups("{ foo ? bar : baz; alpha ?? beta; }")).toEqual("{ foo ? bar : baz; alpha ?? beta; }");
    expect(expandGroups("{ ({a:1}); ({b:2}); }")).toEqual("{ ({a:1}); ({b:2}); }");
    expect(expandGroups("{ object[key]; other[key]; }")).toEqual("{ object[key]; other[key]; }");
    expect(expandGroups("{ foo as Bar; baz satisfies Qux; }")).toEqual("{ foo as Bar; baz satisfies Qux; }");
    expect(expandGroups("{foo as(T);}")).toEqual("{foo as(T);}");
    expect(expandGroups("{foo as[T];}")).toEqual("{foo as[T];}");
    expect(expandGroups("{foo satisfies(T|U);}")).toEqual("{foo satisfies(T|U);}");
    expect(expandGroups("{key in(obj);}")).toEqual("{key in(obj);}");
    expect(expandGroups("{foo instanceof(Bar);}")).toEqual("{foo instanceof(Bar);}");
    expect(expandGroups("{key in!obj;}")).toEqual("{key in!obj;}");
    expect(expandGroups("{key in~obj;}")).toEqual("{key in~obj;}");
    expect(expandGroups("{key in+obj;}")).toEqual("{key in+obj;}");
    expect(expandGroups("{key in-obj;}")).toEqual("{key in-obj;}");
    expect(expandGroups("{foo instanceof!Bar;}")).toEqual("{foo instanceof!Bar;}");
    expect(expandGroups("{foo instanceof~Bar;}")).toEqual("{foo instanceof~Bar;}");
    expect(expandGroups("{foo as-1;}")).toEqual("{foo as-1;}");
    expect(expandGroups("{(foo)as T;}")).toEqual("{(foo)as T;}");
    expect(expandGroups("{foo!as T;}")).toEqual("{foo!as T;}");
    expect(expandGroups("{foo[0]as T;}")).toEqual("{foo[0]as T;}");
    expect(expandGroups("{(foo)satisfies T;}")).toEqual("{(foo)satisfies T;}");
    expect(expandGroups("{(key)in obj;}")).toEqual("{(key)in obj;}");
    expect(expandGroups("{ foo, bar; baz, qux; }")).toEqual("{ foo, bar; baz, qux; }");
    expect(expandGroups("{ ++foo; --bar; }")).toEqual("{ ++foo; --bar; }");
    expect(expandGroups("{ !foo; ~bar; }")).toEqual("{ !foo; ~bar; }");
    expect(expandGroups("{ [a,b] = value; [c,d] = other; }")).toEqual("{ [a,b] = value; [c,d] = other; }");
    expect(expandGroups("{--foo:bar;p:4}")).toEqual("--foo:bar p:4");
    expect(expandGroups("{--foo@hover;p:4}")).toEqual("--foo@hover p:4");
    expect(expandGroups("{--foo!;p:4}")).toEqual("--foo! p:4");
    expect(expandGroups("{!foo:p;~foo:p;p:4}")).toEqual("!foo:p ~foo:p p:4");
    expect(expandGroups("{++foo:p;p:4}")).toEqual("++foo:p p:4");
    expect(expandGroups("{content:[foo as bar];p:4}")).toEqual("content:[foo as bar] p:4");
    expect(expandGroups("{content:[foo satisfies bar];p:4}")).toEqual("content:[foo satisfies bar] p:4");
    expect(expandGroups("{font-family:Arial,sans-serif;p:4}")).toEqual("font-family:Arial,sans-serif p:4");
    expect(expandGroups("{icon:lucide-home?mask;p:4}")).toEqual("icon:lucide-home?mask p:4");
    expect(expandGroups("{p:4@>li;m:2}")).toEqual("p:4@>li m:2");
    expect(expandGroups("{stack-row@>li;p:4}")).toEqual("stack-row@>li p:4");
    expect(expandGroups("{icon:foo?mask@>svg;p:4}")).toEqual("icon:foo?mask@>svg p:4");
    expect(expandGroups("{foo[bar]!;p:4}")).toEqual("foo[bar]! p:4");
    expect(expandGroups("{foo.bar!;p:4}")).toEqual("foo.bar! p:4");
    expect(expandGroups("{[a,b]=value:foo;p:4}")).toEqual("[a,b]=value:foo p:4");
    expect(expandGroups("{[a,b]=value!;p:4}")).toEqual("[a,b]=value! p:4");
    expect(expandGroups("{[a,b]=value!;}")).toEqual("{[a,b]=value!;}");
    expect(expandGroups("{[a,b]=({x:1});}")).toEqual("{[a,b]=({x:1});}");
    expect(expandGroups("{[a,b]=(ok?x:y);}")).toEqual("{[a,b]=(ok?x:y);}");
    expect(expandGroups("{!foo!;}")).toEqual("{!foo!;}");
    expect(expandGroups("{~foo!;}")).toEqual("{~foo!;}");
    expect(expandGroups("{++foo!;}")).toEqual("{++foo!;}");
    expect(expandGroups("{--foo!;}")).toEqual("{--foo!;}");
    expect(expandGroups('const classes="{--foo!}"')).toEqual('const classes="--foo!"');
    expect(expandGroups("{} /a{1,2}/.test(value)")).toEqual("{} /a{1,2}/.test(value)");
    expect(expandGroups("prepare(); { execute(); }")).toEqual("prepare(); { execute(); }");
    expect(expandGroups("prepare(); {} /a{1,2}/.test(value)")).toEqual("prepare(); {} /a{1,2}/.test(value)");
    expect(expandGroups("prepare();\n{ execute(); }\n/a{1,2}/.test(value)")).toEqual("prepare();\n{ execute(); }\n/a{1,2}/.test(value)");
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

  test("preserves braced Unicode escapes in host syntax and strings", () => {
    expect(expandGroups('const \\u{61}=1; const y="{p:4;m:2}@hover";')).toEqual('const \\u{61}=1; const y="p:4@hover m:2@hover";');
    expect(expandGroups('const x="\\u{1F600}"; const y="{p:4;m:2}@hover";')).toEqual('const x="\\u{1F600}"; const y="p:4@hover m:2@hover";');
    expect(expandGroups("const x=`\\u{1F600}`; const y=`{mt:1;mb:2}@hover`;")).toEqual("const x=`\\u{1F600}`; const y=`mt:1@hover mb:2@hover`;");
  });

  test("preserves regular expressions and CSS blocks", () => {
    expect(expandGroups("const pattern=/a{1,2}/g")).toEqual("const pattern=/a{1,2}/g");
    expect(expandGroups('const x=\\u{61} / fn("{p:4;m:2}@hover") / c;')).toEqual('const x=\\u{61} / fn("p:4@hover m:2@hover") / c;');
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
    expect(expandGroups('const y = object.if(ready) / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = object.if(ready) / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = this.#if(ready) / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = this.#if(ready) / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function(){} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function(){} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function(): {a:string} {a();b()} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function(): {a:string} {a();b()} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = function named(x:{a:string}): {b:number} {a();b()} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = function named(x:{a:string}): {b:number} {a();b()} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = class {} / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = class {} / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups('const y = 1. / fn("{p:4;m:2}@hover") / c;')).toEqual('const y = 1. / fn("p:4@hover m:2@hover") / c;');
    expect(expandGroups(".foo { color:red; display:block }")).toEqual(".foo { color:red; display:block }");
    expect(expandGroups("body { color:red; display:block }")).toEqual("body { color:red; display:block }");
    expect(expandGroups("html, body { color:red; display:block }")).toEqual("html, body { color:red; display:block }");
  });

  test("preserves CSS strings, comments, selectors, and vendor at-rules", () => {
    expect(expandGroups('const css=".foo { color:red; display:block }"')).toEqual('const css=".foo { color:red; display:block }"');
    expect(expandGroups('const css="0% { opacity:0; transform:none }"')).toEqual('const css="0% { opacity:0; transform:none }"');
    expect(expandGroups('const css="from { opacity:0; transform:none }"')).toEqual('const css="from { opacity:0; transform:none }"');
    expect(expandGroups('const css="to { opacity:1; transform:none }"')).toEqual('const css="to { opacity:1; transform:none }"');
    expect(expandGroups('const css="0%, 50.5%, to { opacity:1; transform:none }"')).toEqual('const css="0%, 50.5%, to { opacity:1; transform:none }"');
    expect(expandGroups('const css="+50%, 5e1%, entry 20%, exit 80% { opacity:1; transform:none }"')).toEqual('const css="+50%, 5e1%, entry 20%, exit 80% { opacity:1; transform:none }"');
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
    expect(expandGroups("slot { color:red; display:block }")).toEqual("slot { color:red; display:block }");
    expect(expandGroups("search { color:red; display:block }")).toEqual("search { color:red; display:block }");
    expect(expandGroups("br { color:red; display:block }")).toEqual("br { color:red; display:block }");
    expect(expandGroups("object { color:red; display:block }")).toEqual("object { color:red; display:block }");
    expect(expandGroups("ruby { color:red; display:block }")).toEqual("ruby { color:red; display:block }");
    expect(expandGroups("datalist { color:red; display:block }")).toEqual("datalist { color:red; display:block }");
    expect(expandGroups("kbd { color:red; display:block }")).toEqual("kbd { color:red; display:block }");
    expect(expandGroups("feBlend { color:red; display:block }")).toEqual("feBlend { color:red; display:block }");
    expect(expandGroups("animate { color:red; display:block }")).toEqual("animate { color:red; display:block }");
    expect(expandGroups("semantics { color:red; display:block }")).toEqual("semantics { color:red; display:block }");
    expect(expandGroups("menclose { color:red; display:block }")).toEqual("menclose { color:red; display:block }");
    expect(expandGroups("maligngroup { color:red; display:block }")).toEqual("maligngroup { color:red; display:block }");
    expect(expandGroups("malignmark { color:red; display:block }")).toEqual("malignmark { color:red; display:block }");
    expect(expandGroups("mlongdiv { color:red; display:block }")).toEqual("mlongdiv { color:red; display:block }");
    expect(expandGroups("mstack { color:red; display:block }")).toEqual("mstack { color:red; display:block }");
    expect(expandGroups("mscarries { color:red; display:block }")).toEqual("mscarries { color:red; display:block }");
    expect(expandGroups("mscarry { color:red; display:block }")).toEqual("mscarry { color:red; display:block }");
    expect(expandGroups("msgroup { color:red; display:block }")).toEqual("msgroup { color:red; display:block }");
    expect(expandGroups("msline { color:red; display:block }")).toEqual("msline { color:red; display:block }");
    expect(expandGroups("msrow { color:red; display:block }")).toEqual("msrow { color:red; display:block }");
    expect(expandGroups("button.primary { position:relative; font-weight:700 }")).toEqual("button.primary { position:relative; font-weight:700 }");
    expect(expandGroups("div#main { position:relative; font-weight:700 }")).toEqual("div#main { position:relative; font-weight:700 }");
    expect(expandGroups("input[type=text] { position:relative; font-weight:700 }")).toEqual("input[type=text] { position:relative; font-weight:700 }");
    expect(expandGroups("&.primary { position:relative; font-weight:700 }")).toEqual("&.primary { position:relative; font-weight:700 }");
    expect(expandGroups("&:hover { position:relative; font-weight:700 }")).toEqual("&:hover { position:relative; font-weight:700 }");
    expect(expandGroups('<div className="button.primary {p:4;m:2}" />')).toEqual('<div className="button.primary p:4 m:2" />');
    expect(expandGroups('const css="#{$selector} {color:red;display:block}"')).toEqual('const css="#{$selector} {color:red;display:block}"');
    expect(expandGroups('const css="@{selector} {color:red;display:block}"')).toEqual('const css="@{selector} {color:red;display:block}"');
    expect(expandGroups("@-webkit-keyframes spin { from { opacity:0 } to { opacity:1 } }")).toEqual("@-webkit-keyframes spin { from { opacity:0 } to { opacity:1 } }");
  });

  test("expands class groups in conditional JSX attributes and class helpers", () => {
    expect(expandGroups('<div className={ok ? "button.primary {p:4;m:2}" : ""} />')).toEqual('<div className={ok ? "button.primary p:4 m:2" : ""} />');
    expect(expandGroups('const value = cn("button.primary {p:4;m:2}")')).toEqual('const value = cn("button.primary p:4 m:2")');
    expect(expandGroups('const value = cn(ok ? "button.primary {p:4;m:2}" : "")')).toEqual('const value = cn(ok ? "button.primary p:4 m:2" : "")');
    expect(expandGroups('const value = cn(ok, "button.primary {p:4;m:2}")')).toEqual('const value = cn(ok, "button.primary p:4 m:2")');
    expect(expandGroups('const value = cn("x", "button.primary {p:4;m:2}")')).toEqual('const value = cn("x", "button.primary p:4 m:2")');
    expect(expandGroups("const value = cn(`button.primary {p:4;m:2}`)")).toEqual("const value = cn(`button.primary p:4 m:2`)");
    expect(expandGroups('<X className={ok ? "p:4" : css("button.primary {color:red;display:block}")} />')).toEqual('<X className={ok ? "p:4" : css("button.primary {color:red;display:block}")} />');
    expect(expandGroups('<X className={"x".replace("button.primary {color:red;display:block}", "")} />')).toEqual('<X className={"x".replace("button.primary {color:red;display:block}", "")} />');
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

  test("preserves JSX around regexes, TypeScript generics, and generic component tags", () => {
    expect(expandGroups("<X pattern={/{/.test(x)}>hello {name}</X>")).toEqual("<X pattern={/{/.test(x)}>hello {name}</X>");
    expect(expandGroups("<X>{/<X>/.test(value)} tail {name}</X>")).toEqual("<X>{/<X>/.test(value)} tail {name}</X>");
    expect(expandGroups("<X>{foo<X>(value)} tail {name}</X>")).toEqual("<X>{foo<X>(value)} tail {name}</X>");
    expect(expandGroups("<Select<string>>hello {name}</Select>")).toEqual("<Select<string>>hello {name}</Select>");
    expect(expandGroups("<X child={<><Y pattern={/{/} /></>}>tail {name}</X>")).toEqual("<X child={<><Y pattern={/{/} /></>}>tail {name}</X>");
    expect(expandGroups("<X>https://example.com/{path} {name}</X>")).toEqual("<X>https://example.com/{path} {name}</X>");
    expect(expandGroups("<X>// raw {name}</X>")).toEqual("<X>// raw {name}</X>");
    expect(expandGroups('<X>" raw {name}</X>')).toEqual('<X>" raw {name}</X>');
    expect(expandGroups("<X>` raw {name}</X>")).toEqual("<X>` raw {name}</X>");
    expect(expandGroupsWithJsxPolicy('const view=<X>"hello {name}</X>; const later="{mt:1;mb:2}";', "raw")).toEqual('const view=<X>"hello {name}</X>; const later="mt:1 mb:2";');
    expect(expandGroupsWithJsxPolicy("const view=<X>'hello {name}</X>; const later='{mt:1;mb:2}';", "raw")).toEqual("const view=<X>'hello {name}</X>; const later='mt:1 mb:2';");
    expect(expandGroupsWithJsxPolicy("const view=<X>`hello {name}</X>; const later=`{mt:1;mb:2}`;", "raw")).toEqual("const view=<X>`hello {name}</X>; const later=`mt:1 mb:2`;");
    expect(expandGroupsWithJsxPolicy('const view=<X>/*hello {name}</X>; const later="*/";', "raw")).toEqual('const view=<X>/*hello {name}</X>; const later="*/";');
    expect(expandGroupsWithJsxPolicy('const view=<X>//hello {name}</X>;\nconst later="{mt:1;mb:2}";', "raw")).toEqual('const view=<X>//hello {name}</X>;\nconst later="mt:1 mb:2";');
    expect(expandGroupsWithJsxPolicy('const 组件=()=>null; const view=<组件>"hello {name}"</组件>; const later="{mt:1;mb:2}";', "raw")).toEqual('const 组件=()=>null; const view=<组件>"hello {name}"</组件>; const later="mt:1 mb:2";');
    expect(expandGroupsWithJsxPolicy('const view=<X.组件>"hello {name}"</X.组件>; const later="{mt:1;mb:2}";', "raw")).toEqual('const view=<X.组件>"hello {name}"</X.组件>; const later="mt:1 mb:2";');
    expect(expandGroupsWithJsxPolicy('const view=<élément>"hello {name}"</élément>; const later="{mt:1;mb:2}";', "tsx")).toEqual('const view=<élément>"hello {name}"</élément>; const later="mt:1 mb:2";');
    expect(expandGroupsWithJsxPolicy('const view=<my-组件>"hello {name}"</my-组件>; const later="{mt:1;mb:2}";', "tsx")).toEqual('const view=<my-组件>"hello {name}"</my-组件>; const later="mt:1 mb:2";');
    expect(expandGroups('const view=<T extends object>(x)=>x {name}</T>; const classes="{p:4;m:2}@hover";')).toEqual('const view=<T extends object>(x)=>x {name}</T>; const classes="p:4@hover m:2@hover";');
    expect(expandGroupsWithJsxPolicy('const view=<T extends object>(x)=>x {name}</T>; const classes="{p:4;m:2}@hover";', "raw")).toEqual('const view=<T extends object>(x)=>x {name}</T>; const classes="p:4@hover m:2@hover";');
    expect(expandGroups('const x=<T>value; const classes="{p:4;m:2}"; // </T>\nconst y=1;')).toEqual('const x=<T>value; const classes="p:4 m:2"; // </T>\nconst y=1;');
    expect(expandGroups('<X>{"a;b"} {ready ? "p:4" : "m:2"} {/[;:]/.test(value)}</X>')).toEqual('<X>{"a;b"} {ready ? "p:4" : "m:2"} {/[;:]/.test(value)}</X>');
    expect(expandGroups("<X>{<svg:path />} {ready && <svg:path />}</X>")).toEqual("<X>{<svg:path />} {ready && <svg:path />}</X>");
    expect(expandGroups("<X>{name}@hover {stack-row}@hover</X>")).toEqual("<X>{name}@hover {stack-row}@hover</X>");
    expect(expandGroups("<X prop={() => { if (ok) {} /<X>/.test(value); }}>tail {name}</X>")).toEqual("<X prop={() => { if (ok) {} /<X>/.test(value); }}>tail {name}</X>");
    expect(expandGroups('const x=<T>value; const classes="{p:4;m:2}"; const fake=value as "</T>";')).toEqual('const x=<T>value; const classes="p:4 m:2"; const fake=value as "</T>";');
    expect(expandGroups('<Select<string> className="{p:4;m:2}">tail {name}</Select>')).toEqual('<Select<string> className="p:4 m:2">tail {name}</Select>');
    expect(expandGroups('<Select<(x:T)=>U, V> className="{p:4;m:2}">tail {name}</Select>')).toEqual('<Select<(x:T)=>U, V> className="p:4 m:2">tail {name}</Select>');
    expect(expandGroups('<Select<Foo // >\n> className="{p:4;m:2}">tail {name}</Select>')).toEqual('<Select<Foo // >\n> className="p:4 m:2">tail {name}</Select>');
    expect(expandGroups('<Select<string> value={/{/} className="{p:4;m:2}" />')).toEqual('<Select<string> value={/{/} className="p:4 m:2" />');
    expect(expandGroups('const invalid=<X<; const view=<Select<string> className="{p:4;m:2}">tail {name}</Select>;')).toEqual('const invalid=<X<; const view=<Select<string> className="p:4 m:2">tail {name}</Select>;');
    expect(expandGroups('const angles=<<<>>; const view=<Select<Foo<Bar<Baz>>> className="{p:4;m:2}" />;')).toEqual('const angles=<<<>>; const view=<Select<Foo<Bar<Baz>>> className="p:4 m:2" />;');
    expect(expandGroups('const x=<T>value; const classes="{p:4;m:2}"; const fake="</T>"; const object={a:1;b:2};')).toEqual('const x=<T>value; const classes="p:4 m:2"; const fake="</T>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const x=<T>value; const classes="{stack-row}@hover"; const fake="</T>"; const object={a:1;b:2};', "none")).toEqual('const x=<T>value; const classes="stack-row@hover"; const fake="</T>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<T extends object>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1;b:2};', "tsx")).toEqual('const f=<T extends object>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<T = unknown>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1;b:2};', "tsx")).toEqual('const f=<T = unknown>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<const T extends object>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</const>"; const object={a:1;b:2};', "tsx")).toEqual(
      'const f=<const T extends object>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</const>"; const object={a:1;b:2};',
    );
    expect(expandGroupsWithJsxPolicy('const f=<const T,>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</const>"; const object={a:1;b:2};', "tsx")).toEqual('const f=<const T,>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</const>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<T /*comment*/, 𐐀>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1,b:2};', "tsx")).toEqual('const f=<T /*comment*/, 𐐀>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1,b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<const 𐐀,>(value:unknown)=>value; const classes="{p:4;m:2}@hover"; const fake="</const>"; const object={a:1,b:2};', "tsx")).toEqual('const f=<const 𐐀,>(value:unknown)=>value; const classes="p:4@hover m:2@hover"; const fake="</const>"; const object={a:1,b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<const \\u0054,>(value:unknown)=>value; const classes="{p:4;m:2}@hover"; const fake="</const>"; const object={a:1,b:2};', "tsx")).toEqual('const f=<const \\u0054,>(value:unknown)=>value; const classes="p:4@hover m:2@hover"; const fake="</const>"; const object={a:1,b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<const \\u{0000054} extends object>(value:unknown)=>value; const classes="{p:4;m:2}@hover"; const fake="</const>"; const object={a:1,b:2};', "tsx")).toEqual(
      'const f=<const \\u{0000054} extends object>(value:unknown)=>value; const classes="p:4@hover m:2@hover"; const fake="</const>"; const object={a:1,b:2};',
    );
    expect(expandGroupsWithJsxPolicy('const f=<T extends unknown, U>(value:T,other:U)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1;b:2};', "tsx")).toEqual(
      'const f=<T extends unknown, U>(value:T,other:U)=>value; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1;b:2};',
    );
    expect(expandGroupsWithJsxPolicy('const f=<T extends () => void>(value:T)=>value; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1;b:2};', "tsx")).toEqual('const f=<T extends () => void>(value:T)=>value; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1;b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<T extends () => void>(value:T): ReturnType<T> => value(); const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1;b:2};', "tsx")).toEqual(
      'const f=<T extends () => void>(value:T): ReturnType<T> => value(); const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1;b:2};',
    );
    expect(expandGroupsWithJsxPolicy('const f=<T extends object>(x=<X>)</X>)=>x; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1,b:2};', "tsx")).toEqual('const f=<T extends object>(x=<X>)</X>)=>x; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1,b:2};');
    expect(expandGroupsWithJsxPolicy('const f=<T extends object>(x=<X>hello ) world</X>)=>x; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1,b:2};', "tsx")).toEqual(
      'const f=<T extends object>(x=<X>hello ) world</X>)=>x; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1,b:2};',
    );
    expect(expandGroupsWithJsxPolicy('const f=<T extends object>(x=<X>(</X>)=>x; const classes="{p:4;m:2}@hover"; const fake="</T>"; const object={a:1,b:2};', "tsx")).toEqual('const f=<T extends object>(x=<X>(</X>)=>x; const classes="p:4@hover m:2@hover"; const fake="</T>"; const object={a:1,b:2};');
    expect(expandGroupsWithJsxPolicy('const view=<X foo="bar">(value) => value {name}</X>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<X foo="bar">(value) => value {name}</X>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<X value={foo}>(value) => value {name}</X>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<X value={foo}>(value) => value {name}</X>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<X extends={object}>(value) => value {name}</X>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<X extends={object}>(value) => value {name}</X>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<X foo-bar="x">(value) => value {name}</X>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<X foo-bar="x">(value) => value {name}</X>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<const T>(x)=>x {name}</const>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<const T>(x)=>x {name}</const>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<return extends object>(x)=>x {name}</return>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<return extends object>(x)=>x {name}</return>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<const extends={bar}>(x)=>x {name}</const>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<const extends={bar}>(x)=>x {name}</const>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<return extends object>(x) "raw {name}"</return>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<return extends object>(x) "raw {name}"</return>; const classes="p:4 m:2";');
    expect(expandGroupsWithJsxPolicy('const view=<class extends object>(x) "raw {name}"</class>; const classes="{p:4;m:2}";', "tsx")).toEqual('const view=<class extends object>(x) "raw {name}"</class>; const classes="p:4 m:2";');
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

  test("keeps deeply nested bare statement blocks on a linear-time path", () => {
    const depth = 24_000;
    const source = `if (ready) {${"{".repeat(depth)}${"}".repeat(depth + 1)}`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(source);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps deeply nested JSX expression roots on a linear-time path", () => {
    const depth = 32_000;
    const source = `const value=${"({a:".repeat(depth)}${"<X>{".repeat(depth)}name${"}</X>".repeat(depth)}${"})".repeat(depth)}; const classes="{p:4;m:2}"`;
    const expected = `const value=${"({a:".repeat(depth)}${"<X>{".repeat(depth)}name${"}</X>".repeat(depth)}${"})".repeat(depth)}; const classes="p:4 m:2"`;
    const startedAt = performance.now();
    const result = expandGroupsWithJsxPolicy(source, "tsx");

    expect(result).toEqual(expected);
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

  test("retains JSX attributes with whitespace before a self-closing delimiter", () => {
    const source = 'const element=<X className="{p:1;m:2}" / \n >; const classes="{m:3;p:4}";';
    const expected = 'const element=<X className="p:1 m:2" / \n >; const classes="m:3 p:4";';
    for (const policy of ["auto", "raw", "tsx"] as const) expect(expandGroupsWithJsxPolicy(source, policy)).toBe(expected);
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

  test("keeps many root class groups on a linear-time path", () => {
    const groups = 12_000;
    const source = "{p:4;m:2} ".repeat(groups);
    const expected = "p:4 m:2 ".repeat(groups);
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

  test("rejects invalid JSX candidates without rescanning their suffixes", () => {
    const comparisons = 32_000;
    const source = `const value = first${"<Item".repeat(comparisons)}; const marker = ">"; const classes = "{p:4;m:2}@hover";`;
    const expected = `const value = first${"<Item".repeat(comparisons)}; const marker = ">"; const classes = "p:4@hover m:2@hover";`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("rejects invalid generic JSX candidates without rescanning their suffixes", () => {
    const comparisons = 24_000;
    const source = `const value = ${"<X<".repeat(comparisons)}; const classes = "{p:4;m:2}@hover";`;
    const expected = `const value = ${"<X<".repeat(comparisons)}; const classes = "p:4@hover m:2@hover";`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("rejects JSX attributes as generic arrow heads without rescanning parameter suffixes", () => {
    const candidates = 8_000;
    const prefix = "<X a=b />(<T extends object />(";
    const source = `${prefix.repeat(candidates)}const classes="{p:4;m:2}@hover";`;
    const expected = `${prefix.repeat(candidates)}const classes="p:4@hover m:2@hover";`;
    const startedAt = performance.now();
    const result = expandGroupsWithJsxPolicy(source, "tsx");

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("rejects JSX closers in malformed generic return types on a linear-time path", () => {
    const candidates = 4_000;
    const prefix = "<T extends U>(x):Foo</T>,";
    const source = `const value=[${prefix.repeat(candidates)}0]; const classes="{p:4;m:2}@hover";`;
    const expected = `const value=[${prefix.repeat(candidates)}0]; const classes="p:4@hover m:2@hover";`;
    const startedAt = performance.now();
    const result = expandGroupsWithJsxPolicy(source, "tsx");

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("rejects unterminated JSX-shaped comparisons on a linear-time path", () => {
    const comparisons = 20_000;
    const source = `const value = first${"<Item ".repeat(comparisons)}; const classes = "{p:4;m:2}@hover";`;
    const expected = `const value = first${"<Item ".repeat(comparisons)}; const classes = "p:4@hover m:2@hover";`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(expected);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps unmatched JSX raw-text comments on a linear-time path", () => {
    const source = `<X>${" /*".repeat(192_000)} {name}</X>`;
    const startedAt = performance.now();
    const result = expandGroups(source);

    expect(result).toEqual(source);
    expect(performance.now() - startedAt < 1_000).toEqual(true);
  });

  test("keeps unmatched JSX raw-text quotes on a linear-time path", () => {
    const source = `<X>"${'\\"'.repeat(24_000)} {name}</X>`;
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

  test("a condition ending in a backslash stops at the end of its comment", () => {
    expect(expandGroups("/* {p:4;m:2}@md\\*/ const o = {a:1;b:2}")).toBe("/* p:4@md\\ m:2@md\\*/ const o = {a:1;b:2}");
    expect(expandGroups("// {p:4;m:2}@md\\\nconst o = {a:1;b:2}")).toBe("// p:4@md\\ m:2@md\\\nconst o = {a:1;b:2}");
  });
});

describe("expandClassGroups", () => {
  test("preserves attached bracket and function literals", () => {
    expect(expandClassGroups('content:["{a;b}"] custom:fn({c;d})')).toEqual('content:["{a;b}"] custom:fn({c;d})');
    expect(expandClassGroups("custom:fn(/*)*/{a;b}) p:4")).toEqual("custom:fn(/*)*/{a;b}) p:4");
    expect(expandClassGroups("custom:fn(a {b;c}) p:4")).toEqual("custom:fn(a {b;c}) p:4");
    expect(expandClassGroups('custom:fn("hello world {a;b}") p:4')).toEqual('custom:fn("hello world {a;b}") p:4');
    expect(expandClassGroups("custom:fn(a\\) {b;c}) p:4")).toEqual("custom:fn(a\\) {b;c}) p:4");
    expect(expandClassGroups("custom:fn(a\\( {b;c}) p:4")).toEqual("custom:fn(a\\( {b;c}) p:4");
    expect(expandClassGroups("w:calc(100% - {gap;fallback}) p:4")).toEqual("w:calc(100% - {gap;fallback}) p:4");
    expect(expandClassGroups("x:[/*]*/{a;b}] p:4")).toEqual("x:[/*]*/{a;b}] p:4");
  });

  test("still expands top-level groups and protects literals inside them", () => {
    expect(expandClassGroups('{content:["{a;b}"];p:4}@hover')).toEqual('content:["{a;b}"]@hover p:4@hover');
    expect(expandClassGroups("{ p:4 ; m:2 }@hover")).toEqual("p:4@hover m:2@hover");
  });

  test("expands a group nested in a group body, keeping both condition chains", () => {
    expect(expandClassGroups("{p:4;{m:2}@hover}@md")).toEqual("p:4@md m:2@hover@md");
    expect(expandClassGroups("{p:4;{m:2}@hover;p:8}@md")).toEqual("p:4@md m:2@hover@md p:8@md");
    expect(expandClassGroups("{{m:2}@hover}@md")).toEqual("m:2@hover@md");
  });

  test("distributes outer conditions to every expanded inner member", () => {
    expect(expandClassGroups("{{p:4;m:2}}@hover")).toEqual("p:4@hover m:2@hover");
    expect(expandClassGroups("{d:block;{p:4;m:2}@hover}@md")).toEqual("d:block@md p:4@hover@md m:2@hover@md");
    expect(expandClassGroups("{{{p:4;m:2}@hover}@md}@.active")).toEqual("p:4@hover@md@.active m:2@hover@md@.active");
    expect(expandClassGroups('{ {content:["a b;c"];w:calc(100% - 1rem)}@hover }@md')).toEqual('content:["a b;c"]@hover@md w:calc(100% - 1rem)@hover@md');
  });

  test("keeps a literal whole while an enclosing nested group expands", () => {
    expect(expandClassGroups('{p:4;{content:["{a;b}"]}@hover}@md')).toEqual('p:4@md content:["{a;b}"]@hover@md');
    expect(expandClassGroups("{p:4;{custom:fn({a;b})}@hover}@md")).toEqual("p:4@md custom:fn({a;b})@hover@md");
  });

  test("a trailing bang makes every member important before its conditions", () => {
    for (const [input, expected] of [
      ["{p:4;m:2}!", "p:4! m:2!"],
      ["{p:4;m:2}!@hover@md", "p:4!@hover@md m:2!@hover@md"],
      ["{p:4@md;m:2!}!@hover", "p:4!@md@hover m:2!@hover"],
      ["{content:[a@b];w:calc(1px)@md}!", "content:[a@b]! w:calc(1px)!@md"],
      ["{p:4;{m:2}@hover}!@md", "p:4!@md m:2!@hover@md"],
      ["{p:4;m:2}! flex", "p:4! m:2! flex"],
      ["{p:4;m:2}@hover!", "p:4@hover! m:2@hover!"],
      ["{p:4}!=x", "p:4!=x"],
    ]) {
      expect(expandClassGroups(input!), input).toEqual(expected!);
    }
  });

  test("recovers valid groups after an unmatched literal in an earlier class token", () => {
    expect(expandClassGroups("x:[{a;b} p:4")).toEqual("x:[{a;b} p:4");
    expect(expandClassGroups("broken:fn( p:4 {m:2;mt:1}@hover")).toEqual("broken:fn( p:4 m:2@hover mt:1@hover");
    expect(expandClassGroups('broken:fn(" p:4 {m:2;mt:1}@hover')).toEqual('broken:fn(" p:4 m:2@hover mt:1@hover');
    expect(expandClassGroups("broken:[ p:4 {m:2;mt:1}@hover")).toEqual("broken:[ p:4 m:2@hover mt:1@hover");
    expect(expandClassGroups('broken:[" p:4 content:["{a;b}"] {m:2;mt:1}@hover')).toEqual('broken:[" p:4 content:["{a;b}"] m:2@hover mt:1@hover');
  });

  test("uses only own array slots while expanding", () => {
    const inherited = Object.getOwnPropertyDescriptor(Array.prototype, "0");
    let result = "";
    try {
      Object.defineProperty(Array.prototype, "0", {
        configurable: true,
        get: () => ({ end: Number.MAX_SAFE_INTEGER, start: 0 }),
        set: () => {},
      });
      result = expandClassGroups("{p:4;m:2}");
    } finally {
      if (inherited) Object.defineProperty(Array.prototype, "0", inherited);
      else Reflect.deleteProperty(Array.prototype, "0");
    }

    expect(result).toEqual("p:4 m:2");
  });

  test("leaves a group whose expansion passes the size limit as written", () => {
    // Members times conditions: 24 KB would expand to 144 MB.
    const count = 12_000;
    const quadratic = `{${"a;".repeat(count)}}@${"x".repeat(count)}`;
    expect(expandClassGroups(quadratic) === quadratic).toBe(true);

    const linear = `{${"a;".repeat(count)}}@md`;
    expect(expandClassGroups(linear) === Array(count).fill("a@md").join(" ")).toBe(true);

    // A group after the refused one still expands, within what is left of the limit.
    const both = `${quadratic} {p:4;m:2}@md`;
    const text = expandClassGroups(both);
    expect(text.slice(-40)).toEndWith(" p:4@md m:2@md");
    expect(text.length).toBeLessThanOrEqual(both.length * 4 + 1_048_576);
  });
});
