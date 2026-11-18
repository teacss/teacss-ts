import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { defaultLearningArgs, learningCode, learningCss, withLearningResources } from "@teacss/storybooks/learning";
import { renderStoryNode } from "@teacss/storybooks/testing";
import { storyNameFromExport, toId } from "storybook/internal/csf";
import { loadedStoryContext } from "./story-loaders.mjs";
import { storybookSourceHash } from "./storybook-evidence.mjs";

const baseline = JSON.parse(readFileSync(".storybook/navigation-baseline.json", "utf8"));
const accepted = existsSync(".storybook/acceptance.json") ? JSON.parse(readFileSync(".storybook/acceptance.json", "utf8")) : undefined;
const verifiedIds = new Set(accepted?.sourceHash === storybookSourceHash() && accepted?.passed ? accepted.pages : []);
const iconManifest = JSON.parse(readFileSync("stories/icons/rules.generated/manifest.generated.json", "utf8"));
const rows = [];
for (const file of [...new Bun.Glob("stories/**/*.stories.tsx").scanSync(".")].sort()) {
  const module = await import(pathToFileURL(resolve(file)).href);
  for (const [exportName, value] of Object.entries(module)) {
    if (exportName === "default" || !value || typeof value !== "object") continue;
    const meta = value._tag === "Story" ? value.meta.input : module.default;
    const story = value._tag === "Story" ? { ...meta, ...value.input, parameters: { ...meta.parameters, ...value.input.parameters } } : value;
    if (!meta?.title || !(story.render || story.name || story.args)) continue;
    const id = toId(meta.title, storyNameFromExport(exportName));
    const original = baseline.entries.find((entry) => entry[0] === id);
    if (!original) throw new Error(`Unregistered leaf ${id} in ${file}`);
    const definition = story.parameters?.learning;
    const loaded = await loadedStoryContext(story, story.args);
    const resolved = definition && withLearningResources(definition, loaded.loaded);
    const scenes = Object.entries(resolved?.scenes ?? {}).map(([key, scene]) => {
      const args = defaultLearningArgs(resolved, key);
      const code = learningCode(resolved, args);
      let css = resolved.rules ? learningCss(resolved, args) : undefined;
      if (id.startsWith("icons-")) {
        const collection = meta.title.split("/")[1];
        const entry = iconManifest.collections[collection].entries[args.icon];
        const chunk = JSON.parse(readFileSync(resolve("stories/icons/rules.generated", iconManifest.chunks[entry.chunk].path), "utf8"));
        css = chunk[entry.token];
        if (!css) throw new Error(`Missing icon rule: ${id}/${args.icon}`);
      }
      if (!id.startsWith("icons-") && (!code || css?.includes("Rule unavailable"))) throw new Error(`Missing consumer code or rule: ${id}/${key}`);
      return {
        key,
        defaults: args,
        expected: { code, ...(css === undefined ? {} : { css }), ...(id.startsWith("icons-") ? {} : { preview: renderStoryNode(scene.render(args, resolved)) }), tokens: [...scene.tokens(args)] },
        parameters: Object.fromEntries(Object.entries(scene.parameters ?? {}).map(([key, descriptor]) => [key, { label: descriptor.label, options: descriptor.options }])),
        label: scene.label,
      };
    });
    rows.push({
      id,
      title: original[2],
      name: original[3],
      source: file,
      section: meta.title.split("/")[0],
      spec: id.startsWith("standard-") ? "v03.3" : "v03.4",
      status: verifiedIds.has(id) ? "verified" : "adapted",
      form: scenes.length ? "interactive" : "guide",
      reason: scenes.length ? "Finite examples within the existing leaf" : "Preserved reading path or complete authored comparison without redundant controls",
      defaultArgs: resolved ? defaultLearningArgs(resolved) : {},
      capabilities: story.parameters?.teacssLearning ?? { controls: false, code: false, interactions: false },
      scenes,
      retainedContent: "Original examples and full reference remain in the same leaf",
      verification: verifiedIds.has(id) ? { acceptance: ".storybook/acceptance.json", environments: ["dev", "static"], engines: ["chromium", "firefox", "webkit"] } : null,
    });
  }
}
rows.sort((a, b) => a.id.localeCompare(b.id, "en"));
if (JSON.stringify(rows.map((row) => row.id)) !== JSON.stringify(baseline.entries.map((entry) => entry[0]).sort((a, b) => a.localeCompare(b, "en")))) throw new Error("Coverage must equal the complete navigation index");
const path = ".storybook/coverage.generated.json";
const output = `${JSON.stringify({ baseline: baseline.commit, pages: rows }, null, 2)}\n`;
if (process.argv.includes("--check")) {
  if (readFileSync(path, "utf8") !== output) throw new Error("Stale Storybook coverage manifest");
} else writeFileSync(path, output);
console.log(`Coverage: ${rows.length} leaves, ${rows.reduce((sum, row) => sum + row.scenes.length, 0)} declared scenes.`);
