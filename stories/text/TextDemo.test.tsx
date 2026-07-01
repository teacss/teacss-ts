import { expect, test } from "bun:test";
import type { ComponentType } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import tables from "../_vocab/tables.generated.json";
import type { VocabRow } from "../_vocab/VocabTable";
import { TextAlignDemo, TextTransformDemo, TextWrapDemo } from "./TextDemo";

const textTable = tables.text as Record<string, VocabRow[]>;
const generatedTokens = (property: string) => textTable[property]?.map((row) => row.class) ?? [];

const beginnerTextDemos: [string, ComponentType][] = [
  ["text-align", TextAlignDemo],
  ["text-transform", TextTransformDemo],
  ["text-wrap", TextWrapDemo],
];

test.each(beginnerTextDemos)("%s demo renders every generated token as a visible example", (property, Demo) => {
  const html = renderToStaticMarkup(<Demo />);

  for (const token of generatedTokens(property)) expect(html).toContain(`>${token}<`);
});
