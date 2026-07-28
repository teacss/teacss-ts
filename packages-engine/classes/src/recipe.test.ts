import { describe, expect, it } from "bun:test";
import * as classes from "./index";
import { createDefiner, defineRecipe } from "./index";

function captureError(run: () => unknown): unknown {
  try {
    run();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe("recipe composition", () => {
  it("defines lazy root-only and multi-part standalone recipes", () => {
    const root = defineRecipe({
      parts: {
        root: "p:2",
      },
    });
    const card = defineRecipe({
      parts: {
        root: "d:grid",
        header: "font-weight:700",
      },
    });

    const rootResult = root();
    const cardResult = card();

    expect(Object.getPrototypeOf(rootResult)).toEqual(null);
    expect(Object.keys(rootResult)).toEqual(["root"]);
    expect(Object.keys(cardResult)).toEqual(["root", "header"]);
    expect(rootResult.root()).toEqual("p:2");
    expect(cardResult.root()).toEqual("d:grid");
    expect(cardResult.header()).toEqual("font-weight:700");
  });

  it("binds a custom merger once and calls it once per resolved part", () => {
    const calls: unknown[][] = [];
    const receivers: unknown[] = [];
    const merge = function (this: unknown, ...inputs: unknown[]) {
      receivers.push(this);
      calls.push(inputs);
      return inputs.join("|");
    };
    const defineCustomRecipe = createDefiner({ merge });
    const button = defineCustomRecipe({
      parts: {
        root: ["p:2", { "d:flex": true }],
        icon: "",
      },
    });

    const result = button();

    expect(calls).toEqual([]);
    expect(result.root({ className: ["p:4", { caller: true }] })).toEqual("p:2 d:flex|p:4,[object Object]");
    expect(result.icon()).toEqual("");
    expect(calls).toEqual([
      ["p:2 d:flex", ["p:4", { caller: true }]],
      [],
    ]);
    expect(receivers).toEqual([undefined, undefined]);
  });

  it("validates createDefiner options before reading merge", () => {
    let mergeReads = 0;
    const options = {
      unknown: undefined,
      get merge() {
        mergeReads++;
        return () => "";
      },
    };

    const error = captureError(() => createDefiner(options as never));

    expect(error instanceof TypeError).toEqual(true);
    expect(error instanceof Error ? error.message.startsWith("[TeaCSS recipe] createDefiner options:") : false).toEqual(true);
    expect(mergeReads).toEqual(0);
  });

  it("rejects the superseded merger option", () => {
    let mergerReads = 0;
    const options = {
      get merger() {
        mergerReads++;
        return () => "";
      },
    };

    const error = captureError(() => createDefiner(options as never));

    expect(error instanceof TypeError).toEqual(true);
    expect(error instanceof Error ? error.message.startsWith("[TeaCSS recipe] createDefiner options:") : false).toEqual(true);
    expect(mergerReads).toEqual(0);
  });

  it("does not expose superseded recipe names", () => {
    expect("defineVariants" in classes).toEqual(false);
    expect("recipe" in classes).toEqual(false);
    expect("dr" in classes).toEqual(false);
    expect("createRecipeDefiner" in classes).toEqual(false);
  });
});
