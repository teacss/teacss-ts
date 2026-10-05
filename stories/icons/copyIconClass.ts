export async function copyIconClass(token: string, clipboard: Pick<Clipboard, "writeText"> | undefined): Promise<boolean> {
  if (!clipboard) return false;

  try {
    await clipboard.writeText(token);
    return true;
  } catch {
    return false;
  }
}
