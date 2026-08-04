const NAMED_ENTITIES = { quot: '"', apos: "'", amp: "&", lt: "<", gt: ">" };

// A single pass keeps decoding faithful to what the browser displayed: the
// output of one entity must never be re-read as part of another (sequential
// `.replace` passes turn `&amp;lt;` into `<` instead of the displayed `&lt;`).
export function decodeRenderedHtml(value) {
  return value.replace(/&(?:#x([0-9a-fA-F]+)|#(\d+)|(quot|apos|amp|lt|gt));/g, (_, hex, decimal, named) => {
    if (hex !== undefined) return String.fromCodePoint(Number.parseInt(hex, 16));
    if (decimal !== undefined) return String.fromCodePoint(Number.parseInt(decimal, 10));
    return NAMED_ENTITIES[named];
  });
}
