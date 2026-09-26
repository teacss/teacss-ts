import { expect, it } from "bun:test";
import { type ChildProcess, spawn } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { ensureFreshBuild } from "../../../scripts/test-build-cache";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
const extension = join(here, "..", "dist", "extension.js");
const server = join(here, "..", "dist", "server.mjs");

function buildExtension() {
  const command = ["bun", "run", "--filter", "@teacss/vscode", "build"];
  const inputs = [
    join(here, "server.ts"),
    join(here, "extension.ts"),
    join(here, "client-runtime.ts"),
    join(here, "project-gate.ts"),
    join(here, "entry-detection.ts"),
    join(here, "highlight.ts"),
    join(here, "document-languages.ts"),
    join(here, "..", "package.json"),
    join(here, "..", "tsdown.config.mts"),
    join(repoRoot, "packages-integrations", "language-server", "src"),
    join(repoRoot, "packages-integrations", "language-server", "package.json"),
    join(repoRoot, "packages-integrations", "language-service", "src"),
    join(repoRoot, "packages-engine", "autocomplete", "src"),
    join(repoRoot, "packages-engine", "config", "src"),
    join(repoRoot, "packages-engine", "core", "src"),
    join(repoRoot, "packages-engine", "runtime", "src"),
    join(repoRoot, "packages-presets", "preset-standard", "src"),
    join(repoRoot, "packages-engine", "rule-helpers", "src"),
  ];
  for (const output of [extension, server]) {
    ensureFreshBuild({
      command,
      cwd: repoRoot,
      output,
      inputs,
      missingMessage: `[server.test] ${output} missing after \`bun run --filter @teacss/vscode build\``,
    });
  }
}

buildExtension();

it("keeps the production bundles lean without dropping the side-effect server entry", () => {
  const languageServerManifest = JSON.parse(readFileSync(join(repoRoot, "packages-integrations", "language-server", "package.json"), "utf8"));
  const extensionBytes = statSync(extension).size;
  const clientBytes = readdirSync(join(here, "..", "dist"))
    .filter((file) => file.endsWith(".js"))
    .reduce((total, file) => total + statSync(join(here, "..", "dist", file)).size, 0);
  const serverBytes = readdirSync(join(here, "..", "dist"))
    .filter((file) => file.endsWith(".mjs"))
    .reduce((total, file) => total + statSync(join(here, "..", "dist", file)).size, 0);

  expect(languageServerManifest.sideEffects).toEqual(["./dist/server.js"]);
  expect(extensionBytes < 15_000).toEqual(true);
  expect(clientBytes < 500_000).toEqual(true);
  // Includes the lazy-loaded Jiti/Babel transformer required by local presets.
  expect(serverBytes < 2_600_000).toEqual(true);
});

/** Minimal LSP-over-stdio client: send `messages`, resolve a map of response id → message. */
function lspSession(child: ChildProcess, send: (api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void, wantIds: number[], ready: (responses: Map<number, any>) => boolean = () => true): Promise<Map<number, any>> {
  return new Promise((resolve, reject) => {
    const out = new Map<number, any>();
    let settled = false;
    let buf = Buffer.alloc(0);
    const stdin = child.stdin!;
    const frame = (msg: unknown) => {
      const json = Buffer.from(JSON.stringify(msg), "utf8");
      stdin.write(`Content-Length: ${json.length}\r\n\r\n`);
      stdin.write(json);
    };
    const api = {
      request: (id: number, method: string, params: unknown) => frame({ jsonrpc: "2.0", id, method, params }),
      notify: (method: string, params: unknown) => frame({ jsonrpc: "2.0", method, params }),
    };
    const maybeResolve = () => {
      if (settled) return;
      if (wantIds.every((id) => out.has(id)) && ready(out)) {
        settled = true;
        resolve(out);
      }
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
        if (typeof msg.id === "number") {
          out.set(msg.id, msg);
          maybeResolve();
        }
      }
    });
    child.on("error", reject);
    send(api);
  });
}

it("the bundled server speaks LSP: capabilities + semantic tokens", async () => {
  // Inside the repo tree so the entry's explicit preset-standard module resolves
  // from the hoisted node_modules (the bundled server no longer ships it).
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "server-"));
  const configuredRoot = join(dir, "configured");
  mkdirSync(configuredRoot);
  writeFileSync(join(configuredRoot, "index.css"), '@presets "@teacss/preset-standard";\n@teacss;\n'); // CSS entry with a preset
  const file = join(configuredRoot, "index.html");
  const code = '<div class="p:4 bg-color:red-500"></div>\n';
  writeFileSync(file, code);
  const uri = pathToFileURL(file).href;

  const child = spawn("node", [server, "--stdio"], { stdio: ["pipe", "pipe", "ignore"] });
  const semanticRequestIds: number[] = [];
  let nextRequestId = 2;
  let semanticRetryTimer: ReturnType<typeof setInterval> | undefined;
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", {
          processId: process.pid,
          rootUri: null,
          workspaceFolders: null,
          initializationOptions: { root: configuredRoot },
          capabilities: {},
        });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        const requestSemanticTokens = () => {
          const id = nextRequestId++;
          semanticRequestIds.push(id);
          api.request(id, "textDocument/semanticTokens/full", { textDocument: { uri } });
        };
        requestSemanticTokens();
        semanticRetryTimer = setInterval(requestSemanticTokens, 50);
      },
      [1],
      (responses) => semanticRequestIds.some((id) => ((responses.get(id)?.result?.data ?? []) as number[]).length > 0),
    );
    clearInterval(semanticRetryTimer);

    const caps = responses.get(1).result.capabilities;
    expect(caps.hoverProvider).toBeTruthy();
    expect(caps.completionProvider).toBeTruthy();
    expect(caps.colorProvider).toBeTruthy();
    expect(caps.semanticTokensProvider?.legend?.tokenTypes).toContain("property");

    const data: number[] = semanticRequestIds.map((id) => responses.get(id)?.result?.data ?? []).find((item) => item.length > 0) ?? [];
    expect(data.length).toBeGreaterThan(0); // 5 ints per token
  } finally {
    clearInterval(semanticRetryTimer);
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 20000);

it("loads local JavaScript and TypeScript presets from the built extension without installed dependencies", async () => {
  const stage = mkdtempSync(join(tmpdir(), "teacss-extension-build-"));
  cpSync(join(here, "..", "dist"), join(stage, "dist"), { recursive: true });
  cpSync(join(here, "..", "package.json"), join(stage, "package.json"));
  const project = mkdtempSync(join(tmpdir(), "teacss-extension-presets-"));
  const rootUri = pathToFileURL(project).href;
  const uri = pathToFileURL(join(project, "index.html")).href;
  const code = '<div class="p:4 m:2"></div>\n';
  writeFileSync(join(project, "index.css"), '@presets "./preset.ts";\n@presets "./preset.mjs";\n@teacss;\n');
  writeFileSync(join(project, "spacing.ts"), 'export const spacing: string = "1rem";\n');
  writeFileSync(join(project, "preset.ts"), 'import { spacing } from "./spacing.ts";\nexport default () => ({ name: "local-typescript", rules: [["p:4", { padding: spacing }]] });\n');
  writeFileSync(join(project, "preset.mjs"), 'const margin = await Promise.resolve("0.5rem");\nexport default () => ({ name: "local-javascript", rules: [["m:2", { margin }]] });\n');
  writeFileSync(join(project, "index.html"), code);

  const child = spawn("node", [join(stage, "dist", "server.mjs"), "--stdio"], { cwd: project, stdio: ["pipe", "pipe", "ignore"] });
  try {
    const responses = await lspSession(
      child,
      (api) => {
        api.request(1, "initialize", { processId: process.pid, rootUri, workspaceFolders: [{ uri: rootUri, name: "local-presets" }], capabilities: {} });
        api.notify("initialized", {});
        api.notify("textDocument/didOpen", { textDocument: { uri, languageId: "html", version: 1, text: code } });
        api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } });
        api.request(3, "teacss/projectStatus", { uri });
      },
      [1, 2, 3],
    );
    const status = responses.get(3).result;
    expect(status?.presets).toEqual(["local-typescript", "local-javascript"]);
    expect(status?.rules).toEqual(2);
    expect(status?.matchedCount).toEqual(2);
    expect(responses.get(2).result.data.length > 0).toEqual(true);
  } finally {
    child.kill();
    rmSync(stage, { recursive: true, force: true });
    rmSync(project, { recursive: true, force: true });
  }
}, 15000);
