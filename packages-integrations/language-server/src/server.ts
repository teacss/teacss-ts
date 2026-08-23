import process from "node:process";
import type { ServerSettings } from "@teacss/language-service";
import { clearAllCache, clearDocumentCache, resolveWorkspaceRoots, semanticTokensLegend, TeacssLanguageService, uriToFsPath } from "@teacss/language-service";
import { createConnection, DidChangeWatchedFilesNotification, ProposedFeatures, TextDocumentSyncKind, TextDocuments, WatchKind } from "vscode-languageserver/node";
import { TextDocument } from "vscode-languageserver-textdocument";
import type { Diagnostic } from "vscode-languageserver-types";
import { registerCodeActions } from "./capabilities/codeActions";
import { registerColorProvider } from "./capabilities/colorProvider";
import { registerCompletion } from "./capabilities/completion";
import { registerHover } from "./capabilities/hover";
import { registerReferences } from "./capabilities/references";
import { registerSemanticTokens } from "./capabilities/semanticTokens";
import { type ConfigSourceWatcher, createConfigSourceWatchers, createConfigWatcherUpdater, shouldReloadConfigSources } from "./config-watcher";
import { createDiagnosticPublisher } from "./diagnostic-publisher";
import { registerProcessErrorMonitor } from "./process-errors";
import { initializeSettings, normalizeInitializationOptions, normalizeSettings, type WorkspaceInitializationOptions } from "./settings";
import { haveWorkspaceRootsChanged, readWorkspaceConfiguration, semanticTokenSettingsChanged } from "./workspace-configuration";

const connection = createConnection(ProposedFeatures.all);
const documents = new TextDocuments(TextDocument);

interface WorkspaceContextState {
  rootPath?: string;
  fileDir?: string;
  folderPaths: string[];
}

let settings: ServerSettings = initializeSettings();
let service: TeacssLanguageService | undefined;
let hasWatchedFilesCapability = false;
let hasConfigurationCapability = false;
let hasWorkspaceFoldersCapability = false;
let hasSemanticTokensRefreshCapability = false;
let usesSemanticTokenOverlay = false;
let serverInitialized = false;
let managedContextChanges = 0;
let resolveInitialSetup: (() => void) | undefined;
const initialSetupReady = new Promise<void>((resolve) => {
  resolveInitialSetup = resolve;
});
const configSourceWatchKind = WatchKind.Create | WatchKind.Change | WatchKind.Delete;
const fallbackConfigSourceWatchers = [{ globPattern: "**/*.css", kind: configSourceWatchKind }];
const workspaceContext: WorkspaceContextState = {
  folderPaths: [],
};

function mergeSettings(input: unknown) {
  settings = normalizeSettings(settings, input);
}

function resolveConfiguredRoots(root: string | string[] | undefined): string[] {
  return resolveWorkspaceRoots(root, {
    workspaceRootPath: workspaceContext.rootPath,
    workspaceFileDir: workspaceContext.fileDir,
    workspaceFolderPaths: workspaceContext.folderPaths,
  });
}

function hasConfiguredRoots(root: string | string[] | undefined): boolean {
  return typeof root === "string" ? root.length > 0 : Array.isArray(root) && root.some(Boolean);
}

async function applyConfiguredRoots() {
  if (!service) return;

  await runManagedContextChange(() => service!.contextManager.setRoots(resolveConfiguredRoots(settings.root)));
}

async function runManagedContextChange<T>(operation: () => Promise<T>): Promise<T> {
  managedContextChanges++;
  try {
    return await operation();
  } finally {
    managedContextChanges--;
  }
}

function updateWorkspaceContext(rootUri: string | null | undefined, workspaceFolders: { uri: string }[] | null | undefined, initializationOptions: WorkspaceInitializationOptions | undefined) {
  workspaceContext.rootPath = rootUri ? uriToFsPath(rootUri) : undefined;
  workspaceContext.fileDir = initializationOptions?.workspaceFileDir;
  workspaceContext.folderPaths = initializationOptions?.workspaceFolderPaths || workspaceFolders?.map((folder) => uriToFsPath(folder.uri)) || [];
}

function createService(rootPath = workspaceContext.rootPath): TeacssLanguageService | undefined {
  if (!rootPath) return;

  const logger = {
    log: (message: string) => connection.console.log(message),
    warn: (message: string) => connection.console.warn(message),
  };
  const nextService = new TeacssLanguageService({
    rootPath,
    folderPaths: resolveConfiguredRoots(settings.root),
    logger,
    getSettings,
  });
  service = nextService;

  // The service self-manages autocomplete-cache invalidation; the server only
  // needs to refresh editor state when a context changes outside a server-owned
  // reload/root operation.
  const handleContextChange = () => {
    if (managedContextChanges) return;
    void updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
    void refreshSemanticTokens();
    void refreshOpenDiagnostics();
  };
  const handleConfigSourcesChange = () => {
    if (managedContextChanges) return;
    void updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
  };
  nextService.events.on("reload", handleConfigSourcesChange);
  nextService.events.on("contextLoaded", handleContextChange);
  nextService.events.on("contextReload", handleContextChange);
  nextService.events.on("contextUnload", handleContextChange);
  nextService.events.on("unload", handleContextChange);
  return nextService;
}

async function createServiceForConfiguredRoots(roots: string[]) {
  if (service || !roots[0]) return;
  await createService(roots[0])?.ready;
}

function getConfigSourceFiles(): string[] {
  return service?.contextManager.configSources ?? [];
}

function getConfigRoots(): string[] {
  return Array.from(new Set([...resolveConfiguredRoots(settings.root), ...(service?.contextManager.contextsMap.keys() ?? [])]));
}

function getConfigSourceWatchers(): ConfigSourceWatcher[] {
  const sourceFiles = getConfigSourceFiles();
  const configRoots = getConfigRoots();
  const preciseWatchers = createConfigSourceWatchers(sourceFiles, configRoots, configSourceWatchKind);
  return sourceFiles.length ? preciseWatchers : [...fallbackConfigSourceWatchers, ...preciseWatchers];
}

const configWatcherUpdater = createConfigWatcherUpdater(async (watchers) => {
  return connection.client.register(DidChangeWatchedFilesNotification.type, {
    watchers: [...watchers],
  });
});

async function updateConfigWatchers(): Promise<void> {
  if (!hasWatchedFilesCapability || !serverInitialized || !service) return;
  await configWatcherUpdater.update(getConfigSourceWatchers());
}

function reportServerError(action: string, error: unknown) {
  connection.console.error(`[teacss] ${action}: ${error instanceof Error ? error.message : String(error)}`);
}

async function refreshSemanticTokens(): Promise<void> {
  if (!serverInitialized) return;
  if (usesSemanticTokenOverlay) {
    await connection.sendNotification("teacss/semanticTokens/refresh").catch((error) => reportServerError("Failed to refresh semantic token decorations", error));
  } else if (hasSemanticTokensRefreshCapability) {
    await connection.languages.semanticTokens.refresh().catch((error) => reportServerError("Failed to refresh semantic tokens", error));
  }
}

const diagnosticPublisher = createDiagnosticPublisher<TextDocument, Diagnostic>({
  async getDiagnostics(document) {
    await waitForInitialSetup();
    return (await service?.getDiagnostics(document)) ?? [];
  },
  sendDiagnostics(uri, diagnostics) {
    return connection.sendDiagnostics({ uri, diagnostics: [...diagnostics] });
  },
  reportError(uri, error) {
    reportServerError(`Failed to publish diagnostics for ${uri}`, error);
  },
});

registerProcessErrorMonitor(process, (message) => connection.console.error(message));

function getSettings() {
  return settings;
}

function getService() {
  return service;
}

function waitForInitialSetup() {
  return initialSetupReady;
}

connection.onInitialize((params) => {
  hasWatchedFilesCapability = !!params.capabilities.workspace?.didChangeWatchedFiles?.dynamicRegistration;
  hasConfigurationCapability = !!params.capabilities.workspace?.configuration;
  hasWorkspaceFoldersCapability = !!params.capabilities.workspace?.workspaceFolders;
  hasSemanticTokensRefreshCapability = !!params.capabilities.workspace?.semanticTokens?.refreshSupport;
  const initializationOptions = normalizeInitializationOptions(params.initializationOptions);
  usesSemanticTokenOverlay = initializationOptions?.semanticTokens === "overlay";
  if ("root" in initializationOptions) {
    mergeSettings({ root: initializationOptions.root });
  }

  const workspaceFolders = params.workspaceFolders;
  const rootUri = workspaceFolders?.[0]?.uri || params.rootUri;
  updateWorkspaceContext(rootUri, workspaceFolders, initializationOptions);
  const configuredRoot = !rootUri ? resolveConfiguredRoots(settings.root)[0] : undefined;
  if (rootUri) createService();
  else if (configuredRoot) createService(configuredRoot);

  // Register all LSP capabilities (thin adapters over the language service).
  registerCodeActions(connection, documents, getService, waitForInitialSetup);
  registerCompletion(connection, documents, getService, waitForInitialSetup);
  registerHover(connection, documents, getService, waitForInitialSetup);
  registerColorProvider(connection, documents, getService, waitForInitialSetup);
  registerReferences(connection, documents, getService, waitForInitialSetup);
  registerSemanticTokens(connection, documents, getService, waitForInitialSetup);

  return {
    capabilities: {
      textDocumentSync: TextDocumentSyncKind.Incremental,
      completionProvider: {
        resolveProvider: true,
        triggerCharacters: ["-", ":", " ", '"', "'"],
      },
      hoverProvider: true,
      codeActionProvider: true,
      referencesProvider: true,
      colorProvider: true,
      ...(usesSemanticTokenOverlay ? {} : { semanticTokensProvider: { legend: semanticTokensLegend, full: true } }),
      ...(hasWorkspaceFoldersCapability ? { workspace: { workspaceFolders: { supported: true, changeNotifications: true } } } : {}),
    },
  };
});

connection.onInitialized(async () => {
  if (hasWorkspaceFoldersCapability) {
    connection.workspace.onDidChangeWorkspaceFolders((event) => {
      void handleWorkspaceFoldersChange(event).catch((error) => reportServerError("Failed to update workspace folders", error));
    });
  }

  try {
    const initialSettings = await readWorkspaceConfiguration(
      hasConfigurationCapability,
      () => connection.workspace.getConfiguration("teacss"),
      (error) => reportServerError("Failed to read workspace configuration", error),
    );
    if (initialSettings !== undefined) mergeSettings(initialSettings);

    await createServiceForConfiguredRoots(resolveConfiguredRoots(settings.root));
    if (service) {
      await service.ready;
      await applyConfiguredRoots();
    }
  } catch (error) {
    reportServerError("Failed to complete initial setup", error);
  } finally {
    serverInitialized = true;
    resolveInitialSetup?.();
    resolveInitialSetup = undefined;
  }

  connection.console.log("✅ TeaCSS Language Server initialized");
  await updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
  await refreshSemanticTokens();
});

let configReloadTimer: ReturnType<typeof setTimeout> | undefined;

connection.onDidChangeWatchedFiles((change) => {
  if (!shouldReloadConfigSources(change.changes, getConfigSourceFiles(), getConfigRoots())) return;
  clearTimeout(configReloadTimer);
  configReloadTimer = setTimeout(() => {
    void reloadConfigSources().catch((error) => reportServerError("Failed to reload config sources", error));
  }, 500);
});

async function reloadConfigSources() {
  await waitForInitialSetup();
  if (!service) return;
  connection.console.log("🔄 Config source changed, reloading TeaCSS...");
  clearAllCache();
  await runManagedContextChange(() => service!.contextManager.reload());
  connection.console.log("🔵 Reloaded.");
  await updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
  await refreshSemanticTokens();
  await refreshOpenDiagnostics();
}

connection.onDidChangeConfiguration(async (change) => {
  await waitForInitialSetup();
  const nextSettings = change.settings?.teacss;
  if (nextSettings !== undefined) {
    const previousSettings = settings;
    const previousRoots = resolveConfiguredRoots(previousSettings.root);
    mergeSettings(nextSettings);
    const nextRoots = resolveConfiguredRoots(settings.root);
    const rootsChanged = haveWorkspaceRootsChanged(previousRoots, nextRoots);

    if (rootsChanged) {
      await createServiceForConfiguredRoots(nextRoots);
      if (service) await runManagedContextChange(() => service!.contextManager.setRoots(nextRoots));
      await updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
      await refreshOpenDiagnostics();
    }
    if (!rootsChanged && previousSettings.unmatchedDiagnostics !== settings.unmatchedDiagnostics) await refreshOpenDiagnostics();
    if (rootsChanged || semanticTokenSettingsChanged(previousSettings, settings)) {
      await refreshSemanticTokens();
    }
  }
});

async function handleReloadConfig() {
  await waitForInitialSetup();
  if (service) {
    // Clear all document caches before reloading
    clearAllCache();
    await runManagedContextChange(() => service!.contextManager.reload());
    await updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
    await refreshSemanticTokens();
    await refreshOpenDiagnostics();
    return { success: true };
  }
  return { success: false };
}

async function handleGetMatchedCount(params: { uri: string }) {
  await waitForInitialSetup();
  if (!service) return { count: 0 };

  const doc = documents.get(params.uri);
  if (!doc) return { count: 0 };

  const id = uriToFsPath(params.uri);
  const code = doc.getText();
  const ctx = await service.contextManager.resolveClosestContext(code, id);
  if (!ctx) return { count: 0 };

  const result = await ctx.generator.generate(code, { id, preflights: false, safelist: false, minify: true });
  return { count: result.matched.size };
}

async function handleGetMatchedPositions(params: { uri: string }) {
  await waitForInitialSetup();
  if (!service) return { positions: [] };

  const doc = documents.get(params.uri);
  if (!doc) return { positions: [] };

  const matched = await service.getMatchedPositions(doc);
  return {
    positions: matched.map((m) => ({
      start: doc.positionAt(m.start),
      end: doc.positionAt(m.end),
      className: m.text,
    })),
  };
}

async function handleProjectStatus(params: { uri?: string }) {
  await waitForInitialSetup();
  if (!service) return null;
  const doc = params.uri ? documents.get(params.uri) : documents.all()[0];
  if (!doc) return null;
  return service.getProjectStatus(doc);
}

async function handleNormalizeClasses(params: { uri: string }) {
  await waitForInitialSetup();
  if (!service) return [];
  const doc = documents.get(params.uri);
  return doc ? service.getClassNameEdits(doc) : [];
}

// Custom requests under the `teacss/*` namespace.
connection.onRequest("teacss/reloadConfig", handleReloadConfig);
connection.onRequest("teacss/getMatchedCount", handleGetMatchedCount);
connection.onRequest("teacss/getMatchedPositions", handleGetMatchedPositions);
connection.onRequest("teacss/projectStatus", handleProjectStatus);
connection.onRequest("teacss/normalizeClasses", handleNormalizeClasses);

/** Compute + push entry and confirmed-token diagnostics for a document. */
async function publishDiagnostics(doc: TextDocument) {
  if (!service) return;
  await diagnosticPublisher.publish(doc);
}

async function refreshOpenDiagnostics() {
  await Promise.all(documents.all().map((document) => publishDiagnostics(document)));
}

async function handleWorkspaceFoldersChange(event: { added: { uri: string }[]; removed: { uri: string }[] }) {
  await waitForInitialSetup();

  const removedPaths = new Set(event.removed.map((folder) => uriToFsPath(folder.uri)));
  const nextFolderPaths = workspaceContext.folderPaths.filter((folderPath) => !removedPaths.has(folderPath));
  for (const folder of event.added) {
    const folderPath = uriToFsPath(folder.uri);
    if (!nextFolderPaths.includes(folderPath)) nextFolderPaths.push(folderPath);
  }

  workspaceContext.folderPaths = nextFolderPaths;
  workspaceContext.rootPath = nextFolderPaths[0];
  if (!service && workspaceContext.rootPath) {
    createService();
    await getService()?.ready;
  }
  if (!service) return;

  clearAllCache();
  const nextRoots = hasConfiguredRoots(settings.root) ? resolveConfiguredRoots(settings.root) : workspaceContext.folderPaths;
  await runManagedContextChange(() => service!.contextManager.setRoots(nextRoots));
  await updateConfigWatchers().catch((error) => reportServerError("Failed to update config watchers", error));
  await refreshSemanticTokens();
  await refreshOpenDiagnostics();
}

documents.onDidChangeContent((change) => {
  clearDocumentCache(uriToFsPath(change.document.uri));
  void publishDiagnostics(change.document);
});

documents.onDidClose((event) => {
  const file = uriToFsPath(event.document.uri);
  clearDocumentCache(file);
  service?.contextManager.releaseDocument(file);
  diagnosticPublisher.invalidate(event.document.uri);
  connection.sendDiagnostics({ uri: event.document.uri, diagnostics: [] });
});

documents.listen(connection);
connection.listen();
