import { expect, it } from "bun:test";
import { fileURLToPath } from "node:url";

it("merges large preset content filters without exceeding Node's argument limit", async () => {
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
      import { resolveConfig } from "data:text/javascript;base64,${source}";
      try {
        const include = /\\.tsx$/;
        const exclude = /\\.test\\.tsx$/;
        const presets = Array.from({ length: 140000 }, (_, index) => ({
          name: "content-" + index,
          content: { pipeline: { include: "src/**", exclude: ["vendor/**"] } },
        }));
        const config = await resolveConfig({
          presets,
          content: { pipeline: { include: [include, "src/**"], exclude } },
        });
        console.log(JSON.stringify({
          include: config.content.pipeline.include.map(String),
          exclude: config.content.pipeline.exclude.map(String),
          includeIdentity: config.content.pipeline.include[1] === include,
          excludeIdentity: config.content.pipeline.exclude[1] === exclude,
        }));
      } catch (error) {
        console.error(error.name + ": " + error.message);
        process.exitCode = 1;
      }
      `,
    ]),
    stdout: "pipe",
    stderr: "pipe",
  });
  const [output, errors, exitCode] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited]);

  expect(errors).toEqual("");
  expect(exitCode).toEqual(0);
  expect(JSON.parse(output)).toEqual({
    include: ["src/**", String(/\.tsx$/)],
    exclude: ["vendor/**", String(/\.test\.tsx$/)],
    includeIdentity: true,
    excludeIdentity: true,
  });
}, 30_000);
