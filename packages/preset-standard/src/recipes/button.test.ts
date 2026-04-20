import { describe } from "bun:test";
import { assertRecipe } from "../testers";

describe("button recipes", () => {
  assertRecipe("button", `[data-recipe="button"]{image-rendering:auto;}`);
});
