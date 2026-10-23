import { expect, it } from "bun:test";
import { fileURLToPath } from "node:url";

it("stringifies large shortcut compositions without exceeding Node's argument limit", async () => {
  // Bundle current source, rather than relying on a possibly stale dist build.
  const build = await Bun.build({
    entrypoints: [fileURLToPath(new URL("../src/index.ts", import.meta.url))],
    target: "node",
    minify: true,
  });
  expect(build.success).toEqual(true);
  const source = Buffer.from(await build.outputs[0].text()).toString("base64");
  const child = Bun.spawn(["node", "--input-type=module"], {
    stdin: new Blob([
      `
      import { createGenerator } from "data:text/javascript;base64,${source}";
      try {
      const generator = await createGenerator({ details: false });
      const parent = ["combined", "combined", [], new Set()];
      const context = generator.makeContext("combined", parent);
      const entry = { value: { color: "red" }, handles: [] };
      const result = await generator.stringifyShortcuts(parent, context, Array(140000).fill(entry));
      console.log(JSON.stringify({
        count: result.length,
        body: result[0][2],
        inlinePriority: result[0][0] === Infinity,
        sort: result[0][4].sort,
      }));
      } catch (error) {
        console.error(error.name + ": " + error.message);
        process.exitCode = 1;
      }
      `,
    ]),
    stdout: "pipe",
    stderr: "pipe",
    env: { ...process.env, TEACSS_ENGINE: "ts" },
  });
  const [output, errors, exitCode] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);

  expect(errors).toEqual("");
  expect(exitCode).toEqual(0);
  expect(JSON.parse(output)).toEqual({ count: 1, body: "color:red;", inlinePriority: true, sort: 0 });
});
