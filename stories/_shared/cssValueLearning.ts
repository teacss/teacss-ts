export type CssLearningDeclaration = {
  property: string;
  value: string;
};

export function cssLearningDeclarations(css: string): CssLearningDeclaration[] {
  return css
    .split(";")
    .map((decl) => decl.trim())
    .filter(Boolean)
    .map((decl) => {
      const i = decl.indexOf(":");
      if (i < 0) return null;
      return {
        property: decl.slice(0, i).trim(),
        value: decl.slice(i + 1).trim(),
      };
    })
    .filter((decl): decl is CssLearningDeclaration => Boolean(decl?.property));
}

function formatList(values: readonly string[]) {
  if (values.length === 0) return "";
  if (values.length === 1) return values[0] ?? "";
  if (values.length === 2) return `${values[0]} and ${values[1]}`;
  return `${values.slice(0, -1).join(", ")}, and ${values[values.length - 1]}`;
}

export function explainCssDeclarations(css: string) {
  const declarations = cssLearningDeclarations(css);
  if (declarations.length === 0) return "No CSS declarations are emitted for this token.";

  const publicDeclarations = declarations.filter((decl) => !decl.property.startsWith("--"));
  const helperDeclarations = declarations.filter((decl) => decl.property.startsWith("--"));

  if (publicDeclarations.length === 1) {
    const [decl] = publicDeclarations;
    return `Sets ${decl.property} to ${decl.value}.`;
  }

  if (publicDeclarations.length > 1) {
    const publicSummary = `Sets ${formatList(publicDeclarations.map((decl) => decl.property))} together.`;
    if (helperDeclarations.length === 0) return publicSummary;
    return `${publicSummary} Helper ${formatList(helperDeclarations.map((decl) => decl.property))} custom ${helperDeclarations.length === 1 ? "property supports" : "properties support"} the generated value.`;
  }

  if (helperDeclarations.length === 1) {
    const [decl] = helperDeclarations;
    return `Defines ${decl.property} as ${decl.value}.`;
  }

  return `Defines ${formatList(helperDeclarations.map((decl) => decl.property))} custom properties.`;
}
