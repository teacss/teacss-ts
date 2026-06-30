import { expect, it } from "bun:test";
import { type ChildProcess, spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..", "..", "..");
const server = join(here, "..", "dist", "server.mjs");

function ensureBuiltServer() {
  if (existsSync(server)) return;

  const result = spawnSync("bun", ["run", "--filter", "@teacss/vscode", "build"], { cwd: repoRoot, stdio: "inherit" });
  if (result.status !== 0 || !existsSync(server)) throw new Error("[server.test] dist/server.mjs missing after `bun run --filter @teacss/vscode build`");
}

ensureBuiltServer();

/** Minimal LSP-over-stdio client: send `messages`, resolve a map of response id → message. */
function lspSession(child: ChildProcess, send: (api: { request: (id: number, method: string, params: unknown) => void; notify: (method: string, params: unknown) => void }) => void, wantIds: number[]): Promise<Map<number, any>> {
  return new Promise((resolve, reject) => {
    const out = new Map<number, any>();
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
        if (typeof msg.id === "number" && wantIds.includes(msg.id)) {
          out.set(msg.id, msg);
          if (wantIds.every((id) => out.has(id))) resolve(out);
        }
      }
    });
    child.on("error", reject);
    send(api);
  });
}

it("the bundled server speaks LSP: capabilities + semantic tokens", async () => {
  // Inside the repo tree so the entry's implicit default preset-standard resolves
  // from the hoisted node_modules (the bundled server no longer ships it).
  const tmpBase = join(here, ".tmp");
  mkdirSync(tmpBase, { recursive: true });
  const dir = mkdtempSync(join(tmpBase, "server-"));
  writeFileSync(join(dir, "index.css"), '@preset "@teacss/preset-standard";\n@teacss;\n'); // CSS entry with a preset
  const file = join(dir, "index.html");
  const code = '<div class="p:4 bg-color:red-500"></div>\n';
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
        setTimeout(() => api.request(2, "textDocument/semanticTokens/full", { textDocument: { uri } }), 2500);
      },
      [1, 2],
    );

    const caps = responses.get(1).result.capabilities;
    expect(caps.hoverProvider).toBeTruthy();
    expect(caps.completionProvider).toBeTruthy();
    expect(caps.colorProvider).toBeTruthy();
    expect(caps.semanticTokensProvider?.legend?.tokenTypes).toContain("property");

    const data: number[] = responses.get(2).result?.data ?? [];
    expect(data.length).toBeGreaterThan(0); // 5 ints per token
  } finally {
    child.kill();
    rmSync(dir, { recursive: true, force: true });
  }
}, 20000);
