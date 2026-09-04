import type { ReactNode } from "react";

export type CodeLanguage = "auto" | "css" | "html" | "json" | "shell" | "teacss" | "text" | "ts";

type TokenPattern = {
  className: string;
  pattern: RegExp;
};

const stringPattern = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`/g;
const commentPattern = /\/\/.*|\/\*.*?\*\//g;

const cssPatterns: readonly TokenPattern[] = [
  { className: "syntax-comment", pattern: /\/\*.*?\*\//g },
  { className: "syntax-string", pattern: stringPattern },
  { className: "syntax-at-rule", pattern: /@[a-zA-Z-]+/g },
  { className: "syntax-variable", pattern: /--[a-zA-Z0-9-]+|\$[a-zA-Z0-9_-]+/g },
  { className: "syntax-selector", pattern: /(?:\\.|[.#]?[a-zA-Z0-9_-])+(?:\\:[a-zA-Z0-9_-]+|\\\[[^\]]+\\\])*(?=\s*\{)/g },
  { className: "syntax-property", pattern: /\b[a-zA-Z-]+(?=\s*:)/g },
  { className: "syntax-number", pattern: /#[0-9a-fA-F]{3,8}\b|\b-?\d+(?:\.\d+)?(?:px|rem|em|%|s|ms|fr|deg)?\b/g },
  { className: "syntax-function", pattern: /\b[a-zA-Z-]+(?=\()/g },
  { className: "syntax-punctuation", pattern: /[{}:;(),]/g },
];

const htmlPatterns: readonly TokenPattern[] = [
  { className: "syntax-comment", pattern: /<!--.*?-->/g },
  { className: "syntax-string", pattern: stringPattern },
  { className: "syntax-tag", pattern: /<\/?[A-Za-z][A-Za-z0-9.-]*/g },
  { className: "syntax-attribute", pattern: /\b[A-Za-z_:][A-Za-z0-9_:.-]*(?==)/g },
  { className: "syntax-punctuation", pattern: /[</>=]/g },
];

const jsonPatterns: readonly TokenPattern[] = [
  { className: "syntax-key", pattern: /"(?:\\.|[^"\\])*"(?=\s*:)/g },
  { className: "syntax-string", pattern: /"(?:\\.|[^"\\])*"/g },
  { className: "syntax-literal", pattern: /\b(?:false|null|true)\b/g },
  { className: "syntax-number", pattern: /\b-?\d+(?:\.\d+)?\b/g },
  { className: "syntax-punctuation", pattern: /[{}[\]:,]/g },
];

const teacssPatterns: readonly TokenPattern[] = [
  { className: "syntax-condition", pattern: /@[a-zA-Z0-9_./[\]()%=-]+/g },
  { className: "syntax-variable", pattern: /\$[a-zA-Z0-9_-]+(?:\|[^\s;{}]+)?/g },
  { className: "syntax-property", pattern: /\b[a-zA-Z][\w-]*(?=:)/g },
  { className: "syntax-value", pattern: /:[^\s;{}@!]+/g },
  { className: "syntax-punctuation", pattern: /[!{};]/g },
];

const tsPatterns: readonly TokenPattern[] = [
  { className: "syntax-comment", pattern: commentPattern },
  { className: "syntax-string", pattern: stringPattern },
  { className: "syntax-keyword", pattern: /\b(?:async|await|class|const|default|else|export|false|from|function|if|import|let|new|null|return|true|undefined|var)\b/g },
  { className: "syntax-function", pattern: /\b[A-Za-z_$][\w$]*(?=\()/g },
  { className: "syntax-tag", pattern: /<\/?[A-Za-z][A-Za-z0-9.-]*/g },
  { className: "syntax-attribute", pattern: /\b[A-Za-z_:][A-Za-z0-9_:.-]*(?==)/g },
  { className: "syntax-number", pattern: /\b-?\d+(?:\.\d+)?\b/g },
  { className: "syntax-punctuation", pattern: /[{}[\]().,;:=<>/]/g },
];

function classForShellToken(token: string, tokenIndex: number) {
  if (/^["']/.test(token)) return "syntax-string";
  if (token.startsWith("-")) return "syntax-flag";
  if (tokenIndex === 0) return "syntax-command";
  if (tokenIndex === 1 && /^(add|build|install|remove|run|test)$/.test(token)) return "syntax-subcommand";
  if (token.includes("teacss") || token.startsWith("@")) return "syntax-package";
  return null;
}

function detectLanguage(code: string): Exclude<CodeLanguage, "auto"> {
  const trimmed = code.trim();
  if (!trimmed) return "text";
  if (/^(?:bun|npm|teacss)\s/m.test(trimmed)) return "shell";
  if (/^[{[]/.test(trimmed)) return "json";
  if (/<[A-Za-z][\s\S]*>/.test(trimmed)) return "html";
  if (/\b(?:import|export|defineConfig|className)\b/.test(trimmed)) return "ts";
  if (/@(?:custom|preset|source|teacss)\b|\/\*[\s\S]*?\*\//.test(trimmed)) return "css";
  if (/^[\s\S]*(?:[a-zA-Z][\w-]*:[^\s]+|@[a-zA-Z])/.test(trimmed)) return "teacss";
  return "text";
}

function tokenizeWithPatterns(line: string, patterns: readonly TokenPattern[]) {
  const nodes: ReactNode[] = [];
  let position = 0;
  let tokenIndex = 0;

  while (position < line.length) {
    let best: { className: string; index: number; text: string } | null = null;
    for (const { className, pattern } of patterns) {
      pattern.lastIndex = position;
      const match = pattern.exec(line);
      if (!match?.[0]) continue;
      if (!best || match.index < best.index) best = { className, index: match.index, text: match[0] };
    }

    if (!best) {
      nodes.push(line.slice(position));
      break;
    }

    if (best.index > position) nodes.push(line.slice(position, best.index));
    nodes.push(
      <span key={`${best.className}-${best.index}-${tokenIndex++}`} className={best.className}>
        {best.text}
      </span>,
    );
    position = best.index + best.text.length;
  }

  return nodes;
}

function highlightShellLine(line: string) {
  if (line.trimStart().startsWith("#")) return <span className="syntax-comment">{line}</span>;
  let shellTokenIndex = 0;
  return line.split(/(\s+)/).map((part, index) => {
    if (/^\s+$/.test(part)) return part;
    const className = classForShellToken(part, shellTokenIndex++);
    return className ? (
      <span key={`${part}-${index}`} className={className}>
        {part}
      </span>
    ) : (
      part
    );
  });
}

function highlightLine(line: string, language: Exclude<CodeLanguage, "auto">) {
  if (language === "shell") return highlightShellLine(line);
  if (language === "css") return tokenizeWithPatterns(line, cssPatterns);
  if (language === "html") return tokenizeWithPatterns(line, htmlPatterns);
  if (language === "json") return tokenizeWithPatterns(line, jsonPatterns);
  if (language === "teacss") return tokenizeWithPatterns(line, teacssPatterns);
  if (language === "ts") return tokenizeWithPatterns(line, tsPatterns);
  return line;
}

export function HighlightedCode({ code, language = "auto" }: { code: string; language?: CodeLanguage }) {
  const resolved = language === "auto" ? detectLanguage(code) : language;
  if (resolved === "text") return <>{code}</>;
  const lines = code.split("\n");
  return (
    <>
      {lines.map((line, index) => (
        <span key={`${index}-${line}`}>
          {highlightLine(line, resolved)}
          {index < lines.length - 1 ? "\n" : null}
        </span>
      ))}
    </>
  );
}
