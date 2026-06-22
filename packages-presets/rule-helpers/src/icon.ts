export function hasIconFn(str: string) {
  return str.includes("icon(") && str.includes(")");
}
