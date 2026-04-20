#!/usr/bin/env bun

import { runCli } from "./index";

const exitCode = runCli(process.argv.slice(2));

if (exitCode !== 0) {
  process.exit(exitCode);
}
