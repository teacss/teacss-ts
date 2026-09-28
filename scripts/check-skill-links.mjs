#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

function markdownFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = join(directory, entry.name);
    return entry.isDirectory() ? markdownFiles(file) : /\.mdx?$/.test(entry.name) ? [file] : [];
  });
}

function proseLines(source) {
  let fence;
  return source.split("\n").map((line) => {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (marker) {
      if (!fence) fence = marker[1];
      else if (marker[1][0] === fence[0] && marker[1].length >= fence.length && line.slice(marker[0].length).trim() === "") fence = undefined;
      return "";
    }
    return fence ? "" : line;
  });
}

// The published references use ATX headings. Match their Markdown heading IDs,
// including code spans, Unicode text, and the suffix for repeated headings.
function headingAnchors(source) {
  const anchors = new Set();
  for (const line of proseLines(source)) {
    const heading = line.match(/^ {0,3}#{1,6}\s+(.+?)\s*#*\s*$/)?.[1];
    if (!heading) continue;
    const slug = heading
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/<[^>]*>/g, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, "")
      .replace(/ /g, "-");
    let anchor = slug;
    for (let index = 1; anchors.has(anchor); index++) anchor = `${slug}-${index}`;
    anchors.add(anchor);
  }
  return anchors;
}

/** Check relative file links and heading fragments throughout the published Skills. */
export function checkSkillLinks(directory) {
  const errors = [];
  const anchorCache = new Map();
  for (const file of markdownFiles(directory)) {
    const prose = proseLines(readFileSync(file, "utf8")).join("\n");
    for (const match of prose.matchAll(/\[[^\]]*\]\((<[^>]+>|[^)\s]+)(?:\s+["'][^)]*)?\)/g)) {
      const target = match[1].replace(/^<|>$/g, "");
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(target)) continue;
      const label = `${relative(directory, file)}: ${target}`;
      let pathname;
      let fragment;
      try {
        pathname = decodeURIComponent(target.split(/[?#]/)[0]);
        fragment = decodeURIComponent(target.includes("#") ? target.slice(target.indexOf("#") + 1) : "");
      } catch {
        errors.push(`${label} (invalid URL encoding)`);
        continue;
      }
      const destination = pathname ? resolve(dirname(file), pathname) : file;
      const local = relative(directory, destination);
      if (local === ".." || local.startsWith("../") || isAbsolute(local)) {
        errors.push(`${label} (outside Skills)`);
      } else if (!existsSync(destination) || !statSync(destination).isFile()) {
        errors.push(`${label} (missing file)`);
      } else if (fragment) {
        let anchors = anchorCache.get(destination);
        if (!anchors) {
          anchors = headingAnchors(readFileSync(destination, "utf8"));
          anchorCache.set(destination, anchors);
        }
        if (!anchors.has(fragment)) errors.push(`${label} (missing heading)`);
      }
    }
  }
  return errors;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const errors = checkSkillLinks(resolve(dirname(fileURLToPath(import.meta.url)), "../skills"));
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exitCode = 1;
  } else console.log("✓ published Skills links and heading anchors resolve");
}
