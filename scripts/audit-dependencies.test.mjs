import { describe, expect, it } from "bun:test";
import { parseWhyPaths, validateAuditReport } from "./audit-dependencies.mjs";

const WHY_OUTPUT = `brace-expansion@1.1.16
  └─ minimatch@3.1.5 (requires ^1.1.7)
     └─ glob@7.2.3 (requires ^3.1.1)
        ├─ @devjskit/rimraf@1.0.0 (requires ^7.1.3)
        │  └─ dev @teacss/workspace (requires ^1.0.0)
        └─ rimraf@3.0.2 (requires ^7.1.3)
           └─ flat-cache@3.2.0 (requires ^3.0.2)
              └─ @storybook/react-docgen-typescript-plugin@1.0.1 (requires ^3.0.4)
                 └─ storybook-react-rsbuild@3.3.4 (requires ^1.0.1)
                    └─ dev @teacss/workspace (requires ^3.3.4)

brace-expansion@5.0.6
  └─ nx@23.1.0 (requires 5.0.6)
     └─ dev @teacss/workspace (requires ^23.1.0)
`;

describe("dependency audit policy", () => {
  it("turns Bun why trees into exact versioned dependency paths", () => {
    expect(parseWhyPaths("brace-expansion", WHY_OUTPUT)).toEqual({
      "1.1.16": ["brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > @devjskit/rimraf@1.0.0 > dev @teacss/workspace", "brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > rimraf@3.0.2 > flat-cache@3.2.0 > @storybook/react-docgen-typescript-plugin@1.0.1 > storybook-react-rsbuild@3.3.4 > dev @teacss/workspace"],
      "5.0.6": ["brace-expansion@5.0.6 > nx@23.1.0 > dev @teacss/workspace"],
    });
  });

  it("accepts only the exact advisory, version, and dependency path", () => {
    const report = {
      "brace-expansion": [{ url: "https://github.com/advisories/GHSA-example", vulnerable_versions: "<2.0.0" }],
    };
    const allowances = [
      {
        advisoryId: "GHSA-example",
        packageName: "brace-expansion",
        pathsByVersion: {
          "1.1.16": [
            "brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > @devjskit/rimraf@1.0.0 > dev @teacss/workspace",
            "brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > rimraf@3.0.2 > flat-cache@3.2.0 > @storybook/react-docgen-typescript-plugin@1.0.1 > storybook-react-rsbuild@3.3.4 > dev @teacss/workspace",
          ],
        },
      },
    ];

    expect(validateAuditReport(report, { "brace-expansion": WHY_OUTPUT }, allowances)).toEqual([]);
  });

  it("rejects a new path covered by an otherwise allowed advisory", () => {
    const report = {
      "brace-expansion": [{ url: "https://github.com/advisories/GHSA-example", vulnerable_versions: "<2.0.0" }],
    };
    const allowances = [
      {
        advisoryId: "GHSA-example",
        packageName: "brace-expansion",
        pathsByVersion: {
          "1.1.16": ["brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > @devjskit/rimraf@1.0.0 > dev @teacss/workspace"],
        },
      },
    ];

    expect(validateAuditReport(report, { "brace-expansion": WHY_OUTPUT }, allowances)).toEqual([
      'brace-expansion GHSA-example at 1.1.16 has unapproved path "brace-expansion@1.1.16 > minimatch@3.1.5 > glob@7.2.3 > rimraf@3.0.2 > flat-cache@3.2.0 > @storybook/react-docgen-typescript-plugin@1.0.1 > storybook-react-rsbuild@3.3.4 > dev @teacss/workspace"',
    ]);
  });

  it("rejects an extra occurrence of an otherwise identical allowed path", () => {
    const duplicateWhyOutput = `brace-expansion@1.1.16
  ├─ minimatch@3.1.5 (requires ^1.1.7)
  │  └─ dev @teacss/workspace
  └─ minimatch@3.1.5 (requires ^1.1.7)
     └─ dev @teacss/workspace
`;
    const path = "brace-expansion@1.1.16 > minimatch@3.1.5 > dev @teacss/workspace";
    const report = {
      "brace-expansion": [{ url: "https://github.com/advisories/GHSA-example", vulnerable_versions: "<2.0.0" }],
    };
    const allowances = [
      {
        advisoryId: "GHSA-example",
        packageName: "brace-expansion",
        pathsByVersion: {
          "1.1.16": [path],
        },
      },
    ];

    expect(validateAuditReport(report, { "brace-expansion": duplicateWhyOutput }, allowances)).toEqual([`brace-expansion GHSA-example at 1.1.16 has unapproved path "${path}"`]);
  });
});
