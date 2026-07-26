import type { ServerSettings } from "@teacss/language-service";

export function semanticTokenSettingsChanged(previous: ServerSettings, next: ServerSettings): boolean {
  return previous.syntaxHighlight !== next.syntaxHighlight || previous.strictAnnotationMatch !== next.strictAnnotationMatch;
}

export function haveWorkspaceRootsChanged(previous: readonly string[], next: readonly string[]): boolean {
  const previousRoots = new Set(previous);
  const nextRoots = new Set(next);
  return previousRoots.size !== nextRoots.size || [...previousRoots].some((root) => !nextRoots.has(root));
}

export async function readWorkspaceConfiguration<T>(supported: boolean, read: () => Promise<T>, reportError: (error: unknown) => void): Promise<T | undefined> {
  if (!supported) return undefined;

  try {
    return await read();
  } catch (error) {
    reportError(error);
    return undefined;
  }
}
