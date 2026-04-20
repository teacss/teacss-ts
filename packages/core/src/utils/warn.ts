const warned = new Set<string>();

export function warnOnce(msg: string) {
  if (warned.has(msg)) return;
  console.warn("[Teacss]", msg);
  warned.add(msg);
}
