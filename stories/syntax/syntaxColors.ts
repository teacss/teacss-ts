export type SyntaxColorRole = "property" | "value" | "bare" | "condition" | "separator" | "combinator" | "important" | "variable" | "bracket" | "group";

export const ROLE_TO_VSCODE_TOKEN: Record<SyntaxColorRole, string> = {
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

// Mirrors the VS Code extension's dark semantic-token palette.
export const SYNTAX_DARK_COLORS: Record<SyntaxColorRole, string> = {
  property: "#AFCEF6",
  value: "#D2A3FF",
  bare: "#BFA3E6",
  condition: "#67C7C9",
  separator: "#F390B3",
  combinator: "#BDBDC2",
  important: "#DFAE5E",
  variable: "#9A93B8",
  bracket: "#C5B698",
  group: "#A1A1A7",
};

// Mirrors the VS Code extension's `[*Light*]` semantic-token palette.
export const SYNTAX_LIGHT_COLORS: Record<SyntaxColorRole, string> = {
  property: "#146de0",
  value: "#835bce",
  bare: "#a24eb1",
  condition: "#2a7d7f",
  separator: "#de135a",
  combinator: "#71717b",
  important: "#96671a",
  variable: "#746a9d",
  bracket: "#836f47",
  group: "#6f6f77",
};

export const SYNTAX_COLOR_VARS: Record<SyntaxColorRole, string> = {
  property: `var(--syntax-property-color, ${SYNTAX_LIGHT_COLORS.property})`,
  value: `var(--syntax-value-color, ${SYNTAX_LIGHT_COLORS.value})`,
  bare: `var(--syntax-bare-color, ${SYNTAX_LIGHT_COLORS.bare})`,
  condition: `var(--syntax-condition-color, ${SYNTAX_LIGHT_COLORS.condition})`,
  separator: `var(--syntax-separator-color, ${SYNTAX_LIGHT_COLORS.separator})`,
  combinator: `var(--syntax-combinator-color, ${SYNTAX_LIGHT_COLORS.combinator})`,
  important: `var(--syntax-important-color, ${SYNTAX_LIGHT_COLORS.important})`,
  variable: `var(--syntax-variable-color, ${SYNTAX_LIGHT_COLORS.variable})`,
  bracket: `var(--syntax-bracket-color, ${SYNTAX_LIGHT_COLORS.bracket})`,
  group: `var(--syntax-group-color, ${SYNTAX_LIGHT_COLORS.group})`,
};

const syntaxColorDeclarations = (colors: Record<SyntaxColorRole, string>) =>
  Object.entries(colors)
    .map(([role, color]) => `--syntax-${role}-color: ${color};`)
    .join("");

export const SYNTAX_COLOR_STYLE = `
:root,
.light {
  ${syntaxColorDeclarations(SYNTAX_LIGHT_COLORS)}
  --syntax-panel-background: #ffffff;
  --syntax-panel-border: color-mix(in oklab, currentColor 13%, transparent);
  --syntax-section-border: color-mix(in oklab, currentColor 10%, transparent);
  --syntax-label-color: color-mix(in oklab, currentColor 58%, transparent);
  --syntax-count-color: color-mix(in oklab, currentColor 42%, transparent);
}

.dark {
  ${syntaxColorDeclarations(SYNTAX_DARK_COLORS)}
  --syntax-panel-background: #2d2a2e;
  --syntax-panel-border: #3a373b;
  --syntax-section-border: #3a373b;
  --syntax-label-color: #939293;
  --syntax-count-color: #6a686b;
}
`;
