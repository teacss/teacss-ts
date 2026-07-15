// Generate the vocabulary reference tables from the preset — the single source
// of truth. Reads the authored per-category mapping (stories/_vocab/categories.ts),
// expands every value to a token, runs each through presetStandard, and writes
// the emitted CSS to category-scoped files under stories/_vocab/tables.generated,
// the Node/Bun aggregate and browser loader modules, the representative
// docs/knowledge/vocabulary.md snapshot, and the static typography scanner hint.
//
// Run under bun (`bun run gen:vocab`): bun loads the .ts mapping and resolves the
// @teacss/* workspace packages natively.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createGenerator, toEscapedSelector } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { categories } from "../stories/_vocab/categories.ts";
import { declsOf } from "../stories/_vocab/declsOf.ts";
import { buildAllResetLookup, isFullySupersededByAll, isStandardStaticRuleOutput, renderAllResetLookup } from "./gen-vocab-all-reset.mjs";
import { vocabularyMergeErrors } from "./vocab-merge-audit.mjs";

const TABLES_DIR = "stories/_vocab/tables.generated";
const TABLES_INDEX_OUT = "stories/_vocab/tables.generated.ts";
const TABLE_LOADERS_OUT = "stories/_vocab/tableLoaders.generated.ts";
const LEGACY_TABLES_OUT = "stories/_vocab/tables.generated.json";
const METADATA_OUT = "stories/_vocab/metadata.generated.json";
const DOC_OUT = "docs/knowledge/vocabulary.md";
const TYPOGRAPHY_SOURCE_OUT = "stories/typography/typographyExampleSource.generated.ts";
const ALL_RESET_TOKENS_OUT = "packages-presets/preset-standard/src/all-reset-tokens.generated.ts";
const MAX_UTILITY_DECLARATIONS_LENGTH = 2000;
const GLOBAL_KEYWORDS = new Set(["inherit", "initial", "revert", "revert-layer", "unset"]);
const FORM_PROBE_VALUES = { arbitrary: "[inherit]", variable: "$__teacss_vocab_probe", global: "inherit" };
const ALL_RESET_REQUIRED_TOKENS = ["column-width:auto", "d:block", "float:left", "sr:only"];
const check = process.argv.includes("--check");

// Reduce the generated CSS to the utility's own declarations: take the last
// `{ … }` block — see `stories/_vocab/declsOf.ts` (shared with the parity test).

const gen = await createGenerator({ presets: [presetStandard()], details: true });
const standardStaticRules = new Set(gen.config.rules.filter((rule) => typeof rule[0] === "string"));
const out = {};
const metadata = {};
const emptyTokens = [];
const overlongTokens = [];
const manifestErrors = [];
const allResetRecords = [];
const allResetRuleIndexes = [];
for (const keyword of GLOBAL_KEYWORDS) {
  const cls = `all:${keyword}`;
  const generated = await gen.generate(cls, { preflights: false, extendedInfo: true });
  const selector = toEscapedSelector(cls);
  const styleRules = (generated.matched.get(cls)?.data ?? []).filter((item) => item[1] === selector);
  if (styleRules.length !== 1) manifestErrors.push(`${cls} must resolve to exactly one class-targeting rule for the CSS all order proof`);
  else allResetRuleIndexes.push(styleRules[0][0]);
}
const allResetRuleIndex = Math.max(...allResetRuleIndexes);

for (const [category, groups] of Object.entries(categories)) {
  // Per category: one page (array) per `property`. Groups sharing a property
  // merge; a `seen` set dedupes tokens across the whole category.
  const pages = {};
  const pageMetadata = {};
  const pageDefaultKinds = new Map();
  for (const group of groups) {
    if (group.kind != null && !pageDefaultKinds.has(group.property)) pageDefaultKinds.set(group.property, group.kind);
  }
  const seen = new Set();
  for (const group of groups) {
    const rows = (pages[group.property] ??= []);
    const pageState = (pageMetadata[group.property] ??= { tiers: new Set(), declaredKinds: new Set(), kinds: new Set(), aliases: new Set(), browserGates: new Set(), tokenTiers: new Map(), tokenBrowserGates: new Map(), prefixForms: {} });
    if (group.tier != null) pageState.tiers.add(group.tier);
    if (group.kind != null) pageState.declaredKinds.add(group.kind);
    if (group.browserGate != null) pageState.browserGates.add(group.browserGate);
    for (const alias of group.aliases ?? []) pageState.aliases.add(alias);
    for (const [token, tier] of Object.entries(group.tokenTiers ?? {})) {
      const previous = pageState.tokenTiers.get(token);
      if (previous != null && previous !== tier) manifestErrors.push(`${category}/${group.property} declares conflicting tiers for ${token}: ${previous}, ${tier}`);
      else pageState.tokenTiers.set(token, tier);
    }
    for (const [token, browserGate] of Object.entries(group.tokenBrowserGates ?? {})) {
      const previous = pageState.tokenBrowserGates.get(token);
      if (previous != null && previous !== browserGate) manifestErrors.push(`${category}/${group.property} declares conflicting browser gates for ${token}`);
      else pageState.tokenBrowserGates.set(token, browserGate);
    }
    const aliases = new Set(group.aliases ?? []);
    const prefixes = group.bare ? [""] : group.prefixes;
    for (const prefix of prefixes) {
      const prefixForms = group.bare ? undefined : (pageState.prefixForms[prefix] ??= emptyForms());
      if (!group.bare) {
        for (const [form, value] of Object.entries(FORM_PROBE_VALUES)) {
          if (prefixForms[form]) continue;
          const cls = `${prefix}:${value}`;
          const generated = await gen.generate(cls, { preflights: false, extendedInfo: true });
          if (declsOf(generated.css)) {
            prefixForms[form] = true;
          }
        }
      }
      for (const value of group.values) {
        const cls = group.bare ? value : `${prefix}:${value}`;
        if (seen.has(cls)) continue;
        seen.add(cls);
        const generated = await gen.generate(cls, { preflights: false, extendedInfo: true });
        const { css } = generated;
        const decls = declsOf(css);
        // Generated mask family activators legitimately carry a fixed three-slot
        // declaration. Larger results still indicate a preflight/palette dump.
        if (!decls) emptyTokens.push(cls);
        else if (decls.length > MAX_UTILITY_DECLARATIONS_LENGTH) overlongTokens.push({ token: cls, length: decls.length });
        else {
          recordAllResetSafety(cls, generated.matched.get(cls)?.data, true, ALL_RESET_REQUIRED_TOKENS.includes(cls));
          const defaultKind = group.kind ?? pageDefaultKinds.get(group.property) ?? "direct";
          const kind = group.tokenKinds?.[cls] ?? defaultKind;
          const tier = group.tokenTiers?.[cls];
          const browserGate = group.tokenBrowserGates?.[cls];
          pageState.kinds.add(kind);
          rows.push({ class: cls, css: decls, ...(aliases.has(cls) ? { role: "alias" } : {}), ...(group.tokenKinds?.[cls] == null ? {} : { kind }), ...(tier == null ? {} : { tier }), ...(browserGate == null ? {} : { browserGate }) });
          if (prefixForms != null) markForm(prefixForms, value);
        }
      }
    }
  }
  out[category] = pages;
  metadata[category] = finalizePageMetadata(category, pages, pageMetadata, manifestErrors);
}

for (const cls of ALL_RESET_REQUIRED_TOKENS) {
  const generated = await gen.generate(cls, { preflights: false, extendedInfo: true });
  recordAllResetSafety(cls, generated.matched.get(cls)?.data, true, true);
}

const allResetLookup = buildAllResetLookup(allResetRecords);
for (const token of allResetLookup.missingRetainedTokens) manifestErrors.push(`${token} must remain an exact proven CSS all merge token`);

manifestErrors.push(...vocabularyMergeErrors(out));

if (emptyTokens.length || overlongTokens.length || manifestErrors.length) {
  const failures = [];
  if (emptyTokens.length) failures.push(`✖ ${emptyTokens.length} authored ${emptyTokens.length === 1 ? "token" : "tokens"} generated empty CSS:\n${emptyTokens.map((token) => `  - ${token}`).join("\n")}`);
  if (overlongTokens.length) failures.push(`✖ ${overlongTokens.length} authored ${overlongTokens.length === 1 ? "token" : "tokens"} exceeded the ${MAX_UTILITY_DECLARATIONS_LENGTH}-character declaration limit:\n${overlongTokens.map(({ token, length }) => `  - ${token} (${length} characters)`).join("\n")}`);
  if (manifestErrors.length) failures.push(`✖ ${manifestErrors.length} vocabulary manifest ${manifestErrors.length === 1 ? "error" : "errors"}:\n${manifestErrors.map((error) => `  - ${error}`).join("\n")}`);
  console.error(failures.join("\n"));
  process.exit(1);
}

const categoryTables = Object.fromEntries(Object.entries(out).map(([category, pages]) => [`${TABLES_DIR}/${category}.json`, `${JSON.stringify(pages, null, 2)}\n`]));
const tablesIndexSerialized = renderTablesIndex(Object.keys(out));
const tableLoadersSerialized = renderTableLoaders(Object.keys(out));
const metadataSerialized = serializeMetadata(metadata);
const docSerialized = renderVocabularyMarkdown(out, categories, metadata);
const typographySourceSerialized = renderTypographyExampleSource(out.typography);
const allResetTokensSerialized = renderAllResetLookup(allResetLookup);

if (check) {
  const expectedGeneratedFiles = new Map([...Object.entries(categoryTables), [TABLES_INDEX_OUT, tablesIndexSerialized], [TABLE_LOADERS_OUT, tableLoadersSerialized], [ALL_RESET_TOKENS_OUT, allResetTokensSerialized]]);
  const staleGeneratedFiles = [...expectedGeneratedFiles].flatMap(([path, expected]) => (!existsSync(path) || readFileSync(path, "utf8") !== expected ? [path] : []));
  const expectedCategoryFiles = new Set(Object.keys(categoryTables).map((path) => path.slice(TABLES_DIR.length + 1)));
  const extraCategoryFiles = existsSync(TABLES_DIR)
    ? readdirSync(TABLES_DIR)
        .filter((file) => file.endsWith(".json") && !expectedCategoryFiles.has(file))
        .map((file) => `${TABLES_DIR}/${file}`)
    : [];
  if (existsSync(LEGACY_TABLES_OUT)) extraCategoryFiles.push(LEGACY_TABLES_OUT);
  if (staleGeneratedFiles.length || extraCategoryFiles.length) {
    const paths = [...staleGeneratedFiles, ...extraCategoryFiles];
    console.error(`✖ generated vocabulary tables are stale: ${paths.join(", ")}. Run: bun run gen:vocab`);
    process.exit(1);
  }
  const currentMetadata = readFileSync(METADATA_OUT, "utf8");
  if (currentMetadata !== metadataSerialized) {
    console.error(`✖ ${METADATA_OUT} is stale. Run: bun run gen:vocab`);
    process.exit(1);
  }
  const currentDoc = readFileSync(DOC_OUT, "utf8");
  if (currentDoc !== docSerialized) {
    console.error(`✖ ${DOC_OUT} is stale. Run: bun run gen:vocab`);
    process.exit(1);
  }
  const currentTypographySource = readFileSync(TYPOGRAPHY_SOURCE_OUT, "utf8");
  if (currentTypographySource !== typographySourceSerialized) {
    console.error(`✖ ${TYPOGRAPHY_SOURCE_OUT} is stale. Run: bun run gen:vocab`);
    process.exit(1);
  }
} else {
  mkdirSync(TABLES_DIR, { recursive: true });
  const expectedCategoryFiles = new Set(Object.keys(categoryTables).map((path) => path.slice(TABLES_DIR.length + 1)));
  for (const file of readdirSync(TABLES_DIR)) {
    if (file.endsWith(".json") && !expectedCategoryFiles.has(file)) rmSync(`${TABLES_DIR}/${file}`);
  }
  for (const [path, serialized] of Object.entries(categoryTables)) writeFileSync(path, serialized);
  writeFileSync(TABLES_INDEX_OUT, tablesIndexSerialized);
  writeFileSync(TABLE_LOADERS_OUT, tableLoadersSerialized);
  writeFileSync(ALL_RESET_TOKENS_OUT, allResetTokensSerialized);
  rmSync(LEGACY_TABLES_OUT, { force: true });
  writeFileSync(METADATA_OUT, metadataSerialized);
  writeFileSync(DOC_OUT, docSerialized);
  writeFileSync(TYPOGRAPHY_SOURCE_OUT, typographySourceSerialized);
}

const pageCount = Object.values(out).reduce((n, pages) => n + Object.keys(pages).length, 0);
const total = Object.values(out).reduce((n, pages) => n + Object.values(pages).reduce((m, r) => m + r.length, 0), 0);
console.log(`gen:vocab${check ? " --check" : ""} — ${Object.keys(out).length} categories, ${pageCount} property pages, ${total} rows -> ${TABLES_DIR}, ${TABLES_INDEX_OUT}, ${TABLE_LOADERS_OUT}, ${METADATA_OUT}, ${DOC_OUT}, ${TYPOGRAPHY_SOURCE_OUT}, ${ALL_RESET_TOKENS_OUT}`);

function recordAllResetSafety(cls, data = [], publish, retain = false) {
  allResetRecords.push({ cls, publish, retain, safe: isStandardStaticRuleOutput(data, standardStaticRules) && isFullySupersededByAll(cls, data, allResetRuleIndex) });
}

function renderTablesIndex(categoryNames) {
  const imports = categoryNames.map((category, index) => `import table${index} from "./tables.generated/${category}.json";`);
  const entries = categoryNames.map((category, index) => `  ${JSON.stringify(category)}: table${index},`);
  return `${imports.join("\n")}\n\nimport type { VocabTables } from "./types";\n\nconst tables = {\n${entries.join("\n")}\n} as unknown as VocabTables;\n\nexport default tables;\n`;
}

function renderTableLoaders(categoryNames) {
  const entries = categoryNames.map((category) => `  ${JSON.stringify(category)}: () => import("./tables.generated/${category}.json").then((module) => module.default as unknown as VocabTable),`);
  return `// Generated by scripts/gen-vocab.mjs. Do not edit.\nimport type { VocabTable } from "./types";\n\nconst tableLoaders = {\n${entries.join("\n")}\n};\n\nexport async function loadVocabTable(category: string): Promise<VocabTable> {\n  const loader = tableLoaders[category as keyof typeof tableLoaders];\n  return loader == null ? {} : loader();\n}\n`;
}

function finalizePageMetadata(category, pages, pageMetadata, errors) {
  const result = {};
  for (const [property, rows] of Object.entries(pages)) {
    const state = pageMetadata[property];
    if (state.tiers.size > 1) errors.push(`${category}/${property} declares conflicting tiers: ${[...state.tiers].join(", ")}`);
    if (state.declaredKinds.size > 1) errors.push(`${category}/${property} declares conflicting page kinds: ${[...state.declaredKinds].join(", ")}`);
    if (state.browserGates.size > 1) errors.push(`${category}/${property} declares conflicting browser gates`);

    const aliases = [...state.aliases];
    const rowsByClass = new Map(rows.map((row) => [row.class, row]));
    const canonicalCss = new Set(rows.filter((row) => row.role !== "alias").map((row) => row.css));
    for (const alias of aliases) {
      const row = rowsByClass.get(alias);
      if (row == null) errors.push(`${category}/${property} declares missing alias ${alias}`);
      else if (row.role !== "alias") errors.push(`${category}/${property} did not mark ${alias} as an alias`);
      else if (!canonicalCss.has(row.css)) errors.push(`${category}/${property} alias ${alias} has no canonical token with the same CSS`);
    }

    const canonicalByCss = new Map();
    for (const row of rows) {
      if (row.role === "alias" || isEscapeToken(row.class)) continue;
      const canonical = canonicalByCss.get(row.css);
      if (canonical == null) canonicalByCss.set(row.css, row.class);
      else errors.push(`${category}/${property} publishes duplicate canonical tokens ${canonical} and ${row.class} with identical CSS`);
    }

    const tokenStatuses = {};
    const statusTokens = new Set([...state.tokenTiers.keys(), ...state.tokenBrowserGates.keys()]);
    for (const token of statusTokens) {
      if (!rowsByClass.has(token)) {
        errors.push(`${category}/${property} declares token support metadata for missing token ${token}`);
        continue;
      }
      const tier = state.tokenTiers.get(token);
      const browserGate = state.tokenBrowserGates.get(token);
      if (tier == null) errors.push(`${category}/${property} declares a browser gate for ${token} without a token tier`);
      else tokenStatuses[token] = { tier, ...(browserGate == null ? {} : { browserGate }) };
    }

    const values = rows.map((row) => tokenValue(row.class));
    const prefixForms = state.prefixForms;
    const supportedPrefixForms = Object.values(prefixForms);
    const kinds = [...state.kinds];
    result[property] = {
      tier: [...state.tiers][0] ?? "stable",
      kind: kinds.length > 1 ? "mixed" : (kinds[0] ?? "direct"),
      kinds,
      aliases,
      ...(Object.keys(tokenStatuses).length === 0 ? {} : { tokenStatuses }),
      forms: {
        arbitrary: supportedPrefixForms.some((forms) => forms.arbitrary) || values.some((value) => value.startsWith("[")),
        variable: supportedPrefixForms.some((forms) => forms.variable) || values.some((value) => value.startsWith("$")),
        global: supportedPrefixForms.some((forms) => forms.global) || values.some((value) => GLOBAL_KEYWORDS.has(value)),
      },
      prefixForms,
      ...([...state.browserGates][0] == null ? {} : { browserGate: [...state.browserGates][0] }),
    };
  }
  return result;
}

function serializeMetadata(value) {
  const aliasArrays = [];
  const kindArrays = [];
  const formatted = Object.fromEntries(
    Object.entries(value).map(([category, pages]) => [
      category,
      Object.fromEntries(
        Object.entries(pages).map(([property, page]) => {
          const placeholder = `__TEACSS_ALIASES_${aliasArrays.length}__`;
          const kindsPlaceholder = `__TEACSS_KINDS_${kindArrays.length}__`;
          aliasArrays.push(page.aliases);
          kindArrays.push(page.kinds);
          return [property, { ...page, kinds: kindsPlaceholder, aliases: placeholder }];
        }),
      ),
    ]),
  );

  let serialized = JSON.stringify(formatted, null, 2);
  for (const [index, aliases] of aliasArrays.entries()) {
    const aliasesJson = `[${aliases.map((alias) => JSON.stringify(alias)).join(", ")}]`;
    serialized = serialized.replace(JSON.stringify(`__TEACSS_ALIASES_${index}__`), aliasesJson);
  }
  for (const [index, kinds] of kindArrays.entries()) {
    const kindsJson = `[${kinds.map((kind) => JSON.stringify(kind)).join(", ")}]`;
    serialized = serialized.replace(JSON.stringify(`__TEACSS_KINDS_${index}__`), kindsJson);
  }
  return `${serialized}\n`;
}

function tokenValue(className) {
  const separator = className.indexOf(":");
  return separator < 0 ? className : className.slice(separator + 1);
}

function isEscapeToken(className) {
  const value = tokenValue(className);
  return value.startsWith("[") || value.startsWith("$");
}

function emptyForms() {
  return { arbitrary: false, variable: false, global: false };
}

function markForm(forms, value) {
  if (value.startsWith("[")) forms.arbitrary = true;
  if (value.startsWith("$")) forms.variable = true;
  if (GLOBAL_KEYWORDS.has(value)) forms.global = true;
}

function renderTypographyExampleSource(pages) {
  const tokens = [];
  for (const [property, rows] of Object.entries(pages)) {
    for (const row of rows) {
      if (row.role === "alias") continue;
      const separator = row.class.indexOf(":");
      const value = separator < 0 ? row.class : row.class.slice(separator + 1);
      const isTheme = !value.startsWith("$") && (/var\(--(?:line-height|letter-spacing|word-spacing)-/.test(row.css) || paletteValue(row.css) === value);
      const isSupported = separator < 0 || value === "px" || value.includes("/") || value.startsWith("$") || value.startsWith("[") || (/^-?\d/.test(value) && !/^\d+x$/.test(value));
      if ((property !== "text-color" && isTheme) || (!isTheme && !isSupported && !GLOBAL_KEYWORDS.has(value))) tokens.push(row.class);
    }
  }
  return `// Generated by scripts/gen-vocab.mjs. Do not edit.\nexport const typographyExampleSourceHint =\n  ${JSON.stringify(tokens.join(" "))};\n`;
}

function paletteValue(css) {
  const palette = css.match(/var\(--color-([a-z0-9-]+)-(\d+)\)/);
  return palette == null ? undefined : `${palette[1]}-${palette[2]}`;
}

function renderVocabularyMarkdown(data, categoryDefinitions, pageMetadata) {
  const categoryNames = Object.keys(categoryDefinitions);
  const lines = [
    "# TeaCSS preset-standard 词汇表",
    "",
    "`presetStandard` 的词汇参考按 `stories/_vocab/categories.ts` 的 canonical group 顺序排列。每个二级标题是 canonical group id,每个三级标题是一页 canonical rule / property 页面;多个前缀可以合并到同一页面。该清单也统一声明页面层级、规则类型和兼容别名。",
    "",
    "- 语法以 v00 为准:冒号 `property:value`、统一 `@cond` 条件轴、值后 `!` important。",
    "- 本文件列每页的代表性生成示例;完整逐值表以 Storybook `standard/<group>` 页面和 `stories/_vocab/tables.generated/` 为准。",
    "- 所有 utility 仍支持条件和 important 管线;若 spec 批准 token 迁移或重命名,以对应 spec 的 public contract 为准。",
    "- `stable` 是默认选择;`advanced` 面向需要精确 longhand / composer 控制的场景;`experimental` 需要先确认浏览器支持。`alias` 仅保留兼容性,不作为新代码主选。",
    "- 颜色值共用调色板 / 原始 CSS color / `$var` / `$var|fallback` / `0…100` 整数 `/NN` 透明度语法,由各颜色属性自己的前缀承载;非数字或越界修饰符不生成 CSS。",
    "- `bases/reset` 承载 cascade-wide `all:*`;不再有独立 `all` group/page。",
    "",
    "Group order:",
    "",
    ...categoryNames.map((category) => `- [${category}](#${anchor(category)})`),
    "",
    "---",
    "",
  ];

  for (const category of categoryNames) {
    lines.push(`## ${category}`, "");
    const pageNames = uniquePageNames(categoryDefinitions[category]);
    for (const pageName of pageNames) {
      const rows = data[category]?.[pageName] ?? [];
      const meta = pageMetadata[category]?.[pageName];
      const isDefaultMeta = meta == null || (meta.tier === "stable" && meta.kind === "direct" && meta.aliases.length === 0 && meta.browserGate == null && Object.keys(meta.tokenStatuses ?? {}).length === 0);
      lines.push(`### ${pageName}${isDefaultMeta ? "" : ` · ${meta.tier} · ${meta.kind}`}`, "");
      if (meta?.browserGate) lines.push(`> ${meta.browserGate}`, "");
      for (const [token, status] of Object.entries(meta?.tokenStatuses ?? {})) {
        lines.push(`> Token-level support: \`${token}\` — ${status.tier}.${status.browserGate == null ? "" : ` ${status.browserGate}`}`, "");
      }
      if (!rows.length) {
        lines.push("_No generated CSS rows._", "");
        continue;
      }

      const hasAliases = rows.some((row) => row.role === "alias");
      lines.push(hasAliases ? "| 名称 | 角色 | 结果 |" : "| 名称 | 结果 |", hasAliases ? "|---|---|---|" : "|---|---|");
      const previewRows = rows.slice(0, 9);
      for (const row of previewRows) {
        lines.push(hasAliases ? `| \`${escapeTableCell(row.class)}\` | ${row.role ?? "canonical"} | \`${escapeTableCell(row.css)}\` |` : `| \`${escapeTableCell(row.class)}\` | \`${escapeTableCell(row.css)}\` |`);
      }
      if (rows.length > previewRows.length) {
        lines.push(hasAliases ? `| … |  | Storybook 展示剩余 ${rows.length - previewRows.length} 条生成示例 |` : `| … | Storybook 展示剩余 ${rows.length - previewRows.length} 条生成示例 |`);
      }
      lines.push("");
    }
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function uniquePageNames(groups) {
  const names = [];
  const seen = new Set();
  for (const group of groups) {
    if (seen.has(group.property)) continue;
    seen.add(group.property);
    names.push(group.property);
  }
  return names;
}

function escapeTableCell(value) {
  return String(value).replaceAll("|", "\\|");
}

function anchor(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .replace(/\s+/g, "-");
}
