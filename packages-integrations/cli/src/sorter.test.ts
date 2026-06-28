import { describe, expect, it } from "bun:test";
import { createGenerator } from "@teacss/core";
import { presetStandard } from "@teacss/preset-standard";
import { sortClasses, sortClassesInSource } from "./sorter";

const generator = await createGenerator({ presets: [presetStandard()] });

describe("sortClasses", () => {
  it("orders recognized classes the way they cascade in the stylesheet", async () => {
    // spacing rules emit before flexbox/display, so p:4 sorts ahead of flex
    expect(await sortClasses("flex p:4", generator)).toBe("p:4 flex");
  });

  it("sorts a base class ahead of its conditioned variant", async () => {
    expect(await sortClasses("p:4@hover p:4", generator)).toBe("p:4 p:4@hover");
  });

  it("keeps unknown / custom classes at the front in original order", async () => {
    expect(await sortClasses("flex my-widget p:4 brand-thing", generator)).toBe("my-widget brand-thing p:4 flex");
  });

  it("is idempotent — re-sorting an already-sorted list is a no-op", async () => {
    const once = await sortClasses("flex p:4 m:2 bg-color:red-500@hover", generator);
    expect(await sortClasses(once, generator)).toBe(once);
  });

  it("leaves a single class (or empty) untouched", async () => {
    expect(await sortClasses("flex", generator)).toBe("flex");
    expect(await sortClasses("", generator)).toBe("");
  });

  it("preserves leading / trailing whitespace", async () => {
    expect(await sortClasses("  flex p:4  ", generator)).toBe("  p:4 flex  ");
  });

  it("does not let a shorter selector borrow a longer one's offset", async () => {
    // p:4 must rank on its own rule, not match inside .px\:4
    const out = await sortClasses("px:4 p:4", generator);
    expect([...out.split(" ")].sort()).toEqual(["p:4", "px:4"]);
    expect(await sortClasses(out, generator)).toBe(out); // stable + idempotent
  });
});

describe("sortClassesInSource", () => {
  it("sorts class attributes (HTML)", async () => {
    expect(await sortClassesInSource('<div class="flex p:4 m:2"></div>', generator)).toBe('<div class="p:4 m:2 flex"></div>');
  });

  it("sorts className attributes (JSX)", async () => {
    expect(await sortClassesInSource('<div className="flex p:4" />', generator)).toBe('<div className="p:4 flex" />');
  });

  it("leaves dynamic / expression values untouched", async () => {
    const code = "<div className={cx('flex p:4')} />";
    expect(await sortClassesInSource(code, generator)).toBe(code);
  });
});
