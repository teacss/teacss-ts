import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { syntaxColorRole, syntaxColorRuns } from "./syntaxColors";

const stories = fileURLToPath(new URL("../..", import.meta.url));
const runs = (token: string) => syntaxColorRuns(token).map(({ text, role }) => [text, role ?? null]);

function catalogedTokens() {
  const tokens = new Set<string>();
  const tables = `${stories}standard/_vocab/tables.generated`;
  for (const file of readdirSync(tables)) {
    for (const rows of Object.values(JSON.parse(readFileSync(`${tables}/${file}`, "utf8"))) as { class: string }[][]) for (const row of rows) tokens.add(row.class);
  }
  for (const section of readdirSync(`${stories}official`, { withFileTypes: true })) {
    if (!section.isDirectory()) continue;
    for (const file of readdirSync(`${stories}official/${section.name}`)) {
      if (file.endsWith(".usage.json")) for (const name of Object.keys(JSON.parse(readFileSync(`${stories}official/${section.name}/${file}`, "utf8")))) tokens.add(name);
    }
  }
  return [...tokens];
}

describe("syntax color runs", () => {
  it("takes the editor's color for each semantic token role", () => {
    expect(syntaxColorRole({ type: "property", modifiers: [] })).toBe("property");
    expect(syntaxColorRole({ type: "class", modifiers: [] })).toBe("bare");
    expect(syntaxColorRole({ type: "enumMember", modifiers: [] })).toBe("value");
    expect(syntaxColorRole({ type: "operator", modifiers: [] })).toBe("separator");
    expect(syntaxColorRole({ type: "operator", modifiers: ["condition"] })).toBe("separator");
    expect(syntaxColorRole({ type: "operator", modifiers: ["bracket"] })).toBe("bracket");
    expect(syntaxColorRole({ type: "keyword", modifiers: ["query"] })).toBe("condition");
    expect(syntaxColorRole({ type: "type", modifiers: ["pseudoElement"] })).toBe("condition");
  });

  it("splits a class the way the teacss-rs language server does", () => {
    expect(runs("accent-color:[#abc]")).toEqual([
      ["accent-color", "property"],
      [":", "separator"],
      ["[", "bracket"],
      ["#abc", "value"],
      ["]", "bracket"],
    ]);
    expect(runs("p:4!@hover@md")).toEqual([
      ["p", "property"],
      [":", "separator"],
      ["4", "value"],
      ["!", "important"],
      ["@", "separator"],
      ["hover", "condition"],
      ["@", "separator"],
      ["md", "condition"],
    ]);
    expect(runs("btn--primary")).toEqual([["btn--primary", "bare"]]);
    expect(runs("{p:4;m:2}@hover").map(([text]) => text)).toEqual(["{", "p", ":", "4", ";", "m", ":", "2", "}", "@", "hover"]);
  });

  it("colors every character of every catalogued class", () => {
    const tokens = catalogedTokens();
    expect(tokens.length).toBeGreaterThan(20_000);
    const wrong = tokens.filter((token) => {
      const parts = syntaxColorRuns(token);
      return parts.map(({ text }) => text).join("") !== token || parts.some(({ role }) => !role);
    });
    expect(wrong).toEqual([]);
  });
});
