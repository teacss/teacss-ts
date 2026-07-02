import { expect, test } from "bun:test";
import vscodePackage from "../../packages-integrations/vscode/package.json";
import { ROLE_TO_VSCODE_TOKEN, SYNTAX_COLOR_VARS, SYNTAX_DARK_COLORS, SYNTAX_LIGHT_COLORS, type SyntaxColorRole } from "./syntaxColors";

type VscodePackage = {
  contributes: {
    configurationDefaults: {
      "editor.semanticTokenColorCustomizations": {
        rules: Record<string, string>;
        "[*Light*]": {
          rules: Record<string, string>;
        };
      };
    };
  };
};

const vscodeColors = (vscodePackage as VscodePackage).contributes.configurationDefaults["editor.semanticTokenColorCustomizations"];
const vscodeRules = vscodeColors.rules;
const vscodeLightRules = vscodeColors["[*Light*]"].rules;

test("Storybook syntax colors mirror the VS Code dark and light palettes", () => {
  const expectedDark: Record<SyntaxColorRole, string> = {
    property: vscodeRules[ROLE_TO_VSCODE_TOKEN.property],
    value: vscodeRules[ROLE_TO_VSCODE_TOKEN.value],
    bare: vscodeRules[ROLE_TO_VSCODE_TOKEN.bare],
    condition: vscodeRules[ROLE_TO_VSCODE_TOKEN.condition],
    separator: vscodeRules[ROLE_TO_VSCODE_TOKEN.separator],
    combinator: vscodeRules[ROLE_TO_VSCODE_TOKEN.combinator],
    important: vscodeRules[ROLE_TO_VSCODE_TOKEN.important],
    variable: vscodeRules[ROLE_TO_VSCODE_TOKEN.variable],
    bracket: vscodeRules[ROLE_TO_VSCODE_TOKEN.bracket],
    group: vscodeRules[ROLE_TO_VSCODE_TOKEN.group],
  };
  const expectedLight: Record<SyntaxColorRole, string> = {
    property: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.property],
    value: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.value],
    bare: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.bare],
    condition: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.condition],
    separator: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.separator],
    combinator: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.combinator],
    important: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.important],
    variable: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.variable],
    bracket: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.bracket],
    group: vscodeLightRules[ROLE_TO_VSCODE_TOKEN.group],
  };

  expect(SYNTAX_DARK_COLORS).toEqual(expectedDark);
  expect(SYNTAX_LIGHT_COLORS).toEqual(expectedLight);
  expect(SYNTAX_COLOR_VARS.property).toBe(`var(--syntax-property-color, ${SYNTAX_LIGHT_COLORS.property})`);
});
