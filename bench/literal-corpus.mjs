// Current-syntax pairs that each resolve to one literal declaration. Avoid
// theme aliases, preflights, transforms, and utilities that need helper rules.
export const LENGTH_FAMILIES = [
  ["p", "p", "padding"],
  ["px", "p-a", "padding-inline"],
  ["py", "p-c", "padding-block"],
  ["pt", "p-t", "padding-top"],
  ["pr", "p-r", "padding-right"],
  ["pb", "p-b", "padding-bottom"],
  ["pl", "p-l", "padding-left"],
  ["m", "m", "margin"],
  ["mx", "m-a", "margin-inline"],
  ["my", "m-c", "margin-block"],
  ["mt", "m-t", "margin-top"],
  ["mr", "m-r", "margin-right"],
  ["mb", "m-b", "margin-bottom"],
  ["ml", "m-l", "margin-left"],
  ["gap", "gap", "gap"],
  ["gap-x", "gap-column", "column-gap"],
  ["gap-y", "gap-row", "row-gap"],
  ["w", "w", "width"],
  ["h", "h", "height"],
  ["min-w", "min-w", "min-width"],
  ["max-w", "max-w", "max-width"],
  ["min-h", "min-h", "min-height"],
  ["max-h", "max-h", "max-height"],
  ["top", "i-t", "top"],
  ["right", "i-r", "right"],
  ["bottom", "i-b", "bottom"],
  ["left", "i-l", "left"],
  ["text", "font-size", "font-size"],
];

export const LITERAL_CORPUS_SIZE = 31_000;

export function literalCorpus(valueCount = 1_000) {
  const pairs = [];
  for (let value = 1; value <= valueCount; value++) {
    for (const [tailwindPrefix, teaPrefix, property] of LENGTH_FAMILIES) {
      pairs.push({
        tailwind: `${tailwindPrefix}-[${value}px]`,
        tea: `${teaPrefix}:[${value}px]`,
        declaration: `${property}:${value}px`,
      });
    }
    pairs.push({
      tailwind: `z-[${value}]`,
      tea: `z-index:[${value}]`,
      declaration: `z-index:${value}`,
    });
    pairs.push({
      tailwind: `grid-cols-[repeat(3,${value}px)]`,
      tea: `grid-columns:[repeat(3,${value}px)]`,
      declaration: `grid-template-columns:repeat(3,${value}px)`,
    });
    pairs.push({
      tailwind: `grid-rows-[${value}px_${value + 1}px]`,
      tea: `grid-rows:[${value}px_${value + 1}px]`,
      declaration: `grid-template-rows:${value}px ${value + 1}px`,
    });
  }
  return pairs;
}

export function literalCorpusSlice(count = LITERAL_CORPUS_SIZE) {
  if (!Number.isSafeInteger(count) || count < 1 || count > LITERAL_CORPUS_SIZE) {
    throw new Error(`literal corpus count must be an integer between 1 and ${LITERAL_CORPUS_SIZE}; received ${count}`);
  }
  return literalCorpus().slice(0, count);
}
