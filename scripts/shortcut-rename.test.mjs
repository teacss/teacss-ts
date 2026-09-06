import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

function redirectedUrl(input) {
  const source = readFileSync(".storybook/main.ts", "utf8");
  const script = source.match(/const legacyStoryRedirectScript = `([\s\S]*?)`;/)?.[1].replace(/<\/?script>/g, "");
  let redirected;
  runInNewContext(script, { URL, window: { location: { href: input, replace: (url) => (redirected = url) } } });
  return redirected == null ? undefined : new URL(redirected);
}

describe("singular shortcut Storybook migration", () => {
  it("redirects the manager route while preserving other URL state", () => {
    const url = redirectedUrl("http://localhost:3000/?path=/story/shortcuts-commons--accessibility&globals=theme:dark#preview");
    expect(url?.searchParams.get("path")).toEqual("/story/shortcut-commons--accessibility");
    expect(url?.searchParams.get("globals")).toEqual("theme:dark");
    expect(url?.hash).toEqual("#preview");
  });

  it("redirects isolated stories and chains earlier breadcrumb and group migrations", () => {
    expect(redirectedUrl("http://localhost:3000/iframe.html?id=shortcuts-components--prose&viewMode=story")?.searchParams.get("id")).toEqual("shortcut-components--prose");
    expect(redirectedUrl("http://localhost:3000/?path=/story/shortcuts-components--breadcrumbs")?.searchParams.get("path")).toEqual("/story/shortcut-components--breadcrumb");
    expect(redirectedUrl("http://localhost:3000/?path=/story/shortcuts-accessibility--accessibility")?.searchParams.get("path")).toEqual("/story/shortcut-commons--accessibility");
    expect(redirectedUrl("http://localhost:3000/?path=/story/shortcuts-card--card")?.searchParams.get("path")).toEqual("/story/shortcut-components--card");
    expect(redirectedUrl("http://localhost:3000/?path=/story/articles-hant--hant")?.searchParams.get("path")).toEqual("/story/shortcut-components--prose");
  });

  it("does not redirect canonical or unrelated story ids", () => {
    expect(redirectedUrl("http://localhost:3000/?path=/story/shortcut-commons--accessibility")).toEqual(undefined);
    expect(redirectedUrl("http://localhost:3000/?path=/story/standard-bases--theme")).toEqual(undefined);
  });
});
