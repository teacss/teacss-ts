const warned = new Set<string>();

export function warnOnce(msg: string) {
  if (warned.has(msg)) return;
  warned.add(msg);
  try {
    console.warn("[Teacss]", msg);
  } catch (error) {
    warned.delete(msg);
    throw error;
  }
}
