import { describe, expect, it } from "bun:test";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  assertRepresentativeCalibrationManifest,
  buildRepresentativeCalibrationManifest,
  DEFAULT_REPRESENTATIVE_CALIBRATION_PATH,
  loadRepresentativeCalibrationManifest,
  REPRESENTATIVE_TOOLING_SOURCE_PATHS,
  serializeRepresentativeCalibrationManifest,
  syncRepresentativeCalibrationManifest,
} from "./representative-calibration.mjs";

describe("representative repository calibration", () => {
  it("reproduces the frozen catalog evidence from authored Storybook and example sources", async () => {
    const current = await buildRepresentativeCalibrationManifest();
    const frozen = await loadRepresentativeCalibrationManifest();

    expect(serializeRepresentativeCalibrationManifest(current)).toEqual(serializeRepresentativeCalibrationManifest(frozen));
    expect(current.id).toEqual("representative-observed-v1");
    expect(current.extraction.match).toEqual("generated catalog token or parsed modifier body");
    expect(current.statistics.storybook.files).toEqual(125);
    expect(current.statistics.storybook.catalogExactOccurrences).toEqual(9_200);
    expect(current.statistics.examples.files).toEqual(16);
    expect(current.statistics.examples.catalogExactOccurrences).toEqual(80);
    expect(current.tokenCounts["gap:2x"].storybook).toEqual(248);
    expect(current.tokenCounts["gap:2x"].examples).toEqual(0);
    expect(current.tokenCounts["gap:2x"].total).toEqual(248);
    expect(current.calibrationSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(current.source.sourceSha256).toMatch(/^[a-f0-9]{64}$/);
  });

  it("rejects tampered evidence and stale frozen files", async () => {
    const manifest = await buildRepresentativeCalibrationManifest();
    const tampered = structuredClone(manifest);
    tampered.statistics.storybook.conditionedOccurrences++;

    expect(() => assertRepresentativeCalibrationManifest(tampered)).toThrow("calibrationSha256");

    const directory = await mkdtemp(join(tmpdir(), "teacss-representative-calibration-"));
    const manifestPath = join(directory, "representative-observed-v1.json");
    try {
      await writeFile(manifestPath, "{}\n");
      await expect(syncRepresentativeCalibrationManifest({ manifestPath })).rejects.toThrow("stale");

      const written = await syncRepresentativeCalibrationManifest({ manifestPath, write: true });
      const validated = await syncRepresentativeCalibrationManifest({ manifestPath });
      expect(written.mode).toEqual("write");
      expect(validated.mode).toEqual("validate");
      expect(await readFile(manifestPath, "utf8")).toEqual(serializeRepresentativeCalibrationManifest(manifest));
    } finally {
      await rm(directory, { force: true, recursive: true });
    }
  });

  it("uses the documented frozen manifest path", () => {
    expect(DEFAULT_REPRESENTATIVE_CALIBRATION_PATH.endsWith("bench/corpora/representative-observed-v1.json")).toEqual(true);
  });

  it("hashes the complete extractor and modifier-parser runtime source closure", () => {
    expect(REPRESENTATIVE_TOOLING_SOURCE_PATHS).toEqual(["packages-engine/core/src/extractors/split.ts", "packages-engine/core/src/group.ts", "packages-engine/core/src/token.ts", "packages-engine/core/src/utils/escape.ts", "packages-engine/core/src/utils/helpers.ts", "packages-engine/core/src/utils/source.ts"]);
  });
});
