import { spawn } from "node:child_process";
import { connect } from "node:net";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HOST = "localhost";
const PORT = 3000;
const STORYBOOK_URL = `http://${HOST}:${PORT}/`;

export function isTeaCssStorybookIndex(index) {
  const resetStory = index?.entries?.["standard-bases--reset"];
  return resetStory?.title === "standard/bases" && resetStory?.importPath === "./stories/bases/bases.stories.tsx";
}

export function canConnectToDocsPort({ host = HOST, port = PORT, timeout = 1_000 } = {}) {
  return new Promise((resolveConnection) => {
    const socket = connect({ host, port });
    const finish = (open) => {
      socket.destroy();
      resolveConnection(open);
    };

    socket.setTimeout(timeout);
    socket.once("connect", () => finish(true));
    socket.once("error", () => finish(false));
    socket.once("timeout", () => finish(false));
  });
}

async function fetchStorybookIndex() {
  const response = await fetch(`${STORYBOOK_URL}index.json`, { signal: AbortSignal.timeout(1_500) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

export async function probeDocsServer({ isPortOpen = canConnectToDocsPort, fetchIndex = fetchStorybookIndex } = {}) {
  if (!(await isPortOpen())) return "available";

  try {
    return isTeaCssStorybookIndex(await fetchIndex()) ? "reusable" : "occupied";
  } catch {
    return "occupied";
  }
}

function run(command, args, options = {}) {
  return new Promise((resolveExit) => {
    const child = spawn(command, args, { stdio: "inherit", ...options });
    child.once("error", (error) => {
      console.error(`✖ failed to run ${command}: ${error.message}`);
      resolveExit(1);
    });
    child.once("exit", (code) => resolveExit(code ?? 1));
  });
}

export async function main() {
  const state = await probeDocsServer();
  if (state === "reusable") {
    console.log(`✓ reusing the TeaCSS Storybook already running at ${STORYBOOK_URL}`);
    return 0;
  }
  if (state === "occupied") {
    console.error(`✖ port ${PORT} is occupied by a service that is not the TeaCSS Storybook; leaving it untouched`);
    return 1;
  }

  const buildExit = await run(process.execPath, ["scripts/build.mjs", "--to", "@teacss/rsbuild"]);
  if (buildExit !== 0) return buildExit;

  return run("bunx", ["storybook", "dev", "-h", HOST, "-p", String(PORT), "--no-version-updates"], {
    env: { ...process.env, STORYBOOK_DISABLE_TELEMETRY: "1", NODE_NO_WARNINGS: "1" },
  });
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) process.exitCode = await main();
