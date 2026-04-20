import { describe } from "bun:test";
import { assertShortcut } from "../testers";

describe("code", () => {
  assertShortcut("code", ".code{image-rendering:auto;}");
});
