import { describe } from "bun:test";
import { assertShortcut } from "../../tests/testers";

describe("code", () => {
  assertShortcut("code", ".code{image-rendering:auto;}");
});
