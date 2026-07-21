import { syncRepresentativePairSourceManifest } from "./representative-pair-source.mjs";

const arguments_ = process.argv.slice(2);
const unknown = arguments_.filter((argument) => argument !== "--write");
if (unknown.length > 0) throw new Error(`Unknown representative pair source generator arguments: ${unknown.join(", ")}`);

const write = arguments_.includes("--write");
const { manifest, mode } = await syncRepresentativePairSourceManifest({ write });
console.log(`representative pair source ${mode === "write" ? "written" : "valid"}: ${manifest.statistics.pairs} pairs, ${manifest.statistics.coverageFloorPairs} coverage-floor pages, ${manifest.statistics.observedEligibleTokens} observed eligible tokens`);
