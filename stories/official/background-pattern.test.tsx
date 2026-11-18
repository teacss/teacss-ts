import { describe, expect, test } from "bun:test";
import { createGenerator, type Preset } from "@teacss/core";
import { presetOfficial } from "@teacss/preset-official";
import { presetStandard, type Theme } from "@teacss/preset-standard";
import { renderDemo, renderStoryNode } from "@teacss/storybooks/testing";
import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import type { VariantGridProps } from "../../packages-integrations/storybooks/src/VariantGrid";
import { BackgroundPattern } from "./commons/background-pattern.stories";

// Rows are private presentation data, never serializable Storybook Args.
const page = BackgroundPattern.meta.input.render?.({}, {} as never) as ReactElement<VariantGridProps>;
const rows = page.props.rows;
const groups = [
  ["graph-paper", "checkerboard", "checkerboard-grid"],
  ["line-grid", "diagonal", "reverse-diagonal", "diagonal-stripes", "dense-hatch", "crosshatch-art"],
  ["dot-grid", "fine-grain", "sparse-grain"],
];

function examples(node: ReactNode): string[] {
  return Children.toArray(node).flatMap((child) => {
    if (!isValidElement<{ code?: string; children?: ReactNode }>(child)) return [];
    return child.props.code ? [child.props.code] : examples(child.props.children);
  });
}

describe("background pattern gallery", () => {
  test("compares all twelve patterns once in three wrapping groups", () => {
    const catalog = rows.slice(0, 3);
    expect(catalog).toHaveLength(3);

    for (const [index, row] of catalog.entries()) {
      expect(row.stacked).toBe(false);
      expect(row.specimens).toHaveLength(groups[index]?.length ?? 0);
      const html = renderStoryNode(row.specimens);
      const visiblePatterns = [...html.matchAll(/class="(bg-pattern-[^"\s]+)[^"]*"/gu)].map((match) => match[1]);
      expect(visiblePatterns).toEqual(groups[index]?.map((name) => `bg-pattern-${name}`));
      for (const name of groups[index] ?? []) {
        expect(html).toContain(`bg-pattern-${name}</span>`);
      }
      expect(html).toMatch(/(?:tile|repeat|every 24px)/u);
    }
  });

  test("provides native, role-based copy examples for every catalog pattern", async () => {
    const snippets = rows.slice(0, 3).flatMap((row) => examples(row.specimens));
    expect(snippets).toHaveLength(12);
    const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: "on-demand" }) as unknown as Preset<Theme>, presetOfficial()] });

    for (const snippet of snippets) {
      expect(snippet).toStartWith("<div ");
      expect(snippet).not.toMatch(/<[A-Z]|style=/u);
      const classes = snippet.match(/className="([^"]+)"/u)?.[1]?.split(" ") ?? [];
      const name = classes.find((token) => token.startsWith("bg-pattern-"));
      expect(name).toBeDefined();
      const result = await generator.generate(classes);
      expect([...result.matched].sort()).toEqual([...classes].sort());
      expect(result.css).toContain("background-image:");
      expect(result.css).toContain("--bg-pattern-primary-color:");
      expect(result.css).toContain("--bg-pattern-neutral-color:");
      expect(result.css).toContain("--color-primary-800:");
      expect(result.css).toContain("--color-neutral-700:");
    }
  });

  test("keeps overrides, breakpoint recovery and content in usable copy examples", async () => {
    const snippets = rows.slice(3).flatMap((row) => examples(row.specimens));
    const markup = snippets.join("\n");
    expect(markup).toContain("$bg-pattern-primary-color:$color-primary-900 $bg-pattern-neutral-color:$color-neutral-500");
    expect(markup).toContain("bg-size:[24px_24px]");
    expect(markup).toContain("bg-pattern-dot-grid@md");
    expect(markup).toContain("bg-pattern-diagonal@md bg-size:auto@md");
    expect(markup).toContain("bg-image:none@md bg-size:auto@md");
    expect(markup).toContain('href="#background-pattern-content-note"');
    expect(markup).toContain("look-ring@focus-visible");

    const generator = await createGenerator<Theme>({ presets: [presetStandard({ preflight: false }) as unknown as Preset<Theme>, presetOfficial()] });
    const tokens = new Set([...markup.matchAll(/className="([^"]+)"/gu)].flatMap((match) => match[1]?.split(" ") ?? []));
    const result = await generator.generate(tokens);
    expect([...result.matched].sort()).toEqual([...tokens].sort());
    expect(result.css).toContain("1024px");
    expect(result.css).toContain("background-image:none");
    expect(result.css).toContain("background-size:auto");
  });

  test("uses the shared page heading and live copy controls", () => {
    const html = renderDemo(BackgroundPattern.Component);
    expect(html.match(/<h1\b/gu)).toHaveLength(1);
    expect(html).toContain(">background-pattern</h1>");
    expect(html.match(/data-doc-heading=/gu)).toHaveLength(rows.length + 1);
    expect(html).toMatch(/data-doc-heading="[^"]*"[^>]*>Classes</u);
    expect(html).toContain(">Copy code</button>");
    expect(html).toContain("The surface stays visible.");
    expect(html).toContain("Aster’s line-grid also owns a shaded background gradient.");
  });
});
