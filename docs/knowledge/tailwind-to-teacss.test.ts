import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { createGenerator } from "../../packages-engine/core/src/index";
import { presetStandard } from "../../packages-presets/preset-standard/src/index";

const source = readFileSync(new URL("./tailwind-to-teacss.md", import.meta.url), "utf8");

function tableCells(line: string) {
  const cells: string[] = [];
  let cell = "";
  let inCode = false;

  for (const character of line) {
    if (character === "`") inCode = !inCode;
    if (character === "|" && !inCode) {
      cells.push(cell);
      cell = "";
    } else {
      cell += character;
    }
  }

  cells.push(cell);
  return cells.slice(1, -1).map((value) => value.trim());
}

describe("Tailwind to TeaCSS mapping", () => {
  it("keeps every copyable TeaCSS table example generatable", async () => {
    const generator = await createGenerator({ presets: [presetStandard()] });
    const invalidExamples: string[] = [];
    let section = "";

    for (const line of source.split("\n")) {
      if (line.startsWith("## ")) section = line.slice(3);
      if (!line.startsWith("|")) continue;

      const cells = tableCells(line);
      if (cells.length !== 2 || cells[0] === "Tailwind" || cells[0].startsWith("---")) continue;

      for (const match of cells[1].matchAll(/`([^`]+)`/g)) {
        const example = match[1];
        if (example.startsWith(":where(")) continue;

        for (const token of example.split(/\s+/)) {
          const candidate = token.startsWith("@") ? `p:0${token}` : token;
          const generated = await generator.generate(candidate, { minify: true, preflights: false });
          if (!generated.css.trim()) invalidExamples.push(`${section}: ${token}`);
        }
      }
    }

    expect(invalidExamples).toEqual([]);
  });

  it("preserves logical axes and Tailwind default environment values", () => {
    expect(source.includes("`i-t:0` `i-a:4` `i-b:-2` `i-l:1/2`")).toEqual(true);
    expect(source.includes("`p:4` `p-a:4` `p-c:2` `p-t:1` `p-s:3` `p-e:3`")).toEqual(true);
    expect(source.includes("`space-a:4` / `space-c:2` / `space-a:-2`")).toEqual(true);
    expect(source.includes("`border-a-width:1 border-a-style:solid`")).toEqual(true);
    expect(source.includes("`@min-[640px]` `@min-[768px]` `@min-[1024px]` `@min-[1280px]` `@min-[1536px]`")).toEqual(true);
    expect(source.includes("`@media(prefers-color-scheme:dark)` / `@dark`")).toEqual(true);
    expect(source.includes("`@hover@media(hover:hover)`")).toEqual(true);
  });
});
