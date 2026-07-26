import path from "node:path";
import { type Disposable, RelativePattern, type TextDocument, workspace } from "vscode";
import { DOCUMENT_LANGUAGES } from "./document-languages";
import { escapeGlobPattern, findTeacssEntry, getCustomEntryCandidate } from "./entry-detection";

const supportedLanguages = new Set<string>(DOCUMENT_LANGUAGES);

export interface ProjectGate extends Disposable {
  probe(): boolean;
}

function configuredRootExists(): boolean {
  const root = workspace.getConfiguration("teacss").get<string | string[] | null>("root");
  return Array.isArray(root) ? root.some(Boolean) : Boolean(root);
}

function workspaceRoots(): string[] {
  return workspace.workspaceFolders?.map((folder) => path.normalize(folder.uri.fsPath)) ?? [];
}

function isInside(directory: string, file: string): boolean {
  const relative = path.relative(directory, file);
  return relative === "" || (!relative.startsWith(`..${path.sep}`) && relative !== ".." && !path.isAbsolute(relative));
}

function documentBoundary(document: TextDocument, roots: readonly string[]): string | undefined {
  if (document.uri.scheme !== "file" || !supportedLanguages.has(document.languageId)) return undefined;
  return roots.filter((root) => isInside(root, document.uri.fsPath)).sort((first, second) => second.length - first.length)[0];
}

export function createProjectGate(onDetected: () => void): ProjectGate {
  const subscriptions: Disposable[] = [];
  const directoryWatchers = new Map<string, Disposable[]>();
  const customEntryWatchers = new Map<string, { candidate: string; subscriptions: Disposable[] }>();
  const documentDirectories = new Map<string, Set<string>>();
  let disposed = false;

  const signalDetected = () => {
    if (!disposed) onDetected();
  };

  const disposeCustomEntryWatcher = (directory: string) => {
    const active = customEntryWatchers.get(directory);
    if (!active) return;
    customEntryWatchers.delete(directory);
    for (const subscription of active.subscriptions) subscription.dispose();
  };

  const disposeDirectoryWatcher = (directory: string) => {
    const active = directoryWatchers.get(directory);
    if (!active) return;
    directoryWatchers.delete(directory);
    for (const subscription of active) subscription.dispose();
    disposeCustomEntryWatcher(directory);
  };

  const syncCustomEntryWatcher = (directory: string, candidate: string | undefined) => {
    const normalizedCandidate = candidate && path.normalize(candidate);
    const active = customEntryWatchers.get(directory);
    if (active?.candidate === normalizedCandidate) return;
    disposeCustomEntryWatcher(directory);
    if (!normalizedCandidate) return;

    const watchesInsideDirectory = isInside(directory, normalizedCandidate);
    const base = watchesInsideDirectory ? directory : path.dirname(normalizedCandidate);
    const literalPath = watchesInsideDirectory ? path.relative(directory, normalizedCandidate).split(path.sep).join("/") : path.basename(normalizedCandidate);
    const pattern = escapeGlobPattern(literalPath);
    const watcher = workspace.createFileSystemWatcher(new RelativePattern(base, pattern));
    const inspectCandidate = (uri: { fsPath: string }) => {
      if (path.normalize(uri.fsPath) !== normalizedCandidate) return;
      if (inspectDirectory(directory)) signalDetected();
    };
    const watcherSubscriptions = [watcher, watcher.onDidCreate(inspectCandidate), watcher.onDidChange(inspectCandidate), watcher.onDidDelete(inspectCandidate)];
    customEntryWatchers.set(directory, { candidate: normalizedCandidate, subscriptions: watcherSubscriptions });
  };

  const watchDirectory = (directory: string) => {
    const normalizedDirectory = path.normalize(directory);
    if (directoryWatchers.has(normalizedDirectory)) return;

    const inspect = () => {
      if (inspectDirectory(normalizedDirectory)) signalDetected();
    };
    const rootWatcher = workspace.createFileSystemWatcher(new RelativePattern(normalizedDirectory, "{package.json,index.css}"));
    const sourceWatcher = workspace.createFileSystemWatcher(new RelativePattern(path.join(normalizedDirectory, "src"), "index.css"));
    const watcherSubscriptions = [rootWatcher, sourceWatcher, rootWatcher.onDidCreate(inspect), rootWatcher.onDidChange(inspect), rootWatcher.onDidDelete(inspect), sourceWatcher.onDidCreate(inspect), sourceWatcher.onDidChange(inspect), sourceWatcher.onDidDelete(inspect)];
    directoryWatchers.set(normalizedDirectory, watcherSubscriptions);
  };

  const pruneDirectoryWatchers = (roots: readonly string[]) => {
    const neededDirectories = new Set(roots.map((root) => path.normalize(root)));
    for (const directories of documentDirectories.values()) {
      for (const directory of directories) neededDirectories.add(directory);
    }
    for (const directory of [...directoryWatchers.keys()]) {
      if (!neededDirectories.has(directory)) disposeDirectoryWatcher(directory);
    }
  };

  const inspectDirectory = (directory: string): boolean => {
    watchDirectory(directory);
    try {
      const customEntry = getCustomEntryCandidate(directory);
      syncCustomEntryWatcher(directory, customEntry);
      return findTeacssEntry(directory, { customEntry }) !== undefined;
    } catch {
      // Entry parsing/loading failures belong to the language server's existing
      // diagnostics path. Fail open so the lightweight gate never hides them.
      return true;
    }
  };

  const inspectDocument = (document: TextDocument, roots: readonly string[], inspect: (directory: string) => boolean = inspectDirectory): boolean => {
    const documentKey = document.uri.toString();
    const boundary = documentBoundary(document, roots);
    if (!boundary) {
      documentDirectories.delete(documentKey);
      return false;
    }

    const inspectedDirectories = new Set<string>();
    let directory = path.dirname(document.uri.fsPath);
    while (isInside(boundary, directory)) {
      const normalizedDirectory = path.normalize(directory);
      inspectedDirectories.add(normalizedDirectory);
      if (inspect(normalizedDirectory)) {
        documentDirectories.set(documentKey, inspectedDirectories);
        return true;
      }
      if (directory === boundary) break;
      directory = path.dirname(directory);
    }
    documentDirectories.set(documentKey, inspectedDirectories);
    return false;
  };

  const probe = (): boolean => {
    if (disposed) return false;
    if (configuredRootExists()) return true;

    const roots = workspaceRoots();
    const inspectedDirectories = new Map<string, boolean>();
    const inspectOnce = (directory: string) => {
      const normalizedDirectory = path.normalize(directory);
      const cached = inspectedDirectories.get(normalizedDirectory);
      if (cached !== undefined) return cached;
      const result = inspectDirectory(normalizedDirectory);
      inspectedDirectories.set(normalizedDirectory, result);
      return result;
    };
    for (const root of roots) {
      if (inspectOnce(root)) return true;
    }
    for (const document of workspace.textDocuments) {
      if (inspectDocument(document, roots, inspectOnce)) return true;
    }
    pruneDirectoryWatchers(roots);
    return false;
  };

  subscriptions.push(
    workspace.onDidOpenTextDocument((document) => {
      const roots = workspaceRoots();
      const detected = inspectDocument(document, roots);
      pruneDirectoryWatchers(roots);
      if (detected) signalDetected();
    }),
    workspace.onDidCloseTextDocument((document) => {
      documentDirectories.delete(document.uri.toString());
      pruneDirectoryWatchers(workspaceRoots());
    }),
    workspace.onDidChangeWorkspaceFolders(() => {
      const roots = workspaceRoots();
      documentDirectories.clear();
      pruneDirectoryWatchers(roots);
      if (probe()) signalDetected();
    }),
    workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("teacss.root") && probe()) signalDetected();
    }),
  );

  return {
    probe,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const subscription of subscriptions) subscription.dispose();
      for (const directory of [...directoryWatchers.keys()]) disposeDirectoryWatcher(directory);
      for (const directory of [...customEntryWatchers.keys()]) disposeCustomEntryWatcher(directory);
      documentDirectories.clear();
    },
  };
}
