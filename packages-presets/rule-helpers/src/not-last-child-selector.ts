export function notLastChildSelector(selector: string) {
  const notLastChild = ">:not(:last-child)";
  return selector.includes(notLastChild) ? `:where(${selector})` : `:where(${selector}${notLastChild})`;
}
