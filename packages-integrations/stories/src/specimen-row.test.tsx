import { describe, expect, test } from "bun:test";
import type { ReactElement } from "react";
import type { SpecimenProps } from "./Specimen";
import { specimenRow } from "./specimen-row";

function PrivateDemo() {
  return <button type="button">Private demo</button>;
}

describe("specimenRow", () => {
  test("does not present a private helper as a consumer-ready snippet", () => {
    const row = specimenRow("mixed", [{ node: <PrivateDemo /> }, { node: <button type="button">Save</button> }]);
    const [privateSpecimen, hostSpecimen] = row.specimens as ReactElement<SpecimenProps>[];

    expect(privateSpecimen?.props.code).toBeUndefined();
    expect(hostSpecimen?.props.code).toBe('<button type="button">Save</button>');
  });
});
