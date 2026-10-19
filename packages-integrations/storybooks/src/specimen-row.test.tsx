import { describe, expect, test } from "bun:test";
import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { SpecimenProps } from "./Specimen";
import { specimenRow } from "./specimen-row";

function PrivateDemo() {
  return <button type="button">Private demo</button>;
}

describe("specimenRow", () => {
  test("preserves the caption kind when composing a row", () => {
    const row = specimenRow(
      "captions",
      [
        { caption: "sheet--inline-end", captionKind: "code", node: <button type="button">Open sheet</button> },
        { caption: "Loading — wait before showing the spinner", captionKind: "text", node: <button type="button">Save</button> },
      ],
      { code: false },
    );
    const [code, prose] = row.specimens as ReactElement<SpecimenProps>[];
    expect(renderToStaticMarkup(code)).toContain("font-family:mono");
    expect(renderToStaticMarkup(prose)).not.toContain("font-family:mono");
    expect(renderToStaticMarkup(prose)).toContain("Loading — wait before showing the spinner");
  });

  test("does not present a private helper as a consumer-ready snippet", () => {
    const row = specimenRow("mixed", [{ node: <PrivateDemo /> }, { node: <button type="button">Save</button> }]);
    const [privateSpecimen, hostSpecimen] = row.specimens as ReactElement<SpecimenProps>[];

    expect(privateSpecimen?.props.code).toBeUndefined();
    expect(hostSpecimen?.props.code).toBe('<button type="button">Save</button>');
  });
});
