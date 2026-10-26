import { describe, expect, it } from "bun:test";
import { assertUnpublished, orderReleasePackages, releasePackages } from "./release-artifacts.mjs";

const pkg = (name, fields = {}) => ({ root: `/packages/${name}`, manifest: { name, version: "0.6.2", ...fields } });

describe("release artifacts", () => {
  it("orders runtime, optional and peer workspace dependencies before their consumers", () => {
    const packages = [pkg("app", { dependencies: { core: "workspace:*", external: "^1" }, optionalDependencies: { optional: "workspace:*" }, peerDependencies: { peer: "workspace:*" } }), pkg("peer"), pkg("optional"), pkg("core")];
    expect(orderReleasePackages(packages).map(({ manifest }) => manifest.name)).toEqual(["core", "optional", "peer", "app"]);
  });

  it("ignores dev dependencies that are irrelevant to installing the published tarball", () => {
    expect(orderReleasePackages([pkg("a", { devDependencies: { b: "workspace:*" } }), pkg("b", { dependencies: { a: "workspace:*" } })]).map(({ manifest }) => manifest.name)).toEqual(["a", "b"]);
  });

  it("fails closed for a runtime dependency cycle", () => {
    expect(() => orderReleasePackages([pkg("a", { dependencies: { b: "workspace:*" } }), pkg("b", { dependencies: { a: "workspace:*" } })])).toThrow("Circular runtime dependency");
  });

  it("fails closed for duplicate names", () => {
    expect(() => orderReleasePackages([pkg("a"), pkg("a")])).toThrow("Duplicate release package");
  });

  it("checks every exact version and reports all occupied versions", async () => {
    const requests = [];
    await expect(
      assertUnpublished([pkg("@scope/a"), pkg("b")], async (url, options) => {
        requests.push({ url, redirect: options.redirect });
        return new Response("{}", { status: 200 });
      }),
    ).rejects.toThrow("Already published: @scope/a@0.6.2, b@0.6.2");
    expect(requests).toEqual([
      { url: "https://registry.npmjs.org/%40scope%2Fa/0.6.2", redirect: "error" },
      { url: "https://registry.npmjs.org/b/0.6.2", redirect: "error" },
    ]);
  });

  it("does not mistake network failure for an available version", async () => {
    let calls = 0;
    await expect(
      assertUnpublished([pkg("a")], async () => {
        calls++;
        throw new Error("connection reset");
      }),
    ).rejects.toThrow("Registry lookup failed for a@0.6.2: connection reset");
    expect(calls).toBe(3);
  });

  it("retries a transient network failure before trusting the registry answer", async () => {
    let calls = 0;
    await assertUnpublished([pkg("a")], async () => {
      if (++calls === 1) throw new TypeError("fetch failed");
      return new Response("{}", { status: 404 });
    });
    expect(calls).toBe(2);
  });

  it("includes every public workspace in the actual release inventory", () => {
    const { version } = require("../package.json");
    const packages = releasePackages(process.cwd(), version);
    expect(packages).toHaveLength(12);
    expect(packages.every(({ manifest }) => !manifest.private && manifest.version === version)).toBe(true);
    const positions = new Map(packages.map(({ manifest }, index) => [manifest.name, index]));
    for (const [index, { manifest }] of packages.entries()) {
      for (const dependency of Object.keys(manifest.dependencies ?? {})) {
        if (positions.has(dependency)) expect(positions.get(dependency)).toBeLessThan(index);
      }
    }
  });
});
