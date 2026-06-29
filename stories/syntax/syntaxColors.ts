export type SyntaxColorRole = "property" | "value" | "bare" | "condition" | "separator" | "combinator" | "important" | "variable" | "bracket" | "group";

// Mirrors the VS Code extension's dark semantic-token palette.
export const SYNTAX_COLORS: Record<SyntaxColorRole, string> = {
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
