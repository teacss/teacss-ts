import { syncRepresentativeCalibrationManifest } from "./representative-calibration.mjs";

const arguments_ = process.argv.slice(2);
const unknown = arguments_.filter((argument) => argument !== "--write");
if (unknown.length > 0) throw new Error(`Unknown representative calibration arguments: ${unknown.join(", ")}`);

const write = arguments_.includes("--write");
const { manifest, mode } = await syncRepresentativeCalibrationManifest({ write });
console.log(
  `representative calibration ${mode === "write" ? "written" : "valid"}: ${manifest.statistics.storybook.catalogExactOccurrences} Storybook exact, ${manifest.statistics.examples.catalogExactOccurrences} example exact, ${manifest.statistics.observedEligibleTokens}/${manifest.statistics.eligibleTokens} eligible tokens observed`,
);
