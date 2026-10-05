// @teacss-include: this TypeScript helper owns the literal token color utilities.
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

// Editor syntax colors are independent of the gallery primary/neutral roles.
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

// Keep these utilities literal so TeaCSS can discover every role at build time.
// The variables let the same token markup follow Storybook's light/dark class.
export const SYNTAX_THEME_CLASS_NAME =
  "$syntax-property-color:#146de0 $syntax-property-color:#AFCEF6@dark $syntax-value-color:#835bce $syntax-value-color:#D2A3FF@dark $syntax-bare-color:#a24eb1 $syntax-bare-color:#BFA3E6@dark $syntax-condition-color:#2a7d7f $syntax-condition-color:#67C7C9@dark $syntax-separator-color:#de135a $syntax-separator-color:#F390B3@dark $syntax-combinator-color:#71717b $syntax-combinator-color:#BDBDC2@dark $syntax-important-color:#96671a $syntax-important-color:#DFAE5E@dark $syntax-variable-color:#746a9d $syntax-variable-color:#9A93B8@dark $syntax-bracket-color:#836f47 $syntax-bracket-color:#C5B698@dark $syntax-group-color:#6f6f77 $syntax-group-color:#A1A1A7@dark $syntax-panel-background:#ffffff $syntax-panel-background:#2d2a2e@dark $syntax-panel-border:[color-mix(in_oklab,currentColor_13%,transparent)] $syntax-panel-border:#3a373b@dark $syntax-section-border:[color-mix(in_oklab,currentColor_10%,transparent)] $syntax-section-border:#3a373b@dark $syntax-label-color:[color-mix(in_oklab,currentColor_68%,transparent)] $syntax-label-color:#A9A4AD@dark $syntax-count-color:[color-mix(in_oklab,currentColor_68%,transparent)] $syntax-count-color:#A9A4AD@dark";

export const SYNTAX_TEXT_CLASS_NAMES = {
  property: "text-color:$syntax-property-color",
  value: "text-color:$syntax-value-color",
  bare: "text-color:$syntax-bare-color",
  condition: "text-color:$syntax-condition-color",
  separator: "text-color:$syntax-separator-color",
  combinator: "text-color:$syntax-combinator-color",
  important: "text-color:$syntax-important-color",
  variable: "text-color:$syntax-variable-color",
  bracket: "text-color:$syntax-bracket-color",
  group: "text-color:$syntax-group-color",
} satisfies Record<SyntaxColorRole, string>;

export const SYNTAX_BACKGROUND_CLASS_NAMES = {
  property: "bg-color:$syntax-property-color",
  value: "bg-color:$syntax-value-color",
  bare: "bg-color:$syntax-bare-color",
  condition: "bg-color:$syntax-condition-color",
  separator: "bg-color:$syntax-separator-color",
  combinator: "bg-color:$syntax-combinator-color",
  important: "bg-color:$syntax-important-color",
  variable: "bg-color:$syntax-variable-color",
  bracket: "bg-color:$syntax-bracket-color",
  group: "bg-color:$syntax-group-color",
} satisfies Record<SyntaxColorRole, string>;
