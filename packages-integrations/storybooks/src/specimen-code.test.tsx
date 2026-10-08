import { describe, expect, test } from "bun:test";
import { SettingsIcon } from "lucide-react";
import type { ReactElement, ReactNode } from "react";
import { blockActivation } from "./interactions";
import { canvasSpecimen, isBareSnippet, specimenCode, specimenHandler } from "./specimen-code";

function Alert({ children }: { children?: ReactNode; variant?: string }): ReactElement {
  return <div>{children}</div>;
}

function AlertTitle({ children }: { children?: ReactNode }): ReactElement {
  return <div>{children}</div>;
}

function Button({ children }: { children?: ReactNode; disabled?: boolean; onClick?: () => void; render?: ReactNode; size?: number }): ReactElement {
  return <button type="button">{children}</button>;
}

function Room({ children }: { children?: ReactNode }): ReactElement {
  return <span>{children}</span>;
}

canvasSpecimen(Room);

describe("specimenCode", () => {
  test("names each component and inlines a short text child", () => {
    expect(specimenCode(<Button>Publish</Button>)).toBe("<Button>Publish</Button>");
  });

  test("nests element children one level per depth", () => {
    expect(
      specimenCode(
        <Alert variant="info">
          <AlertTitle>Heads up</AlertTitle>
        </Alert>,
      ),
    ).toBe(['<Alert variant="info">', "  <AlertTitle>Heads up</AlertTitle>", "</Alert>"].join("\n"));
  });

  test("renders props by type and drops the ones React owns", () => {
    expect(specimenCode(<Button disabled key="ignored" onClick={function increment() {}} size={2} />)).toBe("<Button disabled onClick={increment} size={2} />");
  });

  test("uses the import-ready Lucide component name", () => {
    expect(specimenCode(<SettingsIcon />)).toBe("<SettingsIcon />");
  });

  test("inlines the shared activation guard instead of leaking a private helper", () => {
    expect(specimenCode(<button onClick={blockActivation} type="button" />)).toBe('<button onClick={(event) => event.preventDefault()} type="button" />');
  });

  test("keeps registered consumer handlers and required layout context in learning code", () => {
    const handler = specimenHandler(() => {}, "(event) => event.currentTarget.scrollIntoView()");
    const code = specimenCode(
      <div className="d:flex w:40">
        <button onFocus={handler} type="button">
          Focus me
        </button>
      </div>,
      { preserveLayout: true },
    );
    expect(code).toContain('<div className="d:flex w:40">');
    expect(code).toContain("onFocus={(event) => event.currentTarget.scrollIntoView()}");
  });

  test("omits false native booleans while preserving false ARIA states", () => {
    expect(specimenCode(<input aria-disabled={false} defaultChecked={false} hidden={false} />)).toBe("<input aria-disabled={false} />");
  });

  test("renders an element-valued prop inline", () => {
    expect(specimenCode(<Button render={<Alert />} />)).toBe("<Button render={<Alert />} />");
  });

  test("drops a canvas wrapper that only sizes or lays out the specimen", () => {
    expect(
      specimenCode(
        <div className="d:flex flex-direction:column gap:3 w:[20rem]">
          <Button>Publish</Button>
        </div>,
      ),
    ).toBe("<Button>Publish</Button>");
  });

  test("keeps a decorated wrapper, which is part of the example", () => {
    const code = specimenCode(
      <div className="rd:$radius-4x border-width:1 p:3">
        <Button>Publish</Button>
      </div>,
    );
    expect(code).toBe(['<div className="rd:$radius-4x border-width:1 p:3">', "  <Button>Publish</Button>", "</div>"].join("\n"));
  });

  test("keeps a nested layout wrapper, which the reader is meant to copy", () => {
    const code = specimenCode(
      <Alert>
        <div className="d:flex gap:2">
          <Button>Save</Button>
        </div>
      </Alert>,
    );
    expect(code).toBe(["<Alert>", '  <div className="d:flex gap:2">', "    <Button>Save</Button>", "  </div>", "</Alert>"].join("\n"));
  });

  test("serializes an array of specimens as consecutive roots", () => {
    expect(specimenCode([<Button key="a">One</Button>, <Button key="b">Two</Button>])).toBe("<Button>One</Button>\n<Button>Two</Button>");
  });

  test("drops a component wrapper marked as canvas, which a reader cannot import", () => {
    // `isCanvas` only reaches host elements, so a scaffolding component used
    // to reserve room reached the snippet as a tag that resolves nowhere.
    expect(
      specimenCode(
        <Room>
          <Button>Publish</Button>
        </Room>,
      ),
    ).toBe("<Button>Publish</Button>");
  });

  test("keeps a canvas wrapper's children at its own depth, not indented under it", () => {
    expect(
      specimenCode(
        <Room>
          <Alert>
            <AlertTitle>Heads up</AlertTitle>
          </Alert>
        </Room>,
      ),
    ).toBe(["<Alert>", "  <AlertTitle>Heads up</AlertTitle>", "</Alert>"].join("\n"));
  });

  test("drops a canvas wrapper nested inside the example too", () => {
    expect(
      specimenCode(
        <Alert>
          <Room>
            <Button>Save</Button>
          </Room>
        </Alert>,
      ),
    ).toBe(["<Alert>", "  <Button>Save</Button>", "</Alert>"].join("\n"));
  });
});

describe("isBareSnippet", () => {
  test("treats a self-contained component helper as carrying no consumer markup", () => {
    expect(isBareSnippet(specimenCode(<Button />))).toBe(true);
    expect(isBareSnippet(specimenCode(<Button size={2} />))).toBe(true);
    expect(isBareSnippet(undefined)).toBe(true);
  });

  test("keeps host markup and component compositions with children", () => {
    expect(isBareSnippet(specimenCode(<button disabled type="button" />))).toBe(false);
    expect(isBareSnippet(specimenCode(<Button>Publish</Button>))).toBe(false);
  });
});
