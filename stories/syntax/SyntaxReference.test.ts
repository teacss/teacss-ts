import { expect, test } from "bun:test";
import vscodePackage from "../../packages-integrations/vscode/package.json";
import { SYNTAX_COLORS, type SyntaxColorRole } from "./syntaxColors";

type VscodePackage = {
  contributes: {
    configurationDefaults: {
      "editor.semanticTokenColorCustomizations": {
        rules: Record<string, string>;
      };
    };
  };
};

const vscodeRules = (vscodePackage as VscodePackage).contributes.configurationDefaults["editor.semanticTokenColorCustomizations"].rules;

const ROLE_TO_VSCODE_TOKEN: Record<SyntaxColorRole, string> = {
  property: "property.teacss",
  value: "keyword.teacss",
  bare: "class.teacss",
  condition: "keyword.pseudoClass.teacss",
  separator: "operator.teacss",
  combinator: "operator.combinator.teacss",
  important: "operator.important.teacss",
  variable: "operator.variable.teacss",
  bracket: "operator.bracket.teacss",
  group: "operator.group.teacss",
};

test("Storybook syntax colors mirror the VS Code dark palette", () => {
  const expected: Record<SyntaxColorRole, string> = {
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

  expect(SYNTAX_COLORS).toEqual(expected);
});
