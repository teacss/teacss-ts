import { expect, it } from "bun:test";
import { defaultSettings } from "@teacss/language-service";
import { haveWorkspaceRootsChanged, readWorkspaceConfiguration, semanticTokenSettingsChanged } from "./workspace-configuration";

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

it("recognizes only settings that change semantic-token output", () => {
  expect(semanticTokenSettingsChanged(defaultSettings, { ...defaultSettings, autocompleteMaxItems: 50 })).toEqual(false);
  expect(semanticTokenSettingsChanged(defaultSettings, { ...defaultSettings, syntaxHighlight: false })).toEqual(true);
  expect(semanticTokenSettingsChanged(defaultSettings, { ...defaultSettings, strictAnnotationMatch: true })).toEqual(true);
});

it("compares resolved workspace roots as an unordered set", () => {
  expect(haveWorkspaceRootsChanged(["/workspace/app", "/workspace/docs"], ["/workspace/docs", "/workspace/app"])).toEqual(false);
  expect(haveWorkspaceRootsChanged(["/workspace/app"], ["/workspace/other"])).toEqual(true);
  expect(haveWorkspaceRootsChanged(["/workspace/app"], ["/workspace/app", "/workspace/docs"])).toEqual(true);
});
