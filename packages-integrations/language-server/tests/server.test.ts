import { expect, it } from "bun:test";
import { type ChildProcess, spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
const server = join(here, "..", "dist", "server.js");

function buildServer() {
  ensureFreshBuild({
    command: ["bun", "run", "--filter", "@teacss/language-server", "build"],
    cwd: repoRoot,
    output: server,
    inputs: [
      join(here, "..", "src"),
      join(here, "..", "package.json"),
      join(here, "..", "tsdown.config.mts"),
      join(repoRoot, "packages-integrations", "language-service", "src"),
      join(repoRoot, "packages-engine", "autocomplete", "src"),
      join(repoRoot, "packages-engine", "config", "src"),
      join(repoRoot, "packages-engine", "core", "src"),
      join(repoRoot, "packages-engine", "runtime", "src"),
      join(repoRoot, "packages-presets", "preset-standard", "src"),
      join(repoRoot, "packages-engine", "rule-helpers", "src"),
    ],
    missingMessage: "[server.test] dist/server.js missing after `bun run --filter @teacss/language-server build`",
  });
  if (!existsSync(server)) throw new Error("[server.test] dist/server.js missing");
}

buildServer();

interface LspSessionOptions {
  onServerNotification?: (message: any, api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void;
  onServerRequest?: (message: any, api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void;
  onServerResponse?: (message: any, api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void;
  ready?: (responses: Map<number, any>) => boolean;
  respondToServerRequest?: (message: any) => { delayMs?: number; error?: { code: number; message: string }; result?: unknown; skipResponse?: boolean };
  timeoutMs?: number;
}

function lspSession(child: ChildProcess, send: (api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void, wantIds: number[], options: LspSessionOptions = {}): Promise<Map<number, any>> {
  return new Promise((resolve, reject) => {
    const out = new Map<number, any>();
    let settled = false;
    let buf = Buffer.alloc(0);
    const stdin = child.stdin!;
    const timeout = options.timeoutMs
      ? setTimeout(() => {
          settled = true;
          reject(new Error(`LSP session timed out after ${options.timeoutMs}ms`));
        }, options.timeoutMs)
      : undefined;
    const frame = (msg: unknown) => {
      const json = Buffer.from(JSON.stringify(msg), "utf8");
      stdin.write(`Content-Length: ${json.length}\r\n\r\n`);
      stdin.write(json);
    };
    const maybeResolve = () => {
      if (settled) return;
      if (wantIds.every((id) => out.has(id)) && (options.ready?.(out) ?? true)) {
        settled = true;
        clearTimeout(timeout);
        resolve(out);
      }
    };
    const api = {
      request: (id: number, method: string, params: unknown) => frame({ jsonrpc: "2.0", id, method, params }),
      notify: (method: string, params: unknown) => frame({ jsonrpc: "2.0", method, params }),
    };
    child.stdout!.on("data", (d: Buffer) => {
      buf = Buffer.concat([buf, d]);
      while (true) {
        const i = buf.indexOf("\r\n\r\n");
        if (i < 0) break;
        const m = buf
          .slice(0, i)
          .toString("ascii")
          .match(/Content-Length: (\d+)/);
        if (!m) {
          buf = buf.slice(i + 4);
          continue;
        }
        const len = Number(m[1]);
        const start = i + 4;
        if (buf.length < start + len) break;
        const msg = JSON.parse(buf.slice(start, start + len).toString("utf8"));
        buf = buf.slice(start + len);
        // Answer any server→client request so the server never blocks.
        if (msg.method && msg.id !== undefined) {
          const response = options.respondToServerRequest?.(msg);
          const responseMessage = response?.error ? { jsonrpc: "2.0", id: msg.id, error: response.error } : { jsonrpc: "2.0", id: msg.id, result: response && "result" in response ? response.result : msg.method === "workspace/configuration" ? (msg.params?.items ?? []).map(() => ({})) : null };
          if (!response?.skipResponse) {
            if (response?.delayMs) setTimeout(() => frame(responseMessage), response.delayMs);
            else frame(responseMessage);
          }
          options.onServerRequest?.(msg, api);
          maybeResolve();
          continue;
        }
        if (msg.method) {
          options.onServerNotification?.(msg, api);
          maybeResolve();
          continue;
        }
        if (typeof msg.id === "number") {
          out.set(msg.id, msg);
          options.onServerResponse?.(msg, api);
          maybeResolve();
        }
      }
    });
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(error);
    });
    send(api);
  });
}

it("resolves config from the index.css entry and emits semantic tokens", async () => {
  // Inside the repo tree so the entry's implicit default preset-standard resolves
  // from the hoisted node_modules (the bundled server no longer ships it).
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n'); // CSS entry with a preset
  const file = join(dir, "index.html");
  const code = '<div class="p:4 bg-color:red-500"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  let requestedTokens = false;
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { configuration: true, semanticTokens: { refreshSupport: true } } },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
      },
      [1, 2],
      {
        onServerRequest(message, api) {
          if (message.method !== "workspace/semanticTokens/refresh" || requestedTokens) return;
          requestedTokens = true;
          api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
        },
      },
    );

    expect(responses.get(1).result.capabilities.semanticTokensProvider).toBeTruthy();
    const data: number[] = responses.get(2).result?.data ?? [];
    expect(data.length).toBeGreaterThan(0);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 20000);

it("waits for a slow initial context before serving semantic tokens", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-slow-"));
  writeFileSync(join(dir, "preset.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 300));\nexport default () => ({ name: "slow", rules: [["p:4", { padding: "1rem" }]] });\n');
  writeFileSync(join(dir, "index.css"), '@preset "./preset.mjs";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", { processId: process.pid, rootUri, workspaceFolders: [{ uri: rootUri, name: "demo" }], capabilities: {} });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
      },
      [1, 2],
    );

    expect(((responses.get(2).result?.data ?? []) as number[]).length > 0).toEqual(true);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("applies delayed workspace settings without waiting for watcher registration", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-settings-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let followupTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { configuration: true, didChangeWatchedFiles: { dynamicRegistration: true } } },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
        followupTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 450);
      },
      [1, 2, 3],
      {
        respondToServerRequest(message) {
          if (message.method === "workspace/configuration") return { delayMs: 300, result: [{ syntaxHighlight: false }] };
          if (message.method === "client/registerCapability") return { skipResponse: true };
          return {};
        },
      },
    );

    expect(responses.get(2).result).toEqual({ data: [] });
  } finally {
    clearTimeout(followupTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("waits for a slow initial context before publishing diagnostics", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-diagnostics-"));
  writeFileSync(join(dir, "preset.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 300));\nexport default { name: "slow" };\n');
  const file = join(dir, "index.css");
  const code = '@preset "./preset.mjs";\n@custom { --totally-random: 1; }\n@teacss;\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let diagnostics: unknown[] | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", { processId: process.pid, rootUri, workspaceFolders: [{ uri: rootUri, name: "demo" }], capabilities: {} });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "css", version: 1, text: code } });
      },
      [1],
      {
        onServerNotification(message) {
          if (message.method === "textDocument/publishDiagnostics") diagnostics = message.params.diagnostics;
        },
        ready: () => diagnostics !== undefined,
      },
    );

    expect(diagnostics?.length).toEqual(1);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("republishes diagnostics after a manual config reload", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-reload-diagnostics-"));
  const preset = join(dir, "preset.mjs");
  writeFileSync(preset, 'export default { name: "diagnostics", theme: {} };\n');
  const file = join(dir, "index.css");
  const code = '@preset "./preset.mjs";\n@custom { --totally-random: 1; }\n@teacss;\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let initialDiagnosticCount: number | undefined;
  let reloadedDiagnosticCount: number | undefined;
  let reloadRequested = false;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", { processId: process.pid, rootUri, workspaceFolders: [{ uri: rootUri, name: "demo" }], capabilities: {} });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "css", version: 1, text: code } });
      },
      [1, 2],
      {
        onServerNotification(message, api) {
          if (message.method !== "textDocument/publishDiagnostics") return;
          const count = message.params.diagnostics.length;
          if (!reloadRequested) {
            initialDiagnosticCount = count;
            reloadRequested = true;
            writeFileSync(preset, 'export default { name: "diagnostics", theme: { totally: {} } };\n');
            api.request(2, "teacss/reloadConfig", {});
            return;
          }
          reloadedDiagnosticCount = count;
        },
        ready: () => reloadedDiagnosticCount !== undefined,
        timeoutMs: 3000,
      },
    );

    expect(initialDiagnosticCount).toEqual(1);
    expect(responses.get(2).result).toEqual({ success: true });
    expect(reloadedDiagnosticCount).toEqual(0);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("tracks workspace folders added and removed after initialization", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-workspace-folders-"));
  const workspaceA = join(dir, "a");
  const workspaceB = join(dir, "b");
  mkdirSync(workspaceA, { recursive: true });
  mkdirSync(workspaceB, { recursive: true });
  writeFileSync(join(workspaceA, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  writeFileSync(join(workspaceB, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const workspaceAFile = join(workspaceA, "index.html");
  const workspaceACode = '<div class="m:2"></div>\n';
  writeFileSync(workspaceAFile, workspaceACode);
  const file = join(workspaceB, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const workspaceAFileUri = pathToFileURL(workspaceAFile).href;
  const uri = pathToFileURL(file).href;
  const workspaceAUri = pathToFileURL(workspaceA).href;
  const workspaceBUri = pathToFileURL(workspaceB).href;
  let addTimer: ReturnType<typeof setTimeout> | undefined;
  let removeTimer: ReturnType<typeof setTimeout> | undefined;
  let removeLastTimer: ReturnType<typeof setTimeout> | undefined;
  const watcherSnapshots: any[][] = [];

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: workspaceAUri,
          workspaceFolders: [{ uri: workspaceAUri, name: "a" }],
          capabilities: { workspace: { didChangeWatchedFiles: { dynamicRegistration: true }, workspaceFolders: true } },
          initializationOptions: { root: [] },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri: workspaceAFileUri, languageId: "html", version: 1, text: workspaceACode } });
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "teacss/getMatchedCount", { uri });
      },
      [1, 2, 3, 4, 5],
      {
        onServerRequest(message) {
          if (message.method !== "client/registerCapability") return;
          watcherSnapshots.push(message.params.registrations.flatMap((registration: any) => registration.registerOptions.watchers));
        },
        onServerResponse(message, api) {
          if (message.id === 2) {
            api.notify("workspace/didChangeWorkspaceFolders", {
              event: { added: [{ uri: workspaceBUri, name: "b" }], removed: [] },
            });
            addTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 250);
          }
          if (message.id === 3) {
            api.notify("workspace/didChangeWorkspaceFolders", {
              event: { added: [], removed: [{ uri: workspaceBUri, name: "b" }] },
            });
            removeTimer = setTimeout(() => api.request(4, "teacss/getMatchedCount", { uri }), 250);
          }
          if (message.id === 4) {
            api.notify("workspace/didChangeWorkspaceFolders", {
              event: { added: [], removed: [{ uri: workspaceAUri, name: "a" }] },
            });
            removeLastTimer = setTimeout(() => api.request(5, "teacss/getMatchedCount", { uri: workspaceAFileUri }), 250);
          }
        },
        timeoutMs: 4000,
      },
    );

    expect(responses.get(1).result.capabilities.workspace).toEqual({
      workspaceFolders: { supported: true, changeNotifications: true },
    });
    expect(responses.get(2).result).toEqual({ count: 0 });
    expect(responses.get(3).result).toEqual({ count: 1 });
    expect(responses.get(4).result).toEqual({ count: 0 });
    expect(responses.get(5).result).toEqual({ count: 0 });
    expect(watcherSnapshots.at(-1)?.some((watcher) => watcher.globPattern?.baseUri === workspaceAUri)).toEqual(false);
  } finally {
    clearTimeout(addTimer);
    clearTimeout(removeTimer);
    clearTimeout(removeLastTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("starts the service when an empty client adds its first workspace folder", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-first-workspace-folder-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let addTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: null,
          workspaceFolders: [],
          capabilities: { workspace: { workspaceFolders: true } },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "teacss/getMatchedCount", { uri });
      },
      [1, 2, 3],
      {
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          api.notify("workspace/didChangeWorkspaceFolders", {
            event: { added: [{ uri: rootUri, name: "first" }], removed: [] },
          });
          addTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 250);
        },
        timeoutMs: 3000,
      },
    );

    expect(responses.get(2).result).toEqual({ count: 0 });
    expect(responses.get(3).result).toEqual({ count: 1 });
  } finally {
    clearTimeout(addTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("starts the service when an empty client configures an absolute root", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-first-configured-root-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  let clearTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: null,
          workspaceFolders: [],
          capabilities: { workspace: { configuration: true } },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "teacss/getMatchedCount", { uri });
      },
      [1, 2, 3],
      {
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          api.notify("workspace/didChangeConfiguration", { settings: { teacss: { root: null } } });
          clearTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 250);
        },
        respondToServerRequest(message) {
          if (message.method === "workspace/configuration") return { result: [{ root: dir }] };
          return {};
        },
        timeoutMs: 3000,
      },
    );

    expect(responses.get(2).result).toEqual({ count: 1 });
    expect(responses.get(3).result).toEqual({ count: 0 });
  } finally {
    clearTimeout(clearTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("starts the service when an empty client receives an absolute root change", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-changed-configured-root-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  let followupTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: null,
          workspaceFolders: [],
          capabilities: {},
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "teacss/getMatchedCount", { uri });
      },
      [1, 2, 3],
      {
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          api.notify("workspace/didChangeConfiguration", { settings: { teacss: { root: dir } } });
          followupTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 250);
        },
        timeoutMs: 3000,
      },
    );

    expect(responses.get(2).result).toEqual({ count: 0 });
    expect(responses.get(3).result).toEqual({ count: 1 });
  } finally {
    clearTimeout(followupTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("does not restore a first workspace folder removed while its service loads", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-first-workspace-race-"));
  writeFileSync(join(dir, "preset.mjs"), 'await new Promise((resolve) => setTimeout(resolve, 300));\nexport default { name: "slow", rules: [["p:4", { padding: "1rem" }]] };\n');
  writeFileSync(join(dir, "index.css"), '@preset "./preset.mjs";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let settleTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: null,
          workspaceFolders: [],
          capabilities: { workspace: { workspaceFolders: true } },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "teacss/getMatchedCount", { uri });
      },
      [1, 2, 3],
      {
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          api.notify("workspace/didChangeWorkspaceFolders", {
            event: { added: [{ uri: rootUri, name: "first" }], removed: [] },
          });
          api.notify("workspace/didChangeWorkspaceFolders", {
            event: { added: [], removed: [{ uri: rootUri, name: "first" }] },
          });
          settleTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 900);
        },
        timeoutMs: 3000,
      },
    );

    expect(responses.get(2).result).toEqual({ count: 0 });
    expect(responses.get(3).result).toEqual({ count: 0 });
  } finally {
    clearTimeout(settleTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("settles initialization and safely ignores invalid workspace settings", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-invalid-settings-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let initializationError = "";

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { configuration: true } },
          initializationOptions: 42,
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
      },
      [1, 2],
      {
        onServerNotification(message) {
          if (message.method === "window/logMessage" && message.params.message.includes("Failed to complete initial setup")) initializationError = message.params.message;
        },
        respondToServerRequest(message) {
          if (message.method === "workspace/configuration") return { result: [{ root: 42 }] };
          return {};
        },
      },
    );

    expect(((responses.get(2).result?.data ?? []) as number[]).length > 0).toEqual(true);
    expect(initializationError).toEqual("");
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("serves overlay semantic tokens without replacing the host language provider", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-overlay-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(dir, "index.tsx");
  const code = '<div className="p:4" />\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  let requestedTokens = false;
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: {},
          initializationOptions: { semanticTokens: "overlay" },
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "typescriptreact", version: 1, text: code } });
      },
      [1, 2],
      {
        onServerNotification(message, api) {
          if (message.method !== "teacss/semanticTokens/refresh" || requestedTokens) return;
          requestedTokens = true;
          api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
        },
      },
    );

    expect(responses.get(1).result.capabilities.semanticTokensProvider).toEqual(undefined);
    expect(((responses.get(2).result?.data ?? []) as number[]).length > 0).toEqual(true);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 20000);

it("registers fallback watchers for CSS entry sources before an entry exists", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-watch-"));
  writeFileSync(join(dir, "package.json"), JSON.stringify({ teacss: { entry: "../missing-tea.css" } }));
  const rootUri = pathToFileURL(dir).href;
  const customEntryBaseUri = pathToFileURL(dirname(dir)).href;
  let watcherRegistration: any;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: {
            workspace: {
              configuration: true,
              didChangeWatchedFiles: { dynamicRegistration: true },
            },
          },
        });
        api.notify("initialized", {});
      },
      [1],
      {
        onServerRequest(message) {
          if (message.method === "client/registerCapability") watcherRegistration = message;
        },
        ready: () => !!watcherRegistration,
      },
    );

    const watchers = watcherRegistration.params.registrations.flatMap((registration: any) => registration.registerOptions.watchers);
    expect(watchers.map((watcher: any) => watcher.globPattern)).toEqual(["**/*.css", { baseUri: rootUri, pattern: "**/{package.json,index.css}" }, { baseUri: customEntryBaseUri, pattern: "missing-tea.css" }]);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("re-registers watchers after dynamically discovering a broken nested config", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-watch-broken-nested-"));
  const nested = join(dir, "packages", "app");
  const missingPreset = join(nested, "missing.mjs");
  const file = join(nested, "src", "App.tsx");
  const code = '<div className="p:4" />\n';
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  writeFileSync(join(nested, "index.css"), '@preset "./missing.mjs";\n@teacss;\n');
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  const missingPresetBaseUri = pathToFileURL(nested).href;
  const watcherSnapshots: any[][] = [];
  let discoveryRequested = false;
  let followupTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { didChangeWatchedFiles: { dynamicRegistration: true } } },
        });
        api.notify("initialized", {});
      },
      [1, 2, 3],
      {
        onServerRequest(message, api) {
          if (message.method !== "client/registerCapability") return;
          watcherSnapshots.push(message.params.registrations.flatMap((registration: any) => registration.registerOptions.watchers));
          if (discoveryRequested) return;
          discoveryRequested = true;
          api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "typescriptreact", version: 1, text: code } });
          api.request(2, "teacss/getMatchedCount", { uri });
        },
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          followupTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri }), 250);
        },
        timeoutMs: 3000,
      },
    );

    expect(responses.get(2).result).toEqual({ count: 1 });
    expect(watcherSnapshots.length >= 2).toEqual(true);
    expect(watcherSnapshots.at(-1)?.some((watcher) => watcher.globPattern?.baseUri === missingPresetBaseUri && watcher.globPattern?.pattern === "missing.mjs")).toEqual(true);
    expect(existsSync(missingPreset)).toEqual(false);
  } finally {
    clearTimeout(followupTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("filters unrelated CSS changes before fallback config reload work", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-watch-filter-"));
  const stylesheet = join(dir, "component.css");
  writeFileSync(stylesheet, ".component { color: red; }\n");
  const rootUri = pathToFileURL(dir).href;
  let refreshRequests = 0;
  let followupTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: {
            workspace: {
              didChangeWatchedFiles: { dynamicRegistration: true },
              semanticTokens: { refreshSupport: true },
            },
          },
        });
        api.notify("initialized", {});
      },
      [1, 2],
      {
        onServerRequest(message, api) {
          if (message.method === "client/registerCapability" && !followupTimer) {
            api.notify("workspace/didChangeWatchedFiles", { changes: [{ uri: pathToFileURL(stylesheet).href, type: 2 }] });
            followupTimer = setTimeout(() => api.request(2, "teacss/getMatchedCount", { uri: pathToFileURL(stylesheet).href }), 650);
          }
          if (message.method === "workspace/semanticTokens/refresh") refreshRequests++;
        },
        timeoutMs: 2000,
      },
    );

    expect(refreshRequests).toEqual(1);
  } finally {
    clearTimeout(followupTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("switches an open document when a watched nested custom entry is created", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-watch-nested-"));
  const nested = join(dir, "packages", "app");
  const nestedEntry = join(nested, "styles", "tea.css");
  const file = join(nested, "src", "App.tsx");
  const code = '<div className="p:4" />\n';
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  writeFileSync(join(nested, "package.json"), JSON.stringify({ teacss: { entry: "styles/tea.css" } }));
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  const nestedUri = pathToFileURL(nested).href;
  let watcherRegistration: any;
  let nestedEntryCreated = false;
  let requestedAfterReload = false;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: {
            workspace: {
              didChangeWatchedFiles: { dynamicRegistration: true },
              semanticTokens: { refreshSupport: true },
            },
          },
        });
        api.notify("initialized", {});
      },
      [1, 2, 3],
      {
        onServerRequest(message, api) {
          if (message.method === "client/registerCapability" && !watcherRegistration) {
            watcherRegistration = message;
            api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "typescriptreact", version: 1, text: code } });
            api.request(2, "teacss/getMatchedCount", { uri });
          }
          if (message.method === "workspace/semanticTokens/refresh" && nestedEntryCreated && !requestedAfterReload) {
            requestedAfterReload = true;
            api.request(3, "teacss/getMatchedCount", { uri });
          }
        },
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          mkdirSync(dirname(nestedEntry), { recursive: true });
          writeFileSync(nestedEntry, "@teacss;\n");
          nestedEntryCreated = true;
          api.notify("workspace/didChangeWatchedFiles", { changes: [{ uri: pathToFileURL(nestedEntry).href, type: 1 }] });
        },
        timeoutMs: 3000,
      },
    );

    const watchers = watcherRegistration.params.registrations.flatMap((registration: any) => registration.registerOptions.watchers);
    expect(watchers.find((watcher: any) => watcher.globPattern?.pattern === "styles/tea.css")?.globPattern).toEqual({
      baseUri: nestedUri,
      pattern: "styles/tea.css",
    });
    expect(watchers.some((watcher: any) => watcher.globPattern === "**/*.css")).toEqual(false);
    expect(responses.get(2).result).toEqual({ count: 1 });
    expect(responses.get(3).result).toEqual({ count: 0 });
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("asks semantic-token clients to refresh after initialization and a manual config reload", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-refresh-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const rootUri = pathToFileURL(dir).href;
  let refreshRequests = 0;
  let reloadRequested = false;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { semanticTokens: { refreshSupport: true } } },
        });
        api.notify("initialized", {});
      },
      [1, 2],
      {
        onServerRequest(message, api) {
          if (message.method !== "workspace/semanticTokens/refresh") return;
          refreshRequests++;
          if (!reloadRequested) {
            reloadRequested = true;
            api.request(2, "teacss/reloadConfig", {});
          }
        },
        ready: () => refreshRequests === 2,
      },
    );

    expect(responses.get(2).result).toEqual({ success: true });
    expect(refreshRequests).toEqual(2);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("replaces config-source watchers after a manual config reload changes the entry", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-manual-reload-watch-"));
  const manifest = join(dir, "package.json");
  const firstEntry = join(dir, "a.css");
  const secondEntry = join(dir, "b.css");
  writeFileSync(manifest, JSON.stringify({ teacss: { entry: "a.css" } }));
  writeFileSync(firstEntry, '@preset "@teacss/preset-standard";\n@teacss;\n');
  writeFileSync(secondEntry, '@preset "@teacss/preset-standard";\n@teacss;\n');
  const rootUri = pathToFileURL(dir).href;
  const registrations: any[] = [];
  let followupTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { didChangeWatchedFiles: { dynamicRegistration: true } } },
        });
        api.notify("initialized", {});
      },
      [1, 2, 3],
      {
        onServerRequest(message, api) {
          if (message.method !== "client/registerCapability") return;
          registrations.push(message);
          if (registrations.length !== 1) return;
          writeFileSync(manifest, JSON.stringify({ teacss: { entry: "b.css" } }));
          api.request(2, "teacss/reloadConfig", {});
        },
        onServerResponse(message, api) {
          if (message.id !== 2) return;
          followupTimer = setTimeout(() => api.request(3, "teacss/getMatchedCount", { uri: pathToFileURL(firstEntry).href }), 250);
        },
        timeoutMs: 3000,
      },
    );

    const registeredPatterns = registrations.map((message) => message.params.registrations.flatMap((registration: any) => registration.registerOptions.watchers).map((watcher: any) => watcher.globPattern));
    expect(responses.get(2).result).toEqual({ success: true });
    expect(registeredPatterns.length).toEqual(2);
    expect(registeredPatterns[0]?.some((pattern: any) => pattern.pattern === "a.css")).toEqual(true);
    expect(registeredPatterns[1]?.some((pattern: any) => pattern.pattern === "b.css")).toEqual(true);
    expect(registeredPatterns[1]?.some((pattern: any) => pattern.pattern === "a.css")).toEqual(false);
  } finally {
    clearTimeout(followupTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("does not refresh semantic tokens for completion-only settings", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-settings-refresh-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const rootUri = pathToFileURL(dir).href;
  let refreshRequests = 0;
  let syntaxChangeSent = false;
  let syntaxChangeTimer: ReturnType<typeof setTimeout> | undefined;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { semanticTokens: { refreshSupport: true } } },
        });
        api.notify("initialized", {});
      },
      [1, 2],
      {
        onServerRequest(message, api) {
          if (message.method !== "workspace/semanticTokens/refresh") return;
          refreshRequests++;
          if (refreshRequests === 1) {
            api.notify("workspace/didChangeConfiguration", { settings: { teacss: { autocomplete: { maxItems: 50 } } } });
            syntaxChangeTimer = setTimeout(() => {
              syntaxChangeSent = true;
              api.notify("workspace/didChangeConfiguration", { settings: { teacss: { syntaxHighlight: false } } });
            }, 150);
          } else if (syntaxChangeSent) {
            api.request(2, "teacss/getMatchedCount", { uri: rootUri });
          }
        },
        ready: () => syntaxChangeSent && refreshRequests === 2,
        timeoutMs: 2000,
      },
    );

    expect(refreshRequests).toEqual(2);
  } finally {
    clearTimeout(syntaxChangeTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("refreshes semantic tokens when a nested context loads on demand", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-context-refresh-"));
  const nested = join(dir, "packages", "app");
  mkdirSync(nested, { recursive: true });
  writeFileSync(join(nested, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n');
  const file = join(nested, "index.html");
  const code = '<div class="p:4"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;
  const rootUri = pathToFileURL(dir).href;
  let refreshRequests = 0;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: { workspace: { semanticTokens: { refreshSupport: true } } },
        });
        api.notify("initialized", {});
      },
      [1, 2],
      {
        onServerRequest(message, api) {
          if (message.method !== "workspace/semanticTokens/refresh") return;
          refreshRequests++;
          if (refreshRequests !== 1) return;
          api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
          api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
        },
        ready: () => refreshRequests === 2,
        timeoutMs: 2000,
      },
    );

    expect(((responses.get(2).result?.data ?? []) as number[]).length > 0).toEqual(true);
    expect(refreshRequests).toEqual(2);
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);

it("refreshes semantic tokens when watcher replacement fails after a config reload", async () => {
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "ls-watch-refresh-"));
  const entry = join(dir, "index.css");
  const rootUri = pathToFileURL(dir).href;
  let registrations = 0;
  let refreshRequests = 0;
  let watcherReplacementFailed = false;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  try {
    await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri,
          workspaceFolders: [{ uri: rootUri, name: "demo" }],
          capabilities: {
            workspace: {
              configuration: true,
              didChangeWatchedFiles: { dynamicRegistration: true },
              semanticTokens: { refreshSupport: true },
            },
          },
        });
        api.notify("initialized", {});
      },
      [1],
      {
        respondToServerRequest(message) {
          if (message.method !== "client/registerCapability") return {};
          registrations++;
          if (registrations === 2) {
            watcherReplacementFailed = true;
            return { error: { code: -32_603, message: "watcher registration rejected" } };
          }
          return {};
        },
        onServerRequest(message, api) {
          if (message.method === "client/registerCapability" && registrations === 1) {
            writeFileSync(entry, '@preset "@teacss/preset-standard";\n@teacss;\n');
            api.notify("workspace/didChangeWatchedFiles", { changes: [{ uri: pathToFileURL(entry).href, type: 1 }] });
          }
          if (message.method === "workspace/semanticTokens/refresh") refreshRequests++;
        },
        ready: () => watcherReplacementFailed && refreshRequests === 2,
      },
    );

    expect({ registrations, refreshRequests }).toEqual({ registrations: 2, refreshRequests: 2 });
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 10000);
