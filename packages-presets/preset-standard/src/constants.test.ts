import { expect, test } from "bun:test";
import { globalKeywords } from "@teacss/rule-helpers/constants";
import * as constants from "./constants";
import * as emerging from "./constants/emerging";
import * as foundations from "./constants/foundations";
import * as interaction from "./constants/interaction";
import * as layout from "./constants/layout";
import * as motion from "./constants/motion";
import * as speech from "./constants/speech";
import * as typography from "./constants/typography";
import * as visual from "./constants/visual";

test("public constants facade exposes every domain", () => {
  expect(constants).toEqual({
    globalKeywords,
    ...emerging,
    ...foundations,
    ...interaction,
    ...layout,
    ...motion,
    ...speech,
    ...typography,
    ...visual,
  });
});

test("public constants facade preserves the published domain surface", () => {
  expect({
    emerging: Object.keys(emerging).length,
    foundations: Object.keys(foundations).length,
    interaction: Object.keys(interaction).length,
    layout: Object.keys(layout).length,
    motion: Object.keys(motion).length,
    speech: Object.keys(speech).length,
    typography: Object.keys(typography).length,
    visual: Object.keys(visual).length,
    total: Object.keys(constants).length,
  }).toEqual({
    emerging: 30,
    foundations: 11,
    interaction: 32,
    layout: 61,
    motion: 12,
    speech: 13,
    typography: 99,
    visual: 40,
    total: 299,
  });
});
