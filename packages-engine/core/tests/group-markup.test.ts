// Groups in HTML-like markup that is not well-formed JSX: void elements, implicitly closed
// elements, stray closing tags and comments must not hide a later group's conditions.
import { expect, it } from "bun:test";
import { expandGroupsReportingNesting } from "../src/group";

const expand = (code: string) => expandGroupsReportingNesting(code, "auto").code;

const GROUP = '<span class="{m:2;p:1}@md">x</span>';
const EXPANDED = '<span class="m:2@md p:1@md">x</span>';

function expectGroupAfter(markup: string) {
  expect(expand(`${markup}${GROUP}`), `after ${markup}`).toBe(`${markup}${EXPANDED}`);
}

it("closes void elements at their angle bracket", () => {
  for (const name of ["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]) {
    expectGroupAfter(`<p>a<${name}>b</p>`);
    expectGroupAfter(`<p>a<${name} data-x="1">b</p>`);
    expectGroupAfter(`<${name}>`);
  }
  expectGroupAfter("<p>don't<br>stop</p>");
  expect(expand('<input class="{m:2;p:1}@md">')).toBe('<input class="m:2@md p:1@md">');
});

it("keeps group conditions on a one-line page", () => {
  expectGroupAfter('<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="/a.css"></head><body>');
});

it("does not open a regular expression at unclosed or stray tags", () => {
  for (const markup of ["</a>", "<p>a<p>b</div>", "<ul><li>a<li>b</ul>", "<ul><li>don't<li>b</ul>", "<p>a", "<!-- a </b> -->", '<a href="/x/y">a<br>b</a>', '<form action="/a/b"><input value="/c/"></form>']) {
    expectGroupAfter(markup);
  }
});

it("still hides braces in script regular expressions", () => {
  expect(expand('<script>const r = /a{1,2}<\\/b>/; const c = "{m:2;p:1}@md";</script>')).toBe('<script>const r = /a{1,2}<\\/b>/; const c = "m:2@md p:1@md";</script>');
  expect(expand('<script>if (a < /{x}/.source.length) c = "{m:2;p:1}@md";</script>')).toBe('<script>if (a < /{x}/.source.length) c = "m:2@md p:1@md";</script>');
});

it("ends markup after a void element so a later script stays host code", () => {
  for (const code of ["<p>a<br>b</p>\n<script>const o = {a:1}; const r = /{x}/;</script>", "<br>\n<script>const o = {a:1};</script>", '<div><img src="/a.png"></div>\n<script>const o = {a:1};</script>']) {
    expect(expand(code)).toBe(code);
  }
});

it("treats capitalized void names as components with children", () => {
  for (const name of ["Link", "Col", "Input", "Source", "Meta", "Img", "BR"]) {
    const markup = `<nav><${name} href="/">Home</${name}> " `;
    expect(expand(`${markup}${GROUP}</nav>`), `after ${markup}`).toBe(`${markup}${EXPANDED}</nav>`);
  }
});
