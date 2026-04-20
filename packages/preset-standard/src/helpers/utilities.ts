export function notLastChildSelector(s: string) {
  const not = ">:not(:last-child)";
  return s.includes(not) ? `:where(${s})` : `:where(${s}${not})`;
}
