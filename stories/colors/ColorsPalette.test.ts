import { describe, expect, it } from "bun:test";
import { copyToken } from "./ColorsPalette";

describe("color palette clipboard", () => {
  it("keeps copied feedback when the clipboard promise is rejected", async () => {
    let copied = "";

    await copyToken(
      "bg-color:red-500",
      (token) => {
        copied = token;
      },
      async () => {
        throw new Error("clipboard denied");
      },
    );

    expect(copied).toEqual("bg-color:red-500");
  });
});
