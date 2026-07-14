export async function readWorkspaceConfiguration<T>(supported: boolean, read: () => Promise<T>, reportError: (error: unknown) => void): Promise<T | undefined> {
  if (!supported) return undefined;

  try {
    return await read();
  } catch (error) {
    reportError(error);
    return undefined;
  }
}
