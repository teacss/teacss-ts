import { expect, it } from "bun:test";
import { chmodSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { normalizePublishBins } from "./prepare-release.mjs";

it("normalizes published executable files to mode 0755", () => {
  const directory = mkdtempSync(join(tmpdir(), "teacss-release-mode-"));
  const executable = join(directory, "teacss");

  try {
    writeFileSync(executable, "#!/usr/bin/env node\n");
    chmodSync(executable, 0o777);

    normalizePublishBins([executable]);

    expect(statSync(executable).mode & 0o777).toEqual(0o755);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
