import { expect, it } from "bun:test";
import { getEnvFlags } from "./env";

it("reports the Node environment as a boolean flag", () => {
  expect(getEnvFlags().isNode).toEqual(true);
});
