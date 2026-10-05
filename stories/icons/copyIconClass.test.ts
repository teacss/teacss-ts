import { describe, expect, it } from "bun:test";
import { copyIconClass } from "./copyIconClass";

describe("copyIconClass", () => {
  it("reports success only after the requested class reaches the clipboard", async () => {
    const writing = Promise.withResolvers<void>();
    const tokens: string[] = [];
    let settled = false;
    const result = copyIconClass("icon:lucide-house", {
      writeText(token) {
        tokens.push(token);
        return writing.promise;
      },
    }).then((succeeded) => {
      settled = true;
      return succeeded;
    });

    await Promise.resolve();
    expect(tokens).toEqual(["icon:lucide-house"]);
    expect(settled).toEqual(false);

    writing.resolve();
    expect(await result).toEqual(true);
  });

  it("reports an unavailable clipboard as a failure", async () => {
    expect(await copyIconClass("icon:lucide-house", undefined)).toEqual(false);
  });

  it("reports a rejected clipboard write as a failure", async () => {
    expect(
      await copyIconClass("icon:lucide-house", {
        writeText: async () => {
          throw new Error("Clipboard permission denied");
        },
      }),
    ).toEqual(false);
  });
});
