import { afterEach, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { presetStandard } from "@teacss/preset-standard";
import { createLogger, createServer, type Plugin } from "vite";
import { pluginTeacss } from "./index";

const roots: string[] = [];
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true, force: true });
});

function projectRoot() {
  const base = join(import.meta.dir, ".tmp");
  mkdirSync(base, { recursive: true });
  const root = mkdtempSync(join(base, "dev-restart-"));
  roots.push(root);
  writeFileSync(join(root, "before.tsx"), 'export const before = "p:4";\n');
  return root;
}

/** Counts the plugin's live invalidation bindings, which a real close must release. */
function countBindings(plugins: Plugin[]) {
  const ctx = (plugins[1] as any).api.getContext();
  const onInvalidate = ctx.onInvalidate.bind(ctx);
  let active = 0;
  ctx.onInvalidate = (listener: () => void) => {
    active++;
    const dispose = onInvalidate(listener);
    let disposed = false;
    return () => {
      if (disposed) return;
      disposed = true;
      active--;
      dispose();
    };
  };
  return () => active;
}

const FAILURES = ["none", "configResolved", "configureServer"] as const;

for (const mode of ["middleware", "listening"] as const) {
  for (const failure of FAILURES) {
    const title = failure === "none" ? "a restart" : `a restart that fails because a later plugin's ${failure} throws`;
    it(`keeps generated CSS updating on the ${mode} server after ${title}, and a real close releases the plugin`, async () => {
      const root = projectRoot();
      let calls = 0;
      const later: Plugin =
        failure === "none"
          ? { name: "accepts-restart" }
          : {
              name: "refuses-restart",
              [failure]: () => {
                if (++calls === 2) throw new Error("the second server is refused");
              },
            };
      const errors: string[] = [];
      const plugins = pluginTeacss({ presets: [presetStandard()] });
      const bindings = countBindings(plugins);
      const server = await createServer({
        root,
        configFile: false,
        customLogger: { ...createLogger("silent"), error: (message) => errors.push(message) },
        server: mode === "middleware" ? { middlewareMode: true } : { port: 0, host: "127.0.0.1" },
        optimizeDeps: { noDiscovery: true },
        plugins: [plugins, later],
      });
      let closed = false;
      try {
        if (mode === "listening") await server.listen();
        await server.transformRequest("/before.tsx");
        expect((await server.transformRequest("/__tea.css"))?.code).toContain("p\\\\:4");

        const servesAfterTeaching = async (token: number) => {
          // The entry is in the module graph before the token arrives, so only an invalidation can refresh it.
          await server.transformRequest("/__tea.css");
          writeFileSync(join(root, `taught-${token}.tsx`), `export const taught = "p:${token}";\n`);
          await server.transformRequest(`/taught-${token}.tsx`);
          let code = "";
          for (const deadline = Date.now() + 3000; Date.now() < deadline; await new Promise((resolve) => setTimeout(resolve, 50))) {
            code = (await server.transformRequest("/__tea.css"))?.code ?? "";
            if (code.includes(`p\\\\:${token}`)) break;
          }
          return { taught: code.includes(`p\\\\:${token}`), kept: code.includes("p\\\\:4") };
        };

        await server.restart();
        expect(errors.some((message) => message.includes("server restart failed"))).toBe(failure !== "none");
        expect(await servesAfterTeaching(9)).toEqual({ taught: true, kept: true });

        if (failure !== "none") {
          await server.restart();
          expect(await servesAfterTeaching(11)).toEqual({ taught: true, kept: true });
        }

        await server.close();
        closed = true;
        expect(bindings()).toBe(0);
      } finally {
        if (!closed) await server.close();
      }
    }, 20_000);
  }
}
