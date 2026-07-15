import { describe, expect, test } from "bun:test";
import { expandGroups } from "./group";

describe("expandGroups (#24)", () => {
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

  test("two groups in one string", () => {
    expect(expandGroups("{a:1;b:2}@hover {c:3;d:4}@md")).toBe("a:1@hover b:2@hover c:3@md d:4@md");
  });

  test("preserves host object braces while expanding a nested class group", () => {
    expect(expandGroups('const variants = { active:["{p:4;m:2}@hover"] };')).toEqual('const variants = { active:["p:4@hover m:2@hover"] };');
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
