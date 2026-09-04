import ts from "typescript";

export type StandardStoryCall = {
  category: string;
  property: string;
  demo: string | null;
};

export type StandardStoryExport = StandardStoryCall & {
  exportName: string;
};

type ParsedStandardStoryExport = StandardStoryExport & {
  direct: boolean;
};

function unwrapExpression(expression: ts.Expression | undefined): ts.Expression | undefined {
  while (expression && (ts.isParenthesizedExpression(expression) || ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression) || ts.isNonNullExpression(expression) || ts.isTypeAssertionExpression(expression))) {
    expression = expression.expression;
  }
  return expression;
}

function standardStoryFactories(sourceFile: ts.SourceFile): ReadonlyMap<string, string> {
  const factories = new Map<string, string>();

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement) || !(statement.declarationList.flags & ts.NodeFlags.Const)) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name)) continue;
      const initializer = unwrapExpression(declaration.initializer);
      if (!initializer || !ts.isCallExpression(initializer) || !ts.isIdentifier(initializer.expression) || initializer.expression.text !== "standardStories") continue;
      const [category] = initializer.arguments;
      if (initializer.arguments.length === 1 && ts.isStringLiteral(category)) factories.set(declaration.name.text, category.text);
    }
  }

  return factories;
}

function standardStoryCall(expression: ts.Expression | undefined, factories: ReadonlyMap<string, string>): StandardStoryCall | null {
  expression = unwrapExpression(expression);
  if (!expression || !ts.isCallExpression(expression) || !ts.isIdentifier(expression.expression)) return null;

  if (expression.expression.text === "standardStory") {
    if (expression.arguments.length < 2 || expression.arguments.length > 3) return null;

    const [category, property, demo] = expression.arguments;
    if (!ts.isStringLiteral(category) || !ts.isStringLiteral(property) || (demo != null && !ts.isIdentifier(demo))) return null;
    return {
      category: category.text,
      property: property.text,
      demo: demo?.text ?? null,
    };
  }

  const category = factories.get(expression.expression.text);
  if (category == null || expression.arguments.length < 1 || expression.arguments.length > 2) return null;
  const [property, demo] = expression.arguments;
  if (!ts.isStringLiteral(property) || (demo != null && !ts.isIdentifier(demo))) return null;
  return {
    category,
    property: property.text,
    demo: demo?.text ?? null,
  };
}

function standardStoryInitializer(initializer: ts.Expression | undefined, factories: ReadonlyMap<string, string>): (StandardStoryCall & { direct: boolean }) | null {
  initializer = unwrapExpression(initializer);
  const directCall = standardStoryCall(initializer, factories);
  if (directCall) return { ...directCall, direct: true };
  if (!initializer || !ts.isObjectLiteralExpression(initializer)) return null;

  const firstProperty = initializer.properties[0];
  if (!firstProperty || !ts.isSpreadAssignment(firstProperty)) return null;
  const spreadCall = standardStoryCall(firstProperty.expression, factories);
  return spreadCall == null ? null : { ...spreadCall, direct: false };
}

function parsedStandardStoryExports(source: string): ParsedStandardStoryExport[] {
  const sourceFile = ts.createSourceFile("standard-story.tsx", source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const factories = standardStoryFactories(sourceFile);
  const stories: ParsedStandardStoryExport[] = [];

  for (const statement of sourceFile.statements) {
    if (!ts.isVariableStatement(statement) || !(statement.declarationList.flags & ts.NodeFlags.Const)) continue;
    if (!statement.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) continue;

    for (const declaration of statement.declarationList.declarations) {
      if (!ts.isIdentifier(declaration.name)) continue;
      const story = standardStoryInitializer(declaration.initializer, factories);
      if (story) stories.push({ ...story, exportName: declaration.name.text });
    }
  }

  return stories;
}

function storyExport({ direct: _direct, ...story }: ParsedStandardStoryExport): StandardStoryExport {
  return story;
}

export function parseStandardStories(source: string): StandardStoryCall[] {
  return parsedStandardStoryExports(source).map(({ category, property, demo }) => ({ category, property, demo }));
}

export function parseStandardStoryExports(source: string): StandardStoryExport[] {
  return parsedStandardStoryExports(source).map(storyExport);
}

export function parseDirectStandardStoryExports(source: string): StandardStoryExport[] {
  return parsedStandardStoryExports(source)
    .filter((story) => story.direct)
    .map(storyExport);
}
