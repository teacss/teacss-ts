import { cpSync, mkdirSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// `jiti` is kept external from the server bundle (it lazy-loads its own transform
// by a relative path that breaks when inlined). Copy the real, dependency-free
// package into dist/node_modules/jiti so the forked server resolves it via normal
// Node module lookup — keeping the .vsix self-contained.
const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const jitiPkg = dirname(require.resolve("jiti/package.json"));
const dest = join(here, "..", "dist", "node_modules", "jiti");

rmSync(dest, { recursive: true, force: true });
mkdirSync(dirname(dest), { recursive: true });
cpSync(jitiPkg, dest, { recursive: true, dereference: true });

console.log(`Copied jiti → ${dest}`);
