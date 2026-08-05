import { describe, expect, it } from "bun:test";
import path from "node:path";
import { isSubdir, isVueWithPug, shouldProvideAutocomplete, uriToFsPath } from "../src/utils/position";

describe("uriToFsPath", () => {
  it("decodes a valid file URI", () => {
    expect(uriToFsPath("file:///tmp/Tea%20CSS/App.vue")).toEqual("/tmp/Tea CSS/App.vue");
  });

  it("does not reinterpret an invalid encoded file separator", () => {
    const uri = "file:///tmp/Tea%2FCSS/App.vue";

    expect(uriToFsPath(uri)).toEqual(uri);
  });
});

describe("shouldProvideAutocomplete", () => {
  it("provides strict autocomplete in an unfinished SFC style block", () => {
    const code = "<style>\n.p:4";

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(true);
  });

  it("does not treat content after a closed SFC style block as CSS", () => {
    const code = "<style>\n.p:4\n</style>\nplain text";

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(false);
  });

  it("provides strict autocomplete in an unfinished class attribute", () => {
    const code = '<template>\n<div class="p:4';

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(true);
  });

  it("does not mistake an unfinished script comparison for an attribute", () => {
    const code = "<script>\nconst result = left<right";

    expect(shouldProvideAutocomplete(code, "App.vue", code.length)).toEqual(false);
  });

  it("gates non-SFC hosts on attribute position instead of always allowing", () => {
    const plainString = 'const message = "hello wor';
    expect(shouldProvideAutocomplete(plainString, "/p/App.tsx", plainString.length)).toEqual(false);

    const comment = "// just a comment about p:4 here";
    expect(shouldProvideAutocomplete(comment, "/p/App.tsx", comment.length)).toEqual(false);

    const prose = "<p>plain text p:4</p>";
    expect(shouldProvideAutocomplete(prose, "/p/index.html", prose.length)).toEqual(false);

    const attribute = '<div className="p:';
    expect(shouldProvideAutocomplete(attribute, "/p/App.tsx", attribute.length)).toEqual(true);

    const htmlAttribute = '<div class="p:';
    expect(shouldProvideAutocomplete(htmlAttribute, "/p/index.html", htmlAttribute.length)).toEqual(true);
  });

  it("always provides autocomplete in whole-document CSS hosts", () => {
    const css = ".btn { ";
    expect(shouldProvideAutocomplete(css, "/p/styles.css", css.length)).toEqual(true);
    expect(shouldProvideAutocomplete(css, "/p/styles.scss", css.length)).toEqual(true);
  });
});

describe("isVueWithPug", () => {
  it("recognizes a multiline Vue template tag with Pug enabled", () => {
    const code = '<template\n  id="app"\n  lang = "pug"\n>';

    expect(isVueWithPug(code, "App.vue")).toEqual(true);
  });

  it("does not mistake a data attribute for the Pug language", () => {
    expect(isVueWithPug('<template data-lang="pug">', "App.vue")).toEqual(false);
  });
});

describe("isSubdir", () => {
  const parent = path.join("workspace", "project");

  it("returns true for a descendant", () => {
    expect(isSubdir(parent, path.join(parent, "src"))).toEqual(true);
  });

  it("returns true when a descendant name starts with two dots", () => {
    expect(isSubdir(parent, path.join(parent, "..cache"))).toEqual(true);
  });

  it("returns false for the same path", () => {
    expect(isSubdir(parent, parent)).toEqual(false);
  });

  it("returns false for a sibling path", () => {
    expect(isSubdir(parent, path.join("workspace", "other"))).toEqual(false);
  });
});
