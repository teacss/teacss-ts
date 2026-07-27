#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { utimesSync } from "node:fs";

const result = spawnSync("bunx", ["nx", "run-many", "--target", "build", "--exclude", "@example/*", "--outputStyle", "static", ...process.argv.slice(2)], { stdio: "inherit" });
if (result.status !== 0) process.exit(result.status ?? 1);

// Package builds replace their dist directories. A running Storybook can see a
// preset entry disappear during that window and keeps the failed CSS transform
// until the source entry changes. Refresh the entry only after every package is
// available again so the existing dev server rebuilds against complete output.
const now = new Date();
utimesSync("index.css", now, now);

console.log("\n✓ workspace packages built in dependency order");
