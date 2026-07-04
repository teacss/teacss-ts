import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { propRender } from "../_vocab/vocabRender";
import {
  BookmarkLabelPublishingDemo,
  BookmarkLevelPublishingDemo,
  BookmarkStatePublishingDemo,
  BoxDecorationBreakPublishingDemo,
  ColumnCountDemo,
  ColumnFillDemo,
  ColumnSpanPublishingDemo,
  ColumnWidthDemo,
  FootnoteDisplayPublishingDemo,
  FootnotePolicyPublishingDemo,
  MarginTrimDemo,
  OrphansDemo,
  PagePublishingDemo,
  RunningPublishingDemo,
  WidowsDemo,
} from "./PublishingDemo";

const publishingTable = tables.publishing as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => publishingTable[property]?.map((row) => row.class) ?? [];

const publishingDemos = [
  ["column-count", ColumnCountDemo, ["column-count:2", "two balanced reading columns"]],
  ["column-width", ColumnWidthDemo, ["column-width:[20ch]", "preferred measure"]],
  ["column-fill", ColumnFillDemo, ["column-fill:balance", "balanced columns"]],
  ["column-span", ColumnSpanPublishingDemo, ["column-span:all", "spans all columns"]],
  ["box-decoration-break", BoxDecorationBreakPublishingDemo, ["box-decoration:clone", "wrapped line fragments"]],
  ["margin-trim", MarginTrimDemo, ["margin-trim:block", "trimmed edge"]],
  ["page", PagePublishingDemo, ["page:invoice", "named page"]],
  ["orphans", OrphansDemo, ["orphans:3", "keeps lines before break"]],
  ["widows", WidowsDemo, ["widows:3", "keeps lines after break"]],
  ["running", RunningPublishingDemo, ["running:chapter", "running header source"]],
  ["bookmark-level", BookmarkLevelPublishingDemo, ["bookmark-level:2", "nested outline"]],
  ["bookmark-label", BookmarkLabelPublishingDemo, ["bookmark-label:[attr(title)]", "attribute title"]],
  ["bookmark-state", BookmarkStatePublishingDemo, ["bookmark-state:closed", "collapsed outline"]],
  ["footnote-display", FootnoteDisplayPublishingDemo, ["footnote-display:compact", "Compact note"]],
  ["footnote-policy", FootnotePolicyPublishingDemo, ["footnote-policy:line", "First line keep"]],
] as const;

function coreExamplesHtml(html: string) {
  const examplesStart = html.indexOf('data-examples-reference="open"');
  const referenceStart = html.indexOf('data-token-reference="collapsed"');
  return referenceStart === -1 ? html.slice(examplesStart) : html.slice(examplesStart, referenceStart);
}

test.each(publishingDemos)("%s publishing demo renders authored cases instead of generated token cards", (property, Demo, markers) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const marker of markers) expect(html).toContain(marker);
  expect(html).not.toContain("Representative tokens");
  expect(html).not.toContain(`${property}:</code>`);
});

test.each(publishingDemos)("%s publishing story keeps generated tokens in token reference", (property, Demo) => {
  const Render = propRender("publishing", property, Demo);
  const html = renderToStaticMarkup(<Render />);
  const coreHtml = coreExamplesHtml(html);
  const missingTokens = generatedTokens(property).filter((token) => !html.includes(`data-token="${token.replace(/"/g, "&quot;")}`));

  expect(missingTokens).toEqual([]);
  expect(coreHtml).not.toContain("Representative tokens");
  expect(coreHtml).not.toContain(`${property}:</code>`);
  expect(html).toContain('data-token-reference="collapsed"');
});
