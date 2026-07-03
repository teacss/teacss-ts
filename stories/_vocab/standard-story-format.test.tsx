import { describe, expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { w3cCssPropertyReferenceForTitle } from "../_shared/w3cCss";
import tables from "./tables.generated.json";
import type { VocabRow } from "./VocabTable";

type StoryExport = {
  name?: string;
  render?: (args?: unknown, context?: { globals: { theme: string } }) => ReactNode;
};

const data = tables as Record<string, Record<string, VocabRow[]>>;
const neutralCollapsibleNoteColor = "color:color-mix(in oklab, var(--color-foreground, #18181b) 55%, transparent)";
const extraContractPages: Record<string, string[]> = {
  bases: ["condition", "responsive"],
};

function dataTokenAttribute(token: string) {
  const html = renderToStaticMarkup(<span data-token={token} />);
  const match = html.match(/data-token="[^"]*"/);
  if (!match) throw new Error(`Could not render data-token for ${token}`);
  return match[0];
}

function expectInOrder(labels: readonly [string, number][]) {
  for (const [label, index] of labels) {
    expect(index, `${label} not found`).toBeGreaterThanOrEqual(0);
  }

  for (let index = 1; index < labels.length; index += 1) {
    const [previousLabel, previousIndex] = labels[index - 1];
    const [label, currentIndex] = labels[index];
    expect(previousIndex, `${previousLabel} should appear before ${label}`).toBeLessThan(currentIndex);
  }
}

async function storyModuleFor(category: string): Promise<Record<string, StoryExport>> {
  return await import(`../${category}/${category}.stories.tsx`);
}

function storyFor(module: Record<string, StoryExport>, property: string) {
  return Object.values(module).find((value) => value?.name === property && typeof value.render === "function");
}

function renderStory(story: StoryExport) {
  return renderToStaticMarkup(story.render?.({}, { globals: { theme: "light" } }) ?? null);
}

describe("standard story format", () => {
  for (const [category, pages] of Object.entries(data)) {
    test(`${category}: every generated property page follows the shared contract`, async () => {
      const module = await storyModuleFor(category);
      const missing: string[] = [];
      const contractPages: Record<string, VocabRow[]> = { ...pages };
      for (const property of extraContractPages[category] ?? []) contractPages[property] = [];

      for (const [property, rows] of Object.entries(contractPages)) {
        const story = storyFor(module, property);
        if (!story) {
          missing.push(`${category}/${property}: missing story export`);
          continue;
        }

        const html = renderStory(story);
        const titleIndex = html.indexOf(`>${property}</h2>`);
        const coreIndex = html.indexOf('data-examples-reference="open"');
        const coreBodyIndex = html.indexOf('data-examples-reference-body=""');
        const tokenIndex = html.indexOf('data-token-reference="collapsed"');
        const tokenBodyIndex = html.indexOf('data-token-reference-body=""');

        expectInOrder([
          [`${category}/${property} title`, titleIndex],
          [`${category}/${property} Core examples`, coreIndex],
          [`${category}/${property} Core examples body`, coreBodyIndex],
          [`${category}/${property} Token reference`, tokenIndex],
          [`${category}/${property} Token reference body`, tokenBodyIndex],
        ]);

        expect(html.slice(coreIndex, tokenIndex)).toContain(">Core examples</span>");
        expect(html.slice(tokenIndex)).toContain(">Token reference</span>");
        expect(html.slice(coreIndex, coreBodyIndex)).toContain(neutralCollapsibleNoteColor);
        expect(html.slice(tokenIndex, tokenBodyIndex)).toContain(neutralCollapsibleNoteColor);

        const reference = w3cCssPropertyReferenceForTitle(property);
        if (reference) expect(html).toContain(`W3C CSS: ${reference.property}`);

        const tokenReferenceHtml = html.slice(tokenBodyIndex);
        const coreExamplesHtml = html.slice(coreBodyIndex, tokenIndex);
        expect(coreExamplesHtml, `${category}/${property} keeps token reference items out of Core examples`).not.toContain("data-token=");
        expect(coreExamplesHtml, `${category}/${property} renders Core examples as authored left-right example rows`).toMatch(/data-(?:demo-section|generated|[a-z0-9-]+-example)-row/);

        expect(tokenReferenceHtml).not.toContain(">All tokens</h3>");
        expect(tokenReferenceHtml).not.toContain(">Theme tokens</h3>");
        expect(tokenReferenceHtml).not.toContain(">CSS keywords</h3>");
        expect(tokenReferenceHtml).not.toContain(">Supported forms</h3>");
        expect(tokenReferenceHtml).not.toContain(">Global keywords</h3>");
        expect(tokenReferenceHtml).not.toContain("Full token set");
        expect(tokenReferenceHtml).not.toContain("for this property. Hover or focus a token");

        for (const row of rows) {
          const tokenAttribute = dataTokenAttribute(row.class);
          if (!tokenReferenceHtml.includes(tokenAttribute)) missing.push(`${category}/${property}: missing ${row.class} from token reference`);
        }
      }

      expect(missing).toEqual([]);
    }, 60_000);
  }
});
