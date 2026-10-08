import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const baseline = JSON.parse(readFileSync(".storybook/navigation-baseline.json", "utf8"));
const input = process.argv[2];
const index = input ? await (await fetch(new URL("index.json", input))).json() : JSON.parse(readFileSync("storybook-static/index.json", "utf8"));
const entries = Object.values(index.entries).map(({ id, type, title, name }) => [id, type, title, name]);
const sorted = (rows) => rows.slice().sort((a, b) => a[0].localeCompare(b[0], "en"));
assert.deepEqual(sorted(entries), sorted(baseline.entries), "Storybook navigation changed: IDs, names, titles and leaf types must stay stable.");
console.log(`Navigation verified: ${entries.length} unchanged leaves against ${baseline.commit}.`);
