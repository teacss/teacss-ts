import { expect, it } from "bun:test";
import { createBenchmarkEnvironment } from "./benchmark-environment.mjs";

it("records shared benchmark provenance and runtime aliases", () => {
  const environment = createBenchmarkEnvironment({
    browser: "Chrome test",
    includeHostMetadata: true,
    repository: {
      commit: "abc123",
      dirty: false,
      fingerprint: "fingerprint",
      unchangedThroughout: true,
    },
    runtime: {
      executable: "/usr/local/bin/node",
      name: "node",
      version: "v24.0.0",
    },
    versions: { teacss: "0.3.0" },
  });

  expect(environment.browser).toEqual("Chrome test");
  expect(environment.gitCommit).toEqual("abc123");
  expect(environment.gitClean).toEqual(true);
  expect(environment.gitUnchangedThroughout).toEqual(true);
  expect(environment.node).toEqual("v24.0.0");
  expect(environment.nodeBinary).toEqual("/usr/local/bin/node");
  expect(environment.bun).toEqual(undefined);
  expect(environment.bunBinary).toEqual(undefined);
  expect(typeof environment.cpu).toEqual("string");
  expect(typeof environment.machine).toEqual("string");
  expect(typeof environment.memoryBytes).toEqual("number");
  expect(environment.versions).toEqual({ teacss: "0.3.0" });
});

it("omits host-only fields when a benchmark does not collect them", () => {
  const environment = createBenchmarkEnvironment({
    repository: {
      commit: "abc123",
      dirty: true,
      fingerprint: "fingerprint",
      unchangedThroughout: false,
    },
    runtime: {
      executable: "/usr/local/bin/bun",
      name: "bun",
      nodeCompatibilityVersion: "v24.0.0",
      version: "1.3.0",
    },
    versions: { config: "0.3.0" },
  });

  expect(environment.bun).toEqual("1.3.0");
  expect(environment.bunBinary).toEqual("/usr/local/bin/bun");
  expect(environment.node).toEqual(undefined);
  expect(environment.nodeBinary).toEqual(undefined);
  expect(environment.cpu).toEqual(undefined);
  expect(environment.machine).toEqual(undefined);
  expect(environment.memoryBytes).toEqual(undefined);
});
