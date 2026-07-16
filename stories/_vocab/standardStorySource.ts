export type StandardStoryCall = {
  category: string;
  property: string;
  demo: string | null;
};

export type StandardStoryExport = StandardStoryCall & {
  exportName: string;
};

const standardStoryCallPattern = /standardStory\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*(?:,\s*([A-Za-z_$][\w$]*))?\s*\)/g;
const standardStoryExportPattern = /export\s+const\s+([A-Za-z_$][\w$]*)[^=]*=\s*(\{\s*\.\.\.\s*)?standardStory\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*(?:,\s*([A-Za-z_$][\w$]*))?\s*\)/g;

export function parseStandardStories(source: string): StandardStoryCall[] {
  return [...source.matchAll(standardStoryCallPattern)].map((match) => ({
    category: match[1],
    property: match[2],
    demo: match[3] ?? null,
  }));
}

function standardStoryExportFromMatch(match: RegExpMatchArray): StandardStoryExport {
  return {
    exportName: match[1],
    category: match[3],
    property: match[4],
    demo: match[5] ?? null,
  };
}

export function parseStandardStoryExports(source: string): StandardStoryExport[] {
  return [...source.matchAll(standardStoryExportPattern)].map(standardStoryExportFromMatch);
}

export function parseDirectStandardStoryExports(source: string): StandardStoryExport[] {
  return [...source.matchAll(standardStoryExportPattern)].filter((match) => match[2] == null).map(standardStoryExportFromMatch);
}
