import { existsSync, mkdirSync, readdirSync, readFileSync, rmdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { globalKeywords } from "@teacss/preset-standard/constants";
import { colors } from "../packages-presets/preset-standard/src/themes/colors.ts";
import { learningIntroForProperty } from "../stories/_shared/propertyLearning.ts";
import { categories } from "../stories/_vocab/categories.ts";
import metadata from "../stories/_vocab/metadata.generated.json";
import tables from "../stories/_vocab/tables.generated.ts";
import { w3cPropertyCoverageGroups, w3cPropertyCoverageSnapshotAt, w3cPropertyCoverageSummary } from "../stories/concept/w3cPropertyCoverage.ts";

const REFERENCES_DIR = "skills/teacss/references";
const STANDARD_DIR = "skills/teacss/references/standard";
const check = process.argv.includes("--check");
const COLOR_FAMILIES = new Set(Object.keys(colors));
const COLOR_STEPS = new Set(Object.keys(colors[Object.keys(colors)[0]] ?? {}));
const GLOBAL_KEYWORDS = new Set(globalKeywords);

const CATEGORY_GUIDANCE = {
  animations: [
    "## Resource ownership",
    "",
    "`animation:<name>` is a theme-resource shorthand. It reads `theme.animation.keyframes`, combines the matching duration, timing, iteration, and extra properties, defaults duration to `1s` when none is configured, and emits that top-level `@keyframes` resource only when the name is used. Conditions and `!` affect the element declaration, not the generated keyframes.",
    "",
    "`animation:[…]` and `animation:$value` are literal shorthands: they do not expand a theme resource or generate keyframes. `animation-name:<name>` likewise only references an existing `@keyframes`; define raw keyframes at stylesheet top level or also use `animation:<name>` to materialize a theme resource. There is no public `keyframes:<name>` utility. Explicit animation longhands can override the matching part of a theme shorthand.",
    "",
    "Example: `animation:fade-in animation-duration:300 animation-fill:both animation-play:paused!@motion-reduce`.",
  ].join("\n"),
  filters: [
    "## Composition",
    "",
    "Foreground component utilities compose into one fixed pipeline: blur → brightness → contrast → grayscale → hue-rotate → invert → opacity → saturate → sepia → drop-shadow. Backdrop components use the same order without drop-shadow. Class order does not reorder these functions; use `filter:[…]` or `backdrop-filter:[…]` when an exact authored order is required.",
    "",
    "`filter:none`, `filter:[…]`, and `filter:$value` are complete foreground pipelines. Within one `cn()` scope, a later complete form replaces earlier foreground components, while a later component starts the Standard composed pipeline again. `backdrop-filter:*` follows the same rule independently. The bare `filter` and `backdrop-filter` tokens are not provided.",
    "",
    "`filter-opacity:` and `backdrop-opacity:` insert CSS `opacity()` at their fixed pipeline positions. They affect the intermediate filtered image, not the element-level `opacity` property.",
    "",
    "Use `drop-shadow:` for an alpha-aware shadow on icons, clipped shapes, and transparent images; use `shadow:` for the element box. `color-interpolation-filters:`, `flood-color:`, `flood-opacity:`, and `lighting-color:` target SVG filter primitives and do not join either CSS filter pipeline.",
    "",
    "Examples: `blur:3x brightness:150 saturate:150`, `filter:[brightness(1.5)_blur(8px)]`, and `backdrop-blur:4x backdrop-saturate:150`.",
  ].join("\n"),
  gradients: [
    "## How gradient composers combine",
    "",
    "A gradient activator selects the generated output; component and stop utilities configure it. Shared `g-*` state can feed background, border, and mask gradients on the same element. Narrower scopes override only their target:",
    "",
    "`g-*` → `{bg|border|mask}-g-*` → `mask-g-{linear|radial|conic}-*`",
    "",
    "Stops use indexes `1` through `9`; there is no index `0`. Their default positions are `0%`, `20%` through `80%`, and `100%`. Linear and radial gradients read `position`, while conic gradients read `angle`. `N:none` disables that stop only in its current scope.",
    "",
    "Linear gradients use `to` or `angle`; radial gradients use `shape` and `at`; conic gradients use `from` and `pivot`. All types can use `in` and indexed colors. Variable values for `to`, `from`, `at`, `pivot`, and `in` must contain the complete CSS fragment, for example `g-to:$to|[to_right]`.",
    "",
    "`bg-g:*` and `border-g:*` support linear, radial, conic, and their repeating forms. A border gradient also needs a visible border width and style.",
    "",
    "## Mask composition",
    "",
    "`mask-g:<type>` creates one mask layer. Its types share one source, so a later type replaces an earlier one.",
    "",
    "The bare `mask-g-linear`, `mask-g-radial`, and `mask-g-conic` utilities are additive activators. Any combination may be enabled; output order is always linear → radial → conic, and the layers are combined with `mask-composite:intersect`. Component and stop utilities configure a family but do not activate it.",
    "",
    "A later complete `mask-image:[…]` replaces the generated mask source, and an explicit `mask-composite:*` replaces the generated composite value under normal merge rules.",
    "",
    "## Edge masks",
    "",
    "`mask-edges` is the name of this feature group, not a utility. Edge masks use:",
    "",
    "`mask-{t|r|b|l|x|y}-{1|9}-{color|position}:value`",
    "",
    "`1` is the interior/start stop and `9` is the named-edge/end stop. There are no middle indexes or `from`/`to` aliases. `x` mirrors a field to left and right; `y` mirrors it to top and bottom. Combined edge layers are emitted in left → right → bottom → top order and intersected.",
    "",
    "Edge masks and generated mask-gradient activators both own the mask source and composite. Within one `cn()` scope, the later family replaces the earlier one.",
  ].join("\n"),
  overflows: [
    "## Truncation composition",
    "",
    "`text-overflow:clip` and `text-overflow:ellipsis` only choose the overflow marker. Visible truncation also needs a constrained inline size, clipped or hidden overflow, and no wrapping.",
    "",
    "`text-overflow:truncate` is a utilities-layer composite that emits `overflow:hidden; text-overflow:ellipsis; white-space:nowrap`. It still needs a shrinkable or constrained width. The bare `truncate` shortcut emits the same declarations in the shortcuts layer, but it is a different public token; there is no `text-truncate` utility.",
    "",
    "`line-clamp:N` is a multi-line compatibility composite that writes overflow, legacy WebKit box display and orientation, and the clamp count. Prefer `text-overflow:truncate` for exactly one line, and keep the complete content available to assistive technology.",
    "",
    "Examples: `text-overflow:truncate w:full max-w:[260px]` and `line-clamp:3 max-w:[250px]`.",
  ].join("\n"),
  scrollbars: [
    "## Element and value model",
    "",
    "Put scrollbar classes on the element that actually scrolls. These utilities write the standard element-level `scrollbar-*` properties; they do not generate or rewrite `::-webkit-scrollbar*` pseudo-elements.",
    "",
    "`scrollbar-color:` accepts a complete W3C value: `auto`, a bracketed two-color pair ordered thumb then track, a complete variable, or a CSS-wide keyword. It does not accept one palette color. To choose the colors independently, combine `scrollbar-thumb:*` and `scrollbar-track:*`; their internal variables emit one `scrollbar-color`, and a missing side falls back to transparent.",
    "",
    "Scrollbar appearance varies by browser and by platforms that use overlay scrollbars. `scrollbar-width:none` hides the scrollbar UI but leaves the element scrollable.",
    "",
    "Example: `overflow-y:auto scrollbar-width:thin scrollbar-thumb:teal-500 scrollbar-track:teal-100`. Complete-value form: `scrollbar-color:[#0f766e_#ccfbf1]`.",
  ].join("\n"),
  shadows: [
    "## Composition",
    "",
    "`shadow:`, `inset-shadow:`, the outside shadow outline, and the inside shadow outline occupy independent slots in one composed `box-shadow` stack, so they can coexist on the same element. `text-shadow:` is separate and affects glyphs rather than the element box.",
    "",
    "Pair a themed layer with its matching color composer: `shadow:4x shadow-color:teal-700`, `inset-shadow:2x inset-shadow-color:teal-500`, or `text-shadow:4x text-shadow-color:pink-500`. A complete arbitrary shadow keeps the color authored inside that value.",
    "",
    "An outside outline needs `shadow-outline-width:`. `shadow-outline-offset:` creates its gap, `shadow-outline-color:` colors the outline, and `shadow-outline-offset-color:` colors only the gap. The inset outline uses its own `inset-shadow-outline-width:` and `inset-shadow-outline-color:` pair.",
    "",
    "`shadow:none` and `inset-shadow:none` clear only their own composed slots. `text-shadow:none` clears the glyph shadow. Use `shadow:[…]`, `inset-shadow:[…]`, or `text-shadow:[…]` for a complete custom layer; `box-shadow:` is not a current Standard utility. Spread-plus-inset text shadows are browser-gated.",
    "",
    "Example: `shadow:4x shadow-color:teal-700 shadow-outline-width:2 shadow-outline-color:sky-500 shadow-outline-offset:3 shadow-outline-offset-color:white`.",
  ].join("\n"),
  svgs: [
    "## Paint boundaries",
    "",
    "`fill-color:*` and `stroke-color:*` are color-only utilities. Each accepts one color and writes the CSS `fill` or `stroke` property. Palette colors, CSS colors, `current` → `currentColor`, variables, arbitrary colors, and `/NN` opacity are supported where the focused property page says so.",
    "",
    "These color aliases do not accept `none`, `url(#paint-server)`, or paint/color lists; use an SVG attribute or authored CSS for those values. Stroke geometry does not create visible paint by itself, so pair it with `stroke-color:` and `stroke-width:`. Add `fill-color:transparent` when the shape should remain hollow.",
    "",
    "`marker-start:`, `marker-mid:`, and `marker-end:` only reference an existing `<marker id>`; they do not create `<defs>` or marker resources.",
    "",
    "Example: put `text-color:teal-700` on the parent and use `fill-color:transparent stroke-color:current stroke-width:2` on the path.",
  ].join("\n"),
  transforms: [
    "## Composition",
    "",
    "`translate:`, `rotate:`, and `scale:` use the CSS individual transform properties and can coexist with `transform:[…]`. CSS applies them in translate → rotate → scale order before the authored `transform` function list. `transform:none` clears only that list; it does not clear the individual translate, rotate, or scale properties.",
    "",
    "`translate-x:`, `translate-y:`, and `translate-z:` compose into one `translate` declaration; scale-axis utilities compose similarly into `scale`. `rotate-x:`, `rotate-y:`, `rotate-z:`, `skew:`, `skew-x:`, and `skew-y:` compose through TeaCSS's fixed transform-function chain. Use `transform:[…]` when function order must be authored exactly.",
    "",
    "Transforms change painting without changing normal layout flow. `zoom:` is the exception: it changes the layout footprint, unlike `scale:`.",
    "",
    "For visible 3D depth, put `perspective:` on an ancestor of the transformed child. Use `transform-style:preserve-3d` on a group whose descendants retain separate z positions. `translate-z:` accepts lengths, not percentages or `full`; `scale-z:` becomes observable only when descendants occupy different z depths.",
    "",
    "`transform-origin:` changes the element's pivot, `perspective-origin:` changes the perspective container's vanishing point, and `transform-box:` chooses the reference box used by origins and percentage transforms.",
    "",
    "Examples: `translate-x:4 translate-y:-2 rotate:12 scale:110` or `transform:[translateX(6px)_rotate(12deg)_scale(1.1)]`. For 3D, use `perspective:300` on the parent, `transform-style:preserve-3d rotate-y:45` on the group, and `translate-z:[28px]` on the child.",
  ].join("\n"),
};

function unique(values) {
  return [...new Set(values)];
}

function tableCell(value) {
  return String(value).replaceAll("|", "\\|").replaceAll("\n", " ");
}

function code(value) {
  return `\`${String(value).replaceAll("`", "\\`")}\``;
}

function markdownFile(contents) {
  return `${contents.trimEnd()}\n`;
}

function propertyGroups(groups, property) {
  return groups.filter((group) => group.property === property);
}

function propertyNames(groups) {
  return unique(groups.map((group) => group.property));
}

function rangeLabel(values, suffix) {
  const numbers = unique(values.map((value) => Number(value.slice(0, -suffix.length)))).sort((left, right) => left - right);
  if (!numbers.length) return null;
  if (numbers.length === 1) return code(`${numbers[0]}${suffix}`);
  const contiguous = numbers.every((value, index) => index === 0 || value === numbers[index - 1] + 1);
  if (contiguous) return code(`${numbers[0]}${suffix}…${numbers.at(-1)}${suffix}`);
  return numbers.map((value) => code(`${value}${suffix}`)).join(", ");
}

function signedScaleSummary(values, suffix) {
  const positive = values.filter((value) => !value.startsWith("-"));
  const negative = values
    .filter((value) => value.startsWith("-"))
    .map((value) => value.slice(1))
    .sort((left, right) => Number(left.slice(0, -suffix.length)) - Number(right.slice(0, -suffix.length)))
    .map((value) => `-${value}`);
  const parts = [];
  if (positive.length) parts.push(rangeLabel(positive, suffix));
  if (negative.length === 1) parts.push(code(negative[0]));
  else if (negative.length > 1) {
    const contiguous = negative.every((value, index) => {
      if (index === 0) return true;
      const current = Number(value.slice(1, -suffix.length));
      const previous = Number(negative[index - 1].slice(1, -suffix.length));
      return current === previous + 1;
    });
    parts.push(contiguous ? code(`${negative[0]}…${negative.at(-1)}`) : negative.map(code).join(", "));
  }
  return parts.filter(Boolean).join(", ");
}

function paletteParts(value) {
  const [base, opacity] = value.split("/");
  const match = base.match(/^([a-z-]+)-(\d+)$/);
  if (!match || !COLOR_FAMILIES.has(match[1]) || !COLOR_STEPS.has(match[2])) return null;
  return { opacity, family: match[1], step: match[2] };
}

function compactExamples(values, limit = 3) {
  const examples = unique(values).slice(0, limit).map(code);
  return examples.join(", ");
}

function summarizeNamedValues(values) {
  const names = unique(values);
  if (!names.length) return null;
  if (names.length <= 16) return `named forms ${names.map(code).join(", ")}`;

  const byHead = new Map();
  for (const name of names) {
    const separator = name.indexOf("-");
    const head = separator === -1 ? name : name.slice(0, separator);
    const list = byHead.get(head) ?? [];
    list.push(name);
    byHead.set(head, list);
  }

  const families = [];
  const familyMembers = new Set();
  for (const [head, members] of byHead) {
    if (members.length < 4) continue;
    families.push(`${code(head)} name group (${members.length}; e.g. ${compactExamples(members)})`);
    for (const member of members) familyMembers.add(member);
  }

  const remaining = names.filter((name) => !familyMembers.has(name));
  const remainder = remaining.length <= 16 ? remaining.map(code).join(", ") : `${compactExamples(remaining, 12)} (${remaining.length - 12} additional documented names)`;
  return [`documented names (${names.length})`, ...families, remainder].filter(Boolean).join("; ");
}

export function summarizeValueFamilies(values) {
  const buckets = {
    palette: [],
    paletteOpacity: [],
    xScale: [],
    cScale: [],
    percentages: [],
    lengths: [],
    angles: [],
    times: [],
    resolutions: [],
    fractions: [],
    numbers: [],
    functions: [],
    arbitrary: [],
    variables: [],
    slash: [],
    named: [],
  };

  for (const value of unique(values).filter((candidate) => !GLOBAL_KEYWORDS.has(candidate))) {
    const palette = paletteParts(value);
    if (palette?.opacity) buckets.paletteOpacity.push(value);
    else if (palette) buckets.palette.push(value);
    else if (/^-?\d+x$/.test(value)) buckets.xScale.push(value);
    else if (/^-?\d+c$/.test(value)) buckets.cScale.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)%$/.test(value)) buckets.percentages.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:px|pt|pc|in|cm|mm|rpx|em|rem|ex|rex|ch|rch|cap|rcap|ic|ric|lh|rlh|vw|vh|vi|vb|vmin|vmax|svw|svh|svi|svb|svmin|svmax|lvw|lvh|lvi|lvb|lvmin|lvmax|dvw|dvh|dvi|dvb|dvmin|dvmax|cqw|cqh|cqi|cqb|cqmin|cqmax)$/.test(value)) buckets.lengths.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:deg|grad|rad|turn)$/.test(value)) buckets.angles.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:ms|s)$/.test(value)) buckets.times.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)(?:dpi|dpcm|dppx|x)$/.test(value)) buckets.resolutions.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)\/(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) buckets.fractions.push(value);
    else if (/^-?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value)) buckets.numbers.push(value);
    else if (value.startsWith("$")) buckets.variables.push(value);
    else if (value.startsWith("[")) buckets.arbitrary.push(value);
    else if (/^[a-z-]+\(.+\)$/i.test(value)) buckets.functions.push(value);
    else if (value.includes("/")) buckets.slash.push(value);
    else buckets.named.push(value);
  }

  const parts = [];
  if (buckets.palette.length) parts.push(`palette ${code("<family>-<step>")} ([families and roles](../../palette.md))`);
  if (buckets.paletteOpacity.length) parts.push(`palette opacity ${code("<family>-<step>/<opacity>")} (e.g. ${compactExamples(buckets.paletteOpacity)})`);
  if (buckets.xScale.length) parts.push(`theme scale ${signedScaleSummary(buckets.xScale, "x")}`);
  if (buckets.cScale.length) parts.push(`container scale ${signedScaleSummary(buckets.cScale, "c")}`);
  const named = summarizeNamedValues(buckets.named);
  if (named) parts.push(named);
  if (buckets.numbers.length) parts.push(`numbers such as ${compactExamples(buckets.numbers)}`);
  if (buckets.percentages.length) parts.push(`percentages such as ${compactExamples(buckets.percentages)}`);
  if (buckets.lengths.length) parts.push(`lengths such as ${compactExamples(buckets.lengths)}`);
  if (buckets.angles.length) parts.push(`angles such as ${compactExamples(buckets.angles)}`);
  if (buckets.times.length) parts.push(`times such as ${compactExamples(buckets.times)}`);
  if (buckets.resolutions.length) parts.push(`resolutions such as ${compactExamples(buckets.resolutions)}`);
  if (buckets.fractions.length) parts.push(`fractions such as ${compactExamples(buckets.fractions)}`);
  if (buckets.functions.length) parts.push(`CSS functions such as ${compactExamples(buckets.functions)}`);
  if (buckets.slash.length) parts.push(`slash forms such as ${compactExamples(buckets.slash)}`);
  if (buckets.arbitrary.length) parts.push(`arbitrary CSS ${code("[value]")} (e.g. ${compactExamples(buckets.arbitrary)})`);
  if (buckets.variables.length) {
    const fallback = buckets.variables.some((value) => value.includes("|")) ? " with fallback" : "";
    parts.push(`variable ${code("$name")}${fallback} (e.g. ${compactExamples(buckets.variables)})`);
  }
  return parts.join("; ") || "no value is required";
}

function formSignature(forms) {
  return `${forms.arbitrary ? "a" : "-"}${forms.variable ? "v" : "-"}${forms.global ? "g" : "-"}`;
}

function valueProfiles(groups, pageMetadata) {
  const profiles = [];

  for (const group of groups) {
    if (group.bare) {
      profiles.push({ bare: true, prefixes: [], values: unique(group.values), forms: { arbitrary: false, variable: false, global: false }, kind: group.kind ?? "direct" });
      continue;
    }

    const byForms = new Map();
    for (const prefix of group.prefixes) {
      const forms = pageMetadata.prefixForms[prefix] ?? { arbitrary: false, variable: false, global: false };
      const signature = formSignature(forms);
      const profile = byForms.get(signature) ?? { bare: false, prefixes: [], values: unique(group.values), forms, kind: group.kind ?? "direct" };
      profile.prefixes.push(prefix);
      byForms.set(signature, profile);
    }
    profiles.push(...byForms.values());
  }

  const merged = new Map();
  for (const profile of profiles) {
    const key = JSON.stringify({ bare: profile.bare, values: profile.values, forms: profile.forms, kind: profile.kind });
    const existing = merged.get(key);
    if (existing) existing.prefixes.push(...profile.prefixes);
    else merged.set(key, { ...profile, prefixes: [...profile.prefixes] });
  }
  return [...merged.values()].map((profile) => ({ ...profile, prefixes: unique(profile.prefixes) }));
}

function acceptedValues(profile) {
  if (profile.bare) return `exact tokens ${profile.values.map(code).join(", ")}`;

  const concrete = profile.values.filter((value) => !value.startsWith("[") && !value.startsWith("$") && !GLOBAL_KEYWORDS.has(value));
  const forms = concrete.length ? [summarizeValueFamilies(concrete)] : [];
  if (profile.forms.arbitrary) forms.push("arbitrary `[value]`");
  if (profile.forms.variable) forms.push("variable `$name` / `$name|fallback`");
  if (profile.forms.global) forms.push("CSS-wide keywords");
  return forms.join("; ") || "no value is required";
}

function profileClasses(profile, rows) {
  const rowClasses = new Set(rows.map((row) => row.class));
  const candidates = [];
  if (profile.bare) {
    for (const value of profile.values) {
      if (rowClasses.has(value)) candidates.push(value);
    }
  } else {
    for (const prefix of profile.prefixes) {
      for (const value of profile.values) {
        const className = `${prefix}:${value}`;
        if (rowClasses.has(className)) candidates.push(className);
      }
    }
  }
  return unique(candidates);
}

function representativeClasses(profile, rows, limit = 3) {
  const candidates = profileClasses(profile, rows);
  const value = (className) => (className.includes(":") ? className.slice(className.indexOf(":") + 1) : className);
  const preferred = [
    candidates.find((className) => !value(className).startsWith("[") && !value(className).startsWith("$") && !value(className).includes("/") && !GLOBAL_KEYWORDS.has(value(className))),
    candidates.find((className) => value(className).includes("/")),
    candidates.find((className) => value(className).startsWith("[")),
    candidates.find((className) => value(className).startsWith("$")),
    candidates.find((className) => /^-/.test(value(className))),
    ...candidates,
  ].filter(Boolean);
  return unique(preferred).slice(0, limit);
}

function renderValueProfiles(groups, rows, pageMetadata) {
  const profiles = valueProfiles(groups, pageMetadata);
  return [
    "| Form | Accepted values | Examples |",
    "| --- | --- | --- |",
    ...profiles.map((profile) => {
      const form = profile.bare ? "bare token" : profile.prefixes.map((prefix) => code(`${prefix}:`)).join(", ");
      const examples = representativeClasses(profile, rows).map(code).join(", ") || "—";
      return `| ${tableCell(form)} | ${tableCell(acceptedValues(profile))} | ${tableCell(examples)} |`;
    }),
    "",
  ].join("\n");
}

function renderNotes(pageMetadata) {
  const lines = [];
  if (pageMetadata.tier !== "stable") lines.push(`- Tier: ${code(pageMetadata.tier)}`);
  if (pageMetadata.kind !== "direct") lines.push(`- Rule kind: ${code(pageMetadata.kind)}`);
  if (pageMetadata.kinds.length > 1) lines.push(`- Token kinds: ${pageMetadata.kinds.map(code).join(", ")}`);
  if (pageMetadata.browserGate) lines.push(`- Browser gate: ${pageMetadata.browserGate}`);
  if (pageMetadata.aliases.length) lines.push(`- Compatibility aliases: ${pageMetadata.aliases.map(code).join(", ")}`);
  for (const [token, status] of Object.entries(pageMetadata.tokenStatuses ?? {})) {
    lines.push(`- ${code(token)}: ${code(status.tier)}${status.browserGate ? ` — ${status.browserGate}` : ""}`);
  }
  return lines.length ? ["## Notes", "", ...lines, ""].join("\n") : "";
}

function colorRole(step) {
  if (step === "100") return "Application background";
  if (step === "150") return "Subtle background";
  if (step === "200") return "UI element background";
  if (step === "300") return "Hovered UI element";
  if (step === "400") return "Active or selected UI element";
  if (step === "500") return "Subtle border or separator";
  if (step === "600") return "UI border or focus ring";
  if (step === "700") return "Hovered border";
  if (step === "800") return "Solid background";
  if (step === "850") return "Hovered solid background";
  if (step === "900") return "Low-contrast text";
  return "High-contrast text";
}

export function renderPaletteReference({ lightColors = colors } = {}) {
  const families = Object.keys(lightColors);
  const steps = Object.keys(lightColors[families[0]] ?? {});

  return [
    "# Standard Color Palette",
    "",
    `Use ${code("<family>-<step>")} after a Standard color prefix, for example ${code("bg-color:red-500")}, ${code("text-color:red-900")}, or ${code("border-color:red-600")}. Add ${code("/<opacity>")} when that focused property supports the color-opacity suffix, such as ${code("bg-color:red-500/50")}.`,
    "",
    "Choose steps by role, not by assuming a fixed lightness. The class stays unchanged in dark mode; the preset switches the underlying theme variable.",
    "",
    "## Families",
    "",
    families.map(code).join(", "),
    "",
    "## Steps",
    "",
    "| Step | Intended role |",
    "| --- | --- |",
    ...steps.map((step) => `| ${code(step)} | ${colorRole(step)} |`),
    "",
    "A [focused property reference](standard/index.md) remains the authority for whether a prefix also accepts named colors, arbitrary CSS, variables, opacity suffixes, or CSS-wide keywords.",
    "",
  ].join("\n");
}

export function renderCoverageReference({ groups = w3cPropertyCoverageGroups, snapshotAt = w3cPropertyCoverageSnapshotAt, summary = w3cPropertyCoverageSummary } = {}) {
  const rows = groups.flatMap((group) => group.rows.map((row) => ({ ...row, module: group.module })));
  const specialMappings = rows.filter((row) => row.teacss === "supported" && row.relation !== "direct");
  const nonProvided = rows.filter((row) => row.teacss !== "supported");
  const statusSections = ["planned", "pending", "unsupported"].flatMap((status) => {
    const statusRows = nonProvided.filter((row) => row.teacss === status);
    if (!statusRows.length) return [];
    const byModule = new Map();
    for (const row of statusRows) {
      const moduleRows = byModule.get(row.module) ?? [];
      moduleRows.push(row);
      byModule.set(row.module, moduleRows);
    }
    return [`## ${status[0].toUpperCase()}${status.slice(1)} (${statusRows.length})`, "", ...[...byModule].map(([module, moduleRows]) => `- ${code(module)}: ${moduleRows.map((row) => code(row.property)).join(", ")}`), ""];
  });

  return [
    "# W3C Property Coverage",
    "",
    `Coverage snapshot: ${snapshotAt}`,
    "",
    `W3C properties: ${summary.total}`,
    "",
    `TeaCSS provided: ${summary.supported}`,
    "",
    "Treat the [Standard property index](standard/index.md) as the current support whitelist. Open a focused property file for prefixes, value families, escape hatches, status, and examples. Do not invent a TeaCSS token from a W3C property name.",
    "",
    "## Summary",
    "",
    "| Measure | Count | Meaning |",
    "| --- | ---: | --- |",
    `| Supported | ${summary.supported} | Implemented as a direct, alias, composite, or compatibility utility |`,
    `| Direct | ${summary.direct} | TeaCSS maps a focused utility to the property |`,
    `| Alias | ${summary.alias} | TeaCSS uses a deliberately different, documented prefix |`,
    `| Composite | ${summary.composite} | One utility coordinates multiple declarations |`,
    `| Compatibility | ${summary.compatibility} | A utility intentionally bridges a compatibility pattern |`,
    `| Planned | ${summary.planned} | Reserved for future work; no current utility should be emitted |`,
    `| Unsupported | ${summary.unsupported} | Intentionally not provided by the current Standard preset |`,
    `| Pending | ${summary.pending} | Coverage decision is not yet settled |`,
    `| W3C modules | ${summary.groups} | Source modules included in the snapshot |`,
    "",
    "Directly supported properties are represented by focused Standard files instead of being copied into a second matrix.",
    "",
    "## Special supported mappings",
    "",
    "| W3C property | Relation | TeaCSS syntax |",
    "| --- | --- | --- |",
    ...specialMappings.map((row) => `| ${code(row.property)} | ${code(row.relation)} | ${row.syntax.map(code).join(", ")} |`),
    "",
    "TeaCSS `fill-color:` and `stroke-color:` are aliases for the CSS `fill` and `stroke` properties. The separate draft properties named `fill-color` and `stroke-color` remain unsupported.",
    "",
    "Planned, pending, and unsupported properties below have no current Standard token. Do not generate them; choose an existing focused utility, arbitrary authored CSS outside the Standard vocabulary, or wait for implementation.",
    "",
    ...statusSections,
    "",
  ].join("\n");
}

const PROPERTY_VALUE_GUIDANCE = {
  "bases/reset":
    "`reset:h1`…`reset:h6` unset heading fonts; `reset:a` normalizes link color and decoration; control profiles normalize native appearance, display, background, and typography; `reset:li` changes display and alignment; `reset:ol`, `reset:ul`, and `reset:menu` remove list markers. These are element-specific deltas layered on the foundational Standard preflight. With preflight disabled, only the profile delta emits—not a complete browser reset.",
  "backgrounds/background-color": "Palette values use the shared semantic steps. `current` maps to `currentColor`; an opacity suffix changes only this color value.",
  "borders/border-radius": "`radius:` targets all corners, side forms target two corners, and corner forms target one corner. Elliptical slash syntax is demonstrated only on the all-corner and side profiles.",
  "layouts/display": "`block`, `inline`, flex/grid, table, and ruby forms choose box behavior. `contents` removes the element's own box while keeping descendants; `none` removes the element from layout and painting.",
};

function renderVariableReference(pageMetadata) {
  return [
    "# `variable`",
    "",
    "Defines a CSS custom property with TeaCSS syntax. This is a dynamic grammar, not a closed bare-token vocabulary.",
    "",
    "## Accepted forms",
    "",
    "| Form | Name and value | Examples |",
    "| --- | --- | --- |",
    "| `$<name>:<value>` | A non-empty name made from letters, digits, `_`, or `-`; use a plain token, bracketed CSS, `$other`, or `$other\\|fallback` as the value | `$gap:1rem`, `$brand:#0f766e`, `$x:$gap`, `$shadow:[0_0_4px_red]` |",
    "",
    "To consume a variable, put `$name` or `$name|fallback` after a focused property prefix, such as `m:$gap`. Only use this value form when that property's accepted-forms row allows variables. See [syntax](../../syntax.md) for bracket and fallback encoding.",
    "",
    renderNotes(pageMetadata),
    "",
  ].join("\n");
}

export function renderPropertyReference({ category, property, groups, rows, pageMetadata }) {
  if (category === "bases" && property === "variable") return renderVariableReference(pageMetadata);

  const intro = learningIntroForProperty(category, property, rows).split(" TeaCSS exposes")[0];
  const matchingGroups = propertyGroups(groups, property);
  const guidance = PROPERTY_VALUE_GUIDANCE[`${category}/${property}`];
  const hasCompositionGuide = Boolean(CATEGORY_GUIDANCE[category]);

  return [
    `# ${code(property)}`,
    "",
    intro,
    "",
    ...(hasCompositionGuide ? [`See [${category} composition](index.md) before combining this form with related utilities.`, ""] : []),
    "## Accepted forms",
    "",
    "Names shown are valid; do not infer others. Custom values require a listed arbitrary or variable form.",
    "",
    renderValueProfiles(matchingGroups, rows, pageMetadata),
    ...(guidance ? ["## Usage notes", "", guidance, ""] : []),
    renderNotes(pageMetadata),
    "",
  ].join("\n");
}

export function renderCategoryIndex({ category, groups, categoryMetadata }) {
  const properties = propertyNames(groups);
  const guidance = CATEGORY_GUIDANCE[category];
  return [
    `# Standard: ${category}`,
    "",
    `This category contains ${properties.length} focused property references. Stable, direct rules are the default; the Notes column shows exceptions.`,
    "",
    "| Property | Public forms | Notes |",
    "| --- | --- | --- |",
    ...properties.map((property) => {
      const propertyMetadata = categoryMetadata[property];
      const publicForms = propertyGroups(groups, property).flatMap((group) => (group.bare ? group.values : group.prefixes.map((prefix) => `${prefix}:`)));
      const notes = [propertyMetadata.tier !== "stable" ? propertyMetadata.tier : "", propertyMetadata.kind !== "direct" ? propertyMetadata.kind : "", propertyMetadata.browserGate ? "browser-gated" : ""].filter(Boolean);
      return `| [${code(property)}](${property}.md) | ${unique(publicForms).map(code).join(", ")} | ${notes.map(code).join(", ") || "—"} |`;
    }),
    "",
    ...(guidance ? [guidance, ""] : []),
    "[Back to the Standard property index](../index.md).",
    "",
  ].join("\n");
}

export function createStandardSkillReferences({ categoriesInput = categories, tablesInput = tables, metadataInput = metadata } = {}) {
  const files = new Map();
  const categoryRows = [];

  for (const [category, groups] of Object.entries(categoriesInput)) {
    const pages = tablesInput[category] ?? {};
    const categoryMetadata = metadataInput[category] ?? {};
    const properties = propertyNames(groups);

    files.set(`${category}/index.md`, renderCategoryIndex({ category, groups, categoryMetadata }));
    for (const property of properties) {
      files.set(
        `${category}/${property}.md`,
        renderPropertyReference({
          category,
          property,
          groups,
          rows: pages[property] ?? [],
          pageMetadata: categoryMetadata[property],
        }),
      );
    }
    categoryRows.push({ category, properties: properties.length, examples: properties.slice(0, 3) });
  }

  const propertyCount = categoryRows.reduce((total, row) => total + row.properties, 0);
  files.set(
    "index.md",
    [
      "# Standard Property Index",
      "",
      `The standard preset documents ${propertyCount} focused property pages across ${categoryRows.length} categories.`,
      "",
      "Search directly when you know the CSS property or TeaCSS prefix; use a category index only when exploring a whole CSS area. Each property page gives prefix-specific value families, safe spellings, examples, and non-default status. From the skill directory:",
      "",
      "```sh",
      "rg --files references/standard | rg '/border-radius\\.md$'",
      "rg -l --glob '!**/index.md' --fixed-strings '`radius:`' references/standard",
      "```",
      "",
      "| Category | Properties | Representative concerns |",
      "| --- | ---: | --- |",
      ...categoryRows.map((row) => `| [${row.category}](${row.category}/index.md) | ${row.properties} | ${row.examples.map(code).join(", ")} |`),
      "",
      "For common value grammar and non-property Standard features, read [Standard preset](../standard-preset.md), [palette](../palette.md), [conditions](../conditions.md), [responsive design](../responsive.md), and [shortcuts](../standard-shortcuts.md).",
      "",
    ].join("\n"),
  );
  return new Map([...files].map(([path, contents]) => [path, markdownFile(contents)]));
}

export function createConceptSkillReferences() {
  return new Map([
    ["palette.md", markdownFile(renderPaletteReference())],
    ["coverage.md", markdownFile(renderCoverageReference())],
  ]);
}

function listMarkdownFiles(directory) {
  if (!existsSync(directory)) return [];
  const files = [];
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...listMarkdownFiles(path));
    else if (entry.name.endsWith(".md")) files.push(path);
  }
  return files;
}

function removeEmptyDirectories(directory) {
  if (!existsSync(directory)) return;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) removeEmptyDirectories(join(directory, entry.name));
  }
  if (directory !== STANDARD_DIR && readdirSync(directory).length === 0) rmdirSync(directory);
}

export function inspectStandardSkillReferences(files, { outputDir = STANDARD_DIR } = {}) {
  const stale = [];
  const expectedPaths = new Set();
  for (const [relativePath, expected] of files) {
    const path = join(outputDir, relativePath);
    expectedPaths.add(path);
    if (!existsSync(path) || readFileSync(path, "utf8") !== expected) stale.push(path);
  }
  const extra = listMarkdownFiles(outputDir).filter((path) => !expectedPaths.has(path));
  return { stale, extra };
}

export function writeStandardSkillReferences(files, { outputDir = STANDARD_DIR } = {}) {
  const expectedPaths = new Set();
  for (const [relativePath, contents] of files) {
    const path = join(outputDir, relativePath);
    expectedPaths.add(path);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
  }
  for (const path of listMarkdownFiles(outputDir)) {
    if (!expectedPaths.has(path)) unlinkSync(path);
  }
  removeEmptyDirectories(outputDir);
}

export function inspectConceptSkillReferences(files, { outputDir = REFERENCES_DIR } = {}) {
  const stale = [];
  for (const [relativePath, expected] of files) {
    const path = join(outputDir, relativePath);
    if (!existsSync(path) || readFileSync(path, "utf8") !== expected) stale.push(path);
  }
  return { stale };
}

export function writeConceptSkillReferences(files, { outputDir = REFERENCES_DIR } = {}) {
  for (const [relativePath, contents] of files) {
    const path = join(outputDir, relativePath);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, contents);
  }
}

if (import.meta.main) {
  const standardFiles = createStandardSkillReferences();
  const conceptFiles = createConceptSkillReferences();
  if (check) {
    const { stale: staleStandard, extra } = inspectStandardSkillReferences(standardFiles);
    const { stale: staleConcept } = inspectConceptSkillReferences(conceptFiles);
    if (staleStandard.length || staleConcept.length || extra.length) {
      const paths = [...staleStandard, ...staleConcept, ...extra].map((path) => relative(process.cwd(), path));
      console.error(`✖ generated TeaCSS skill references are stale: ${paths.join(", ")}. Run: bun run gen:skill`);
      process.exit(1);
    }
  } else {
    writeStandardSkillReferences(standardFiles);
    writeConceptSkillReferences(conceptFiles);
  }

  console.log(`gen:skill${check ? " --check" : ""} — ${standardFiles.size - 1} category/property files + index and ${conceptFiles.size} concept references`);
}
