import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { commands, type Disposable, type ExtensionContext, type LogOutputChannel, Position, Range, StatusBarAlignment, type StatusBarItem, WorkspaceEdit, window, workspace } from "vscode";
import type { LanguageClient } from "vscode-languageclient/node";
import { createProjectGate, type ProjectGate } from "./project-gate";

let client: LanguageClient | undefined;
let syntaxHighlightDecorations: Disposable | undefined;
let projectGate: ProjectGate | undefined;
let clientRuntime: Promise<typeof import("./client-runtime")> | undefined;
let output: LogOutputChannel | undefined;
let status: StatusBarItem | undefined;
let clientLifecycle: Promise<void> = Promise.resolve();
let deactivating = false;

interface ProjectStatus {
  root: string;
  entry: string | null;
  presets: string[];
  sources: string[];
  rules: number;
  shortcuts: number;
  activeFileCovered: boolean;
  matchedCount: number;
  unmatchedCount: number;
  issues: string[];
}

function projectStatusLines(project: ProjectStatus) {
  return [
    "TeaCSS project status",
    `Root: ${project.root}`,
    `Entry: ${project.entry ?? "not found"}`,
    `Presets: ${project.presets.length ? project.presets.join(", ") : "none"}`,
    `Sources: ${project.sources.length ? project.sources.join(", ") : "implicit build-tool discovery"}`,
    `Active file covered: ${project.activeFileCovered ? "yes" : "no"}`,
    `Matched / unmatched: ${project.matchedCount} / ${project.unmatchedCount}`,
    `Rules / shortcuts: ${project.rules} / ${project.shortcuts}`,
    ...(project.issues.length ? ["Issues:", ...project.issues.map((issue) => `- ${issue}`)] : ["Issues: none"]),
  ];
}

function disposeSyntaxHighlightDecorations(): void {
  syntaxHighlightDecorations?.dispose();
  syntaxHighlightDecorations = undefined;
}

function enqueueClientLifecycle(operation: () => Promise<void>): Promise<void> {
  const result = clientLifecycle.then(operation);
  clientLifecycle = result.catch(() => {});
  return result;
}

async function loadClientRuntime(): Promise<typeof import("./client-runtime")> {
  try {
    return await (clientRuntime ??= import("./client-runtime"));
  } catch (error) {
    clientRuntime = undefined;
    throw error;
  }
}

function requestAutomaticStart(): void {
  void enqueueClientLifecycle(startClient).catch(() => {});
}

export async function activate(context: ExtensionContext): Promise<void> {
  deactivating = false;
  output = window.createOutputChannel("TeaCSS", { log: true });
  context.subscriptions.push(output);

  status = window.createStatusBarItem(StatusBarAlignment.Right, 200);
  status.text = "$(search) TeaCSS";
  status.tooltip = "TeaCSS language server (waiting for a TeaCSS entry)";
  status.command = "teacss.showProjectStatus";
  status.show();
  context.subscriptions.push(status);
  context.subscriptions.push({ dispose: disposeSyntaxHighlightDecorations });

  context.subscriptions.push(
    commands.registerCommand("teacss.reload", async () => {
      await enqueueClientLifecycle(async () => {
        if (!client && projectGate?.probe()) await startClient();
        if (!client) return;
        output?.appendLine("Reloading TeaCSS configuration…");
        await client.sendRequest("teacss/reloadConfig");
        window.showInformationMessage("TeaCSS: configuration reloaded");
      });
    }),
    commands.registerCommand("teacss.restart", async () => {
      if (deactivating) return;
      output?.appendLine("Restarting TeaCSS language server…");
      await enqueueClientLifecycle(async () => {
        await stopClient();
        await startClient();
      });
    }),
    commands.registerCommand("teacss.showProjectStatus", async () => {
      await enqueueClientLifecycle(async () => {
        if (!client && projectGate?.probe()) await startClient();
        const uri = window.activeTextEditor?.document.uri.toString();
        if (!client || !uri) {
          window.showInformationMessage("TeaCSS: no active project document");
          return;
        }

        const project = await client.sendRequest<ProjectStatus | null>("teacss/projectStatus", { uri });
        if (!project) {
          window.showInformationMessage("TeaCSS: no project is active for this file");
          return;
        }

        for (const line of projectStatusLines(project)) output?.appendLine(line);
        if (status) {
          status.text = project.issues.length || project.unmatchedCount ? `$(warning) TeaCSS ${project.unmatchedCount || "!"}` : "$(check) TeaCSS";
          status.tooltip = `TeaCSS entry: ${project.entry ?? "not found"}\nMatched: ${project.matchedCount}\nUnmatched: ${project.unmatchedCount}`;
        }
        const summary = project.issues.length ? `TeaCSS: ${project.issues.length} project issue${project.issues.length === 1 ? "" : "s"}` : `TeaCSS: project ready · ${project.matchedCount} matched · ${project.unmatchedCount} unmatched`;
        window.showInformationMessage(summary);
      });
    }),
    commands.registerCommand("teacss.normalizeClasses", async () => {
      await enqueueClientLifecycle(async () => {
        if (!client && projectGate?.probe()) await startClient();
        const document = window.activeTextEditor?.document;
        if (!client || !document) {
          window.showInformationMessage("TeaCSS: no active project document");
          return;
        }

        const edits = await client.sendRequest<Array<{ range: { start: Position; end: Position }; newText: string }>>("teacss/normalizeClasses", { uri: document.uri.toString() });
        if (!edits.length) {
          window.showInformationMessage("TeaCSS: classes already normalized");
          return;
        }

        const workspaceEdit = new WorkspaceEdit();
        for (const edit of edits) {
          workspaceEdit.replace(document.uri, new Range(new Position(edit.range.start.line, edit.range.start.character), new Position(edit.range.end.line, edit.range.end.character)), edit.newText);
        }
        await workspace.applyEdit(workspaceEdit);
        window.showInformationMessage(`TeaCSS: normalized ${edits.length} class value${edits.length === 1 ? "" : "s"}`);
      });
    }),
  );

  projectGate = createProjectGate(requestAutomaticStart);
  context.subscriptions.push(projectGate);
  if (projectGate.probe()) await enqueueClientLifecycle(startClient);
}

async function startClient(): Promise<void> {
  if (client || deactivating) return;
  if (status) {
    status.text = "$(loading~spin) TeaCSS";
    status.tooltip = "TeaCSS language server (starting)";
  }

  // The build emits `server.mjs` beside `extension.js` in `dist`, so the
  // packaged extension is self-contained.
  const serverModule = join(dirname(fileURLToPath(import.meta.url)), "server.mjs");
  let startingClient: LanguageClient | undefined;
  let clientStarted = false;

  try {
    const runtime = await loadClientRuntime();
    if (client || deactivating) return;
    const root = workspace.getConfiguration("teacss").get<string | string[] | null>("root", null) ?? null;
    startingClient = runtime.createLanguageClient({
      output,
      root,
      serverModule,
      workspaceFolderPaths: workspace.workspaceFolders?.map((folder) => folder.uri.fsPath) ?? [],
    });
    client = startingClient;

    await startingClient.start();
    clientStarted = true;
    disposeSyntaxHighlightDecorations();
    syntaxHighlightDecorations = runtime.activateClientHighlighting(startingClient);
    projectGate?.dispose();
    projectGate = undefined;
    if (status) {
      status.text = "$(check) TeaCSS";
      status.tooltip = "TeaCSS language server (running)";
    }
    output?.appendLine("✅ TeaCSS language server started");
  } catch (error) {
    if (clientStarted) await startingClient?.stop().catch(() => {});
    if (startingClient && client === startingClient) client = undefined;
    if (status) {
      status.text = "$(error) TeaCSS";
      status.tooltip = "TeaCSS language server failed to start";
    }
    output?.appendLine(`⚠️ Failed to start TeaCSS language server: ${String(error)}`);
    throw error;
  }
}

async function stopClient(): Promise<void> {
  disposeSyntaxHighlightDecorations();
  const runningClient = client;
  client = undefined;
  await runningClient?.stop();
}

export async function deactivate(): Promise<void> {
  deactivating = true;
  projectGate?.dispose();
  projectGate = undefined;
  await enqueueClientLifecycle(stopClient);
}
