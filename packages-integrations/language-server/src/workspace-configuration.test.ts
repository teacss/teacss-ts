import { expect, it } from "bun:test";
import { readWorkspaceConfiguration } from "./workspace-configuration";

it("does not request workspace configuration when the client does not support it", async () => {
  let requests = 0;
  const result = await readWorkspaceConfiguration(
    false,
    async () => {
      requests++;
      return { root: "src" };
    },
    () => {},
  );

  expect(result).toEqual(undefined);
  expect(requests).toEqual(0);
});

it("reports supported workspace configuration failures and keeps defaults available", async () => {
  const failures: string[] = [];
  const result = await readWorkspaceConfiguration(
    true,
    async () => {
      throw new Error("configuration failed");
    },
    (error) => {
      failures.push(error instanceof Error ? error.message : String(error));
    },
  );

  expect(result).toEqual(undefined);
  expect(failures).toEqual(["configuration failed"]);
});
