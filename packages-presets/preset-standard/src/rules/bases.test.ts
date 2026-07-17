import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { assertMerge, assertRule } from "../../tests/testers";
import { presetStandard } from "../index";
import { cn } from "../merge";

describe("theme variables (#14)", () => {
  assertRule("m:$gap", ".m\\:\\$gap{margin:var(--gap);}");
  assertRule("p:$my-var", ".p\\:\\$my-var{padding:var(--my-var);}");

  assertRule("$size:2.5rem", ".\\$size\\:2\\.5rem{--size:2.5rem;}");
  assertRule("$gap:1rem", ".\\$gap\\:1rem{--gap:1rem;}");
  assertRule("$color-card-red:#f00", ".\\$color-card-red\\:\\#f00{--color-card-red:#f00;}");

  assertRule("$x:var(--y)", ".\\$x\\:var\\(--y\\){--x:var(--y);}");
  assertRule("$x:$y", ".\\$x\\:\\$y{--x:var(--y);}");
  assertRule("$x:$y|1rem", ".\\$x\\:\\$y\\|1rem{--x:var(--y, 1rem);}");
  assertRule("$x:$y,1rem", "");
  assertRule("$shadow:[0_0_4px_red]", ".\\$shadow\\:\\[0_0_4px_red\\]{--shadow:0 0 4px red;}");

  assertMerge(["m:$gap", "m:$my-var"], "m:$my-var");
  assertMerge(["p:$my-var", "p:$gap"], "p:$gap");
  assertMerge(["$gap:1rem", "$gap:2rem"], "$gap:2rem");
  assertMerge(["$x:var(--y)", "$x:$y"], "$x:$y");
  assertMerge(["$gap:1rem!", "$gap:2rem"], "$gap:1rem!");
  assertMerge(["$gap:1rem@hover", "$gap:2rem"], "$gap:1rem@hover $gap:2rem");
  assertMerge(["$gap:1rem@hover", "$gap:2rem@hover"], "$gap:2rem@hover");
  assertMerge(["$size:2.5rem", "$gap:1rem", "$color-card-red:#f00"], "$size:2.5rem $gap:1rem $color-card-red:#f00");
});

describe("reset cascade-wide all", () => {
  assertRule("reset:initial", ".reset\\:initial{all:initial;}");
  assertRule("reset:inherit", ".reset\\:inherit{all:inherit;}");
  assertRule("reset:unset", ".reset\\:unset{all:unset;}");
  assertRule("reset:revert", ".reset\\:revert{all:revert;}");
  assertRule("reset:revert-layer", ".reset\\:revert-layer{all:revert-layer;}");
  assertRule("reset:$reset", ".reset\\:\\$reset{all:var(--reset);}");
  assertRule("reset:none", "");
  assertRule("all:initial", "");
  assertRule("all:$reset", "");

  assertMerge(["reset:initial", "reset:unset"], "reset:unset");
  assertMerge(["p:4", "reset:unset"], "p:4 reset:unset");
  assertMerge(["reset:unset", "p:4"], "reset:unset p:4");
  assertMerge(["p:4!", "reset:unset"], "p:4! reset:unset");
  assertMerge(["reset:unset!", "p:4"], "reset:unset! p:4");
  assertMerge(["p:4@hover", "reset:unset"], "p:4@hover reset:unset");
  assertMerge(["p:4@hover", "reset:unset@hover"], "p:4@hover reset:unset@hover");
  assertMerge(["reset:unset", "p:4", "reset:initial"], "p:4 reset:initial");
  assertMerge(["reset:unset", "p:4!", "reset:initial"], "p:4! reset:initial");

  assertMerge(["direction:rtl", "reset:unset"], "direction:rtl reset:unset");
  assertMerge(["unicode-bidi:isolate", "reset:unset"], "unicode-bidi:isolate reset:unset");
  assertMerge(["$brand:red", "reset:unset"], "$brand:red reset:unset");
  assertMerge(["space-x:4", "reset:unset"], "space-x:4 reset:unset");
  assertMerge(["shadow:2x", "reset:unset"], "shadow:2x reset:unset");
  assertMerge(["translate:1", "reset:unset"], "translate:1 reset:unset");

  assertMerge(["shadow:inherit", "reset:unset"], "shadow:inherit reset:unset");
  assertMerge(["translate:none", "reset:unset"], "translate:none reset:unset");
  assertMerge(["animation:spin", "reset:unset"], "animation:spin reset:unset");
  assertMerge(["animation:spin", "reset:unset", "animation-name:spin"], "animation:spin reset:unset animation-name:spin");
  assertMerge(["bg-g:linear", "reset:unset"], "bg-g:linear reset:unset");
  assertMerge(["animation:flip-in-x", "reset:unset"], "animation:flip-in-x reset:unset");
  assertMerge(["animation:flip-in-x", "reset:unset!"], "animation:flip-in-x reset:unset!");
  assertMerge(["animation:[spin_1s!important]", "reset:unset"], "animation:[spin_1s!important] reset:unset");
  assertMerge(["d:[block!important]", "reset:unset"], "d:[block!important] reset:unset");
  assertMerge(["d:foo", "reset:unset"], "d:foo reset:unset");
  assertMerge(["float:foo", "reset:unset"], "float:foo reset:unset");
  assertMerge(["caption-side:foo", "reset:unset"], "caption-side:foo reset:unset");
  assertMerge(["bg-attachment:foo", "reset:unset"], "bg-attachment:foo reset:unset");
  assertMerge(["sr:foo", "reset:unset"], "sr:foo reset:unset");
  assertMerge(["w:foo", "reset:unset"], "w:foo reset:unset");
  assertMerge(["text-shadow:2x/30", "reset:unset"], "text-shadow:2x/30 reset:unset");
  assertMerge(["p:4", "reset:foo"], "p:4 reset:foo");
  assertMerge(["p:4", "reset:$reset"], "p:4 reset:$reset");
  assertMerge(["p:4", "reset:$reset!"], "p:4 reset:$reset!");

  it("preserves dynamic and static rules with conservative all merging", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: { container: { auto: "7px;--survivor:1" } },
    });
    const css = (await generator.generate(["columns:auto", "column-width:auto"], { preflights: false })).css;

    expect(css.includes(".columns\\:auto{columns:7px;--survivor:1;}")).toEqual(true);
    expect(css.includes(".column-width\\:auto{column-width:auto;}")).toEqual(true);
    expect(cn("columns:auto", "reset:unset")).toEqual("columns:auto reset:unset");
    expect(cn("column-width:auto", "reset:unset")).toEqual("column-width:auto reset:unset");
  });

  it("preserves named animation resources and declarations from public theme", async () => {
    const generator = await createGenerator({
      presets: [presetStandard()],
      theme: {
        animation: {
          keyframes: { proof: "from{opacity:0}to{opacity:1}" },
          iterations: { proof: 7 },
          properties: { proof: { "--survivor": "1" } },
        },
      },
    });
    const css = (await generator.generate("animation:proof", { preflights: false })).css;

    expect(css.includes("@keyframes proof{from{opacity:0}to{opacity:1}}")).toEqual(true);
    expect(css.includes("animation:proof 1s 7;--survivor:1;")).toEqual(true);
    expect(cn("animation:proof", "reset:unset")).toEqual("animation:proof reset:unset");
  });

  it("keeps generator-important output with conservative all merging", async () => {
    const generator = await createGenerator({ presets: [presetStandard({ important: true })] });
    const css = (await generator.generate(["d:block", "reset:unset"], { preflights: false })).css;

    expect(css.includes("display:block !important;")).toEqual(true);
    expect(css.includes("all:unset !important;")).toEqual(true);
    expect(cn("d:block", "reset:unset")).toEqual("d:block reset:unset");
  });
});
