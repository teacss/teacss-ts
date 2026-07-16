import { syncSemanticCorpusManifest } from "./semantic-corpus.mjs";

const arguments_ = process.argv.slice(2);
const unknown = arguments_.filter((argument) => argument !== "--write");
if (unknown.length > 0) throw new Error(`Unknown semantic corpus generator arguments: ${unknown.join(", ")}`);

const write = arguments_.includes("--write");
const { manifest, mode } = await syncSemanticCorpusManifest({ write });
console.log(`semantic corpus ${mode === "write" ? "written" : "valid"}: ${manifest.statistics.pairs} pairs, ${manifest.statistics.pages} pages, ${manifest.statistics.categories} categories`);
