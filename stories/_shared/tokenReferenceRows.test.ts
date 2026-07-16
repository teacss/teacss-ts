import { describe, expect, it } from "bun:test";
import { compatibilityAliasGroup } from "./tokenReferenceRows";

describe("compatibilityAliasGroup", () => {
  it("points aliases at the first canonical token with matching CSS", () => {
    const aliases = [
      { className: "d:block", css: "display:block;", value: "block" },
      { className: "legacy:unknown", css: "legacy:value;", value: "unknown" },
    ];

    expect(
      compatibilityAliasGroup(aliases, [
        { className: "display:block", css: "display:block;" },
        { className: "display:flow-root", css: "display:flow-root;" },
      ]),
    ).toEqual({
      title: "Compatibility aliases",
      dataValue: "compatibility-aliases",
      rows: [
        { className: "d:block", css: "display:block;", guidance: "Prefer display:block." },
        { className: "legacy:unknown", css: "legacy:value;", guidance: "Compatibility spelling; prefer the canonical value for new code." },
      ],
    });
  });

  it("omits an empty alias group", () => {
    expect(compatibilityAliasGroup([], [{ className: "display:block", css: "display:block;" }])).toEqual(null);
  });
});
