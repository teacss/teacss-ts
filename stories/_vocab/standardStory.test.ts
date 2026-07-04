import { expect, test } from "bun:test";
import { standardMeta, standardStory } from "./standardStory";

test("standardMeta builds a standard gallery title", () => {
  expect(standardMeta("sizing")).toEqual({ title: "standard/sizing" });
});

test("standardStory wires the property name and render function", () => {
  const story = standardStory("sizing", "width");

  expect(story.name).toEqual("width");
  expect(typeof story.render).toEqual("function");
});
