import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "../src";

// Contract: config shortcuts are the scoped-fragment mechanism. A fragment
// registered once as a shortcut composes under an outer condition chain as a
// single scanner-visible token, with inner conditions nesting correctly —
// `fragment@cond` replaces restating the fragment under every scope.
async function fragmentTester() {
  return createGenerator({
    presets: [presetStandard()],
    shortcuts: {
      "popup-surface": "p:1 rd:2x bg-color:gray-200@hover",
      "menu-action": "popup-surface gap:2",
    },
  });
}

async function css(tokens: string[]): Promise<string> {
  const generator = await fragmentTester();
  return String((await generator.generate(tokens, { preflights: false, minify: true })).css);
}

describe("scoped fragments via shortcuts", () => {
  it("composes an inner subject condition inside an outer target condition", async () => {
    const output = await css(["popup-surface@[&::picker(select)]"]);

    expect(output).toContain(".popup-surface\\@\\[\\&\\:\\:picker\\(select\\)\\]::picker(select){padding:calc(var(--spacing) * 1);}");
    expect(output).toContain(".popup-surface\\@\\[\\&\\:\\:picker\\(select\\)\\]::picker(select){border-radius:var(--radius-2x);}");
    // The fragment's own @hover nests inside the outer pseudo-element scope.
    expect(output).toContain(".popup-surface\\@\\[\\&\\:\\:picker\\(select\\)\\]:hover::picker(select){background-color:var(--color-gray-200);}");
  });

  it("wraps the whole expansion in an outer parent condition", async () => {
    const output = await css(["popup-surface@supports(appearance:base-select)"]);

    expect(output).toContain("@supports (appearance:base-select){");
    expect(output).toContain(".popup-surface\\@supports\\(appearance\\:base-select\\){padding:calc(var(--spacing) * 1);}");
    expect(output).toContain(".popup-surface\\@supports\\(appearance\\:base-select\\):hover{background-color:var(--color-gray-200);}");
  });

  it("composes chained outer conditions (parent + target) on one token", async () => {
    const output = await css(["popup-surface@supports(appearance:base-select)@[&::picker(select)]"]);

    expect(output).toContain("@supports (appearance:base-select){");
    expect(output).toContain("::picker(select){padding:calc(var(--spacing) * 1);}");
    expect(output).toContain(":hover::picker(select){background-color:var(--color-gray-200);}");
  });

  it("expands a nested shortcut-in-shortcut under an outer condition", async () => {
    const output = await css(["menu-action@[&::picker(select)]"]);

    // Every fragment declaration lands under the outer scope; the engine may
    // group same-scope declarations into one body.
    const scoped = output.match(/::picker\(select\)\{[^}]*\}/g) ?? [];
    const scopedBody = scoped.join("");
    expect(scopedBody).toContain("padding:calc(var(--spacing) * 1);");
    expect(scopedBody).toContain("border-radius:var(--radius-2x);");
    expect(scopedBody).toContain("gap:calc(var(--spacing) * 2);");
    expect(output).toContain(":hover::picker(select){background-color:var(--color-gray-200);}");
  });

  it("keeps the unconditioned fragment identical to its inline expansion", async () => {
    const generator = await fragmentTester();
    const fragment = await generator.generate(["popup-surface"], { preflights: false, minify: true });
    const inline = await generator.generate(["p:1", "rd:2x", "bg-color:gray-200@hover"], { preflights: false, minify: true });

    const declarations = (cssText: string) => (cssText.match(/\{[^}]*\}/g) ?? []).sort();
    expect(declarations(String(fragment.css))).toEqual(declarations(String(inline.css)));
  });
});
