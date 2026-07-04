import { expect, test } from "bun:test";
import { standardStory } from "./standardStory";

test("standardStory wires the property name and render function", () => {
  const story = standardStory("sizing", "width");

  expect(story.name).toEqual("width");
  expect(typeof story.render).toEqual("function");
});
