import path from "node:path";
import { type Disposable, RelativePattern, type TextDocument, workspace } from "vscode";
import { DOCUMENT_LANGUAGES } from "./document-languages";
import { findTeacssEntry, getCustomEntryCandidate } from "./entry-detection";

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

  const syncCustomEntryWatcher = (directory: string, candidate: string | undefined) => {
    const normalizedCandidate = candidate && path.normalize(candidate);
    const active = customEntryWatchers.get(directory);
    if (active?.candidate === normalizedCandidate) return;
    disposeCustomEntryWatcher(directory);
    if (!normalizedCandidate) return;

    const watchesInsideDirectory = isInside(directory, normalizedCandidate);
    const base = watchesInsideDirectory ? directory : path.dirname(normalizedCandidate);
    const pattern = watchesInsideDirectory ? path.relative(directory, normalizedCandidate).split(path.sep).join("/") : path.basename(normalizedCandidate);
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

  const inspectDirectory = (directory: string): boolean => {
    watchDirectory(directory);
    try {
      syncCustomEntryWatcher(directory, getCustomEntryCandidate(directory));
      return findTeacssEntry(directory) !== undefined;
    } catch {
      // Entry parsing/loading failures belong to the language server's existing
      // diagnostics path. Fail open so the lightweight gate never hides them.
      return true;
    }
  };

  const inspectDocument = (document: TextDocument, roots: readonly string[]): boolean => {
    const boundary = documentBoundary(document, roots);
    if (!boundary) return false;

    let directory = path.dirname(document.uri.fsPath);
    while (isInside(boundary, directory)) {
      if (inspectDirectory(directory)) return true;
      if (directory === boundary) break;
      directory = path.dirname(directory);
    }
    return false;
  };

  const probe = (): boolean => {
    if (disposed) return false;
    if (configuredRootExists()) return true;

    const roots = workspaceRoots();
    for (const root of roots) {
      if (inspectDirectory(root)) return true;
    }
    for (const document of workspace.textDocuments) {
      if (inspectDocument(document, roots)) return true;
    }
    return false;
  };

  subscriptions.push(
    workspace.onDidOpenTextDocument((document) => {
      if (inspectDocument(document, workspaceRoots())) signalDetected();
    }),
    workspace.onDidChangeWorkspaceFolders(() => {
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
      for (const watchers of directoryWatchers.values()) {
        for (const watcher of watchers) watcher.dispose();
      }
      directoryWatchers.clear();
      for (const directory of [...customEntryWatchers.keys()]) disposeCustomEntryWatcher(directory);
    },
  };
}
