import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join, relative } from "node:path";

const PROPERTIES_DIR = join(import.meta.dir, "../skills/teacss/references/properties");
const INDEX_PATH = join(PROPERTIES_DIR, "index.md");
const check = process.argv.includes("--check");

function propertyReference(path) {
  const source = readFileSync(path, "utf8");
  const property = source.match(/^# `([^`]+)`$/m)?.[1];
  if (!property) {
    throw new Error(`Missing property heading in ${relative(process.cwd(), path)}`);
  }

  // A page may carry more than one table, so skip every header row — the line a
  // `| --- |` separator follows — rather than the single literal `Form`. That
  // let `transition.md`'s second table publish its `Shortcut` header as if it
  // were a TeaCSS form, in an index that calls itself authoritative for names.
  const lines = source.split("\n");
  const forms = lines
    .filter((line, index) => line.startsWith("| ") && !line.startsWith("| ---") && !(lines[index + 1] ?? "").startsWith("| ---"))
    .map((line) => line.match(/^\| (.*?) \|/)?.[1] ?? "")
    .filter(Boolean);

  if (!forms.length) {
    throw new Error(`Missing accepted forms in ${relative(process.cwd(), path)}`);
  }

  return {
    file: basename(path),
    forms: [...new Set(forms)].join(", "),
    property,
  };
}

export function createPropertyIndex() {
  const references = readdirSync(PROPERTIES_DIR)
    .filter((name) => name.endsWith(".md") && name !== "index.md")
    .map((name) => propertyReference(join(PROPERTIES_DIR, name)))
    .sort((left, right) => left.property.localeCompare(right.property));

  return [
    "# Standard Property Reference",
    "",
    "Each file documents one CSS property or Standard composite with its TeaCSS prefixes, verified value forms, safe examples, and non-default behavior. Prefixes that write the same CSS property may still accept different values. These files are authoritative for built-in names and open value forms: do not infer an unlisted named value, and use arbitrary or variable forms only when the table lists them.",
    "",
    "A `Tier: advanced` note marks an uncommon or easy-to-misuse CSS feature. `Tier: experimental` marks a feature whose browser support may be incomplete; confirm support for the application's target browsers before using it.",
    "",
    "| CSS property or feature | TeaCSS forms |",
    "| --- | --- |",
    ...references.map(({ file, forms, property }) => `| [\`${property}\`](${file}) | ${forms} |`),
    "",
  ].join("\n");
}

if (import.meta.main) {
  const expected = createPropertyIndex();
  const current = existsSync(INDEX_PATH) ? readFileSync(INDEX_PATH, "utf8") : "";

  if (check && current !== expected) {
    console.error(`✖ ${relative(process.cwd(), INDEX_PATH)} is stale. Run: bun run gen:skill`);
    process.exit(1);
  }

  if (!check) writeFileSync(INDEX_PATH, expected);
  console.log(`gen:skill${check ? " --check" : ""} — property index`);
}
