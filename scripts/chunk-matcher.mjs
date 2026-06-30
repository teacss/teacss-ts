export function createChunkMatcher(needle) {
  if (!needle) throw new Error("needle must be non-empty");

  let tail = "";
  const tailLength = needle.length - 1;

  return (chunk) => {
    const text = `${tail}${chunk}`;
    const found = text.includes(needle);
    tail = tailLength > 0 ? text.slice(-tailLength) : "";
    return found;
  };
}
