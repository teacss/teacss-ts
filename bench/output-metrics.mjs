import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { parse, walk } from "css-tree";

const OUTPUT_TYPES = ["css", "html", "js", "other"];

function outputType(path) {
  const extension = extname(path).toLowerCase();
  if (extension === ".css") return "css";
  if (extension === ".html") return "html";
  if (extension === ".js" || extension === ".mjs") return "js";
  return "other";
}

async function listFiles(root, directory = root) {
  const entries = await readdir(directory, { withFileTypes: true });
  const paths = [];
  for (const entry of entries.toSorted((left, right) => left.name.localeCompare(right.name))) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) paths.push(...(await listFiles(root, path)));
    else if (entry.isFile()) paths.push(path);
  }
  return paths;
}

export function decodeCssIdentifier(value) {
  return value.replace(/\\([\dA-Fa-f]{1,6}[\t\n\f\r ]?|[\S\s])/gu, (_match, escaped) => {
    if (escaped.length === 1) return escaped;
    const codePoint = Number.parseInt(escaped.trim(), 16);
    if (codePoint === 0 || codePoint > 0x10ffff || (codePoint >= 0xd800 && codePoint <= 0xdfff)) return "�";
    return String.fromCodePoint(codePoint);
  });
}

function emptySizeSummary() {
  return { brotliBytes: 0, fileCount: 0, gzipBytes: 0, rawBytes: 0 };
}

function addFile(summary, file) {
  summary.brotliBytes += file.brotliBytes;
  summary.fileCount += 1;
  summary.gzipBytes += file.gzipBytes;
  summary.rawBytes += file.rawBytes;
}

export async function collectOutputMetrics(root, { includeClassSelectors = true, includeCssSources = false } = {}) {
  const paths = await listFiles(root);
  const files = [];
  const cssSources = [];
  const outputHash = createHash("sha256");
  const byType = Object.fromEntries(OUTPUT_TYPES.map((type) => [type, emptySizeSummary()]));
  const total = emptySizeSummary();

  for (const absolutePath of paths) {
    const content = await readFile(absolutePath);
    const type = outputType(absolutePath);
    const path = relative(root, absolutePath);
    outputHash.update(path).update("\0").update(content).update("\0");
    const file = {
      brotliBytes: brotliCompressSync(content).byteLength,
      gzipBytes: gzipSync(content, { level: 9 }).byteLength,
      path,
      rawBytes: content.byteLength,
      sha256: createHash("sha256").update(content).digest("hex"),
      type,
    };
    files.push(file);
    addFile(byType[type], file);
    addFile(total, file);
    if (type === "css") cssSources.push(content.toString("utf8"));
  }

  let declarationCount = 0;
  let ruleCount = 0;
  const classSelectors = new Set();
  for (const source of cssSources) {
    const ast = parse(source, { context: "stylesheet" });
    walk(ast, (node) => {
      if (node.type === "Rule") ruleCount += 1;
      if (node.type === "Declaration") declarationCount += 1;
      if (node.type === "ClassSelector") classSelectors.add(decodeCssIdentifier(node.name));
    });
  }

  const selectorList = [...classSelectors].toSorted();
  return {
    byType,
    css: {
      classSelectorCount: selectorList.length,
      classSelectorSha256: createHash("sha256").update(JSON.stringify(selectorList)).digest("hex"),
      ...(includeClassSelectors ? { classSelectors: selectorList } : {}),
      declarationCount,
      ruleCount,
      sha256: createHash("sha256").update(cssSources.join("\0")).digest("hex"),
      ...(includeCssSources ? { sources: cssSources } : {}),
    },
    files,
    sha256: outputHash.digest("hex"),
    total,
  };
}
