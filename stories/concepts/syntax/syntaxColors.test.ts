import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { presetStandard } from "@teacss/preset-standard";
import { createContext } from "@teacss/runtime";
import { ROLE_TO_VSCODE_TOKEN, SYNTAX_BACKGROUND_CLASS_NAMES, SYNTAX_DARK_COLORS, SYNTAX_LIGHT_COLORS, SYNTAX_TEXT_CLASS_NAMES, SYNTAX_THEME_CLASS_NAME, type SyntaxColorRole } from "./syntaxColors";

describe("syntax color utilities", () => {
  it("maps every tokenizer role to an explicit TeaCSS text utility", () => {
    expect(SYNTAX_TEXT_CLASS_NAMES.property).toEqual("text-color:$syntax-property-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.value).toEqual("text-color:$syntax-value-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.bare).toEqual("text-color:$syntax-bare-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.condition).toEqual("text-color:$syntax-condition-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.separator).toEqual("text-color:$syntax-separator-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.combinator).toEqual("text-color:$syntax-combinator-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.important).toEqual("text-color:$syntax-important-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.variable).toEqual("text-color:$syntax-variable-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.bracket).toEqual("text-color:$syntax-bracket-color");
    expect(SYNTAX_TEXT_CLASS_NAMES.group).toEqual("text-color:$syntax-group-color");
  });

  it("maps every tokenizer role to an explicit TeaCSS swatch utility", () => {
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.property).toEqual("bg-color:$syntax-property-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.value).toEqual("bg-color:$syntax-value-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.bare).toEqual("bg-color:$syntax-bare-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.condition).toEqual("bg-color:$syntax-condition-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.separator).toEqual("bg-color:$syntax-separator-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.combinator).toEqual("bg-color:$syntax-combinator-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.important).toEqual("bg-color:$syntax-important-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.variable).toEqual("bg-color:$syntax-variable-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.bracket).toEqual("bg-color:$syntax-bracket-color");
    expect(SYNTAX_BACKGROUND_CLASS_NAMES.group).toEqual("bg-color:$syntax-group-color");
  });

  it("keeps the TeaCSS theme utilities synchronized with the extension palettes", () => {
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-property-color:${SYNTAX_LIGHT_COLORS.property}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-property-color:${SYNTAX_DARK_COLORS.property}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-value-color:${SYNTAX_LIGHT_COLORS.value}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-value-color:${SYNTAX_DARK_COLORS.value}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-condition-color:${SYNTAX_LIGHT_COLORS.condition}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-condition-color:${SYNTAX_DARK_COLORS.condition}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-bare-color:${SYNTAX_LIGHT_COLORS.bare}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-bare-color:${SYNTAX_DARK_COLORS.bare}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-separator-color:${SYNTAX_LIGHT_COLORS.separator}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-separator-color:${SYNTAX_DARK_COLORS.separator}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-combinator-color:${SYNTAX_LIGHT_COLORS.combinator}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-combinator-color:${SYNTAX_DARK_COLORS.combinator}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-important-color:${SYNTAX_LIGHT_COLORS.important}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-important-color:${SYNTAX_DARK_COLORS.important}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-variable-color:${SYNTAX_LIGHT_COLORS.variable}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-variable-color:${SYNTAX_DARK_COLORS.variable}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-bracket-color:${SYNTAX_LIGHT_COLORS.bracket}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-bracket-color:${SYNTAX_DARK_COLORS.bracket}@dark`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-group-color:${SYNTAX_LIGHT_COLORS.group}`)).toEqual(true);
    expect(SYNTAX_THEME_CLASS_NAME.includes(`$syntax-group-color:${SYNTAX_DARK_COLORS.group}@dark`)).toEqual(true);
    const extension = JSON.parse(readFileSync(new URL("../../../packages-integrations/vscode/package.json", import.meta.url), "utf8"));
    const palette = extension.contributes.configurationDefaults["editor.semanticTokenColorCustomizations"];
    for (const role of Object.keys(ROLE_TO_VSCODE_TOKEN) as SyntaxColorRole[]) {
      const token = ROLE_TO_VSCODE_TOKEN[role];
      expect(SYNTAX_LIGHT_COLORS[role]).toEqual(palette["[*Light*]"].rules[token]);
      expect(SYNTAX_DARK_COLORS[role]).toEqual(palette.rules[token]);
    }
  });

  it("emits editor colors from the TypeScript helper through the runtime pipeline", async () => {
    const path = fileURLToPath(new URL("./syntaxColors.ts", import.meta.url));
    const source = readFileSync(path, "utf8");
    const context = createContext({ presets: [presetStandard()] });
    await context.ready;

    expect(context.filter(source, path)).toEqual(true);
    await context.extract(source, path);
    const { css } = await context.generator.generate(context.tokens, { preflights: false });
    expect(css.includes("--syntax-property-color:#146de0;")).toEqual(true);
    expect(css.includes("--syntax-property-color:#AFCEF6;")).toEqual(true);
    expect(css.includes("color:var(--syntax-property-color);")).toEqual(true);
  });
});
