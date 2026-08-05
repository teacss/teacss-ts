import { expect, it } from "bun:test";
import { omitOwnedAttributes } from "./attributes";

it("omits owned attributes and keeps the rest", () => {
  expect(omitOwnedAttributes({ id: "a", role: "tab", tone: "accent" }, ["tone"])).toEqual({ id: "a", role: "tab" });
});

it("matches owned names case-insensitively in both directions", () => {
  expect(omitOwnedAttributes({ onClick: "x", "data-state": "open" }, ["onclick"])).toEqual({ "data-state": "open" });
  expect(omitOwnedAttributes({ onclick: "x", "data-state": "open" }, ["onClick"])).toEqual({ "data-state": "open" });
});

it("returns a copy and leaves the input attributes unchanged", () => {
  const attributes = { id: "a", tone: "accent" };
  const safe = omitOwnedAttributes(attributes, ["tone"]);

  expect(safe).toEqual({ id: "a" });
  expect(attributes).toEqual({ id: "a", tone: "accent" });
  expect(Object.is(safe, attributes)).toEqual(false);
});

it("returns an equal copy when no owned names are given", () => {
  const attributes = { id: "a", role: "tab" };
  const safe = omitOwnedAttributes(attributes, []);

  expect(safe).toEqual(attributes);
  expect(Object.is(safe, attributes)).toEqual(false);
});

it("omits every occurrence when owned names repeat", () => {
  expect(omitOwnedAttributes({ tone: "accent", id: "a" }, ["tone", "TONE"])).toEqual({ id: "a" });
});

it("ignores owned names that are absent from the attributes", () => {
  expect(omitOwnedAttributes({ id: "a" }, ["tone", "size"])).toEqual({ id: "a" });
});

it("copies only own enumerable attributes, not inherited ones", () => {
  const attributes = Object.create({ inherited: "hidden" }) as Record<string, unknown>;
  attributes.id = "a";

  expect(omitOwnedAttributes(attributes, [])).toEqual({ id: "a" });
});

it("preserves symbol-keyed entries", () => {
  const key = Symbol("meta");
  const safe = omitOwnedAttributes({ [key]: "kept", tone: "accent" }, ["tone"]) as Record<PropertyKey, unknown>;

  expect(safe[key]).toEqual("kept");
  expect(Object.hasOwn(safe, "tone")).toEqual(false);
});

it("keeps undefined-valued attributes that are not owned", () => {
  const safe = omitOwnedAttributes({ id: undefined, tone: "accent" }, ["tone"]);

  expect(Object.hasOwn(safe, "id")).toEqual(true);
  expect(Object.hasOwn(safe, "tone")).toEqual(false);
});
