import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseReleaseArguments, releaseWorkspace } from "./release.mjs";

const commit = "a".repeat(40);
const defaultVersion = "0.10.0-ts.1";
const version = defaultVersion;
const environment = { PATH: "/test/bin" };

function fixture(version = defaultVersion) {
  const root = mkdtempSync(join(tmpdir(), "teacss-release-test-"));
  const events = [];
  const manifests = [
    { name: "@fixture/adapter", version, dependencies: { "@fixture/core": "workspace:*" } },
    { name: "@fixture/core", version },
  ];
  writeFileSync(join(root, "package.json"), JSON.stringify({ version, packageManager: "bun@1.4.2" }));
  writeFileSync(join(root, "bun.lock"), "fixture frozen lockfile");
  for (const manifest of manifests) {
    const directory = join(root, "packages-engine", manifest.name.split("/")[1]);
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(directory, "package.json"), JSON.stringify(manifest));
  }
  const state = { status: "", head: commit, bun: "1.4.2", registryStatus: 404, changeAfter: undefined, failPublish: false, afterCommand: undefined };
  const options = {
    root,
    environment,
    log() {},
    async fetchRegistry(url) {
      events.push({ type: "registry", url });
      return new Response("{}", { status: state.registryStatus });
    },
    runCommand(command, args, options) {
      events.push({ type: "command", command, args, options });
      if (command === "git") return args[0] === "status" ? state.status : state.head;
      if (command === "bun" && args[0] === "--version") return state.bun;
      if (command === "bun" && args[0] === "pm") writeFileSync(args[args.indexOf("--filename") + 1], options.cwd.endsWith("core") ? "core tarball" : "adapter tarball");
      if (args.includes("check:browser")) {
        mkdirSync(join(root, ".cache", "browser-checks"), { recursive: true });
        writeFileSync(join(root, ".cache", "browser-checks", "report.json"), '{"checks":1}');
      }
      if (state.changeAfter === args.join(" ")) state.status = " M source.ts";
      if (state.changeAfter === "HEAD" && args.includes("verify")) state.head = "b".repeat(40);
      if (state.failPublish && args[0] === "publish") throw new Error("npm publishing failed");
      state.afterCommand?.(command, args);
      return "";
    },
  };
  return { root, events, state, options, cleanup: () => rmSync(root, { recursive: true, force: true }) };
}

function uploads(events) {
  return events.filter((event) => event.type === "command" && event.args[0] === "publish");
}

describe("workspace release", () => {
  for (const dryRun of [false, true]) {
    it(`rejects already published versions before builds or uploads (dryRun=${dryRun})`, async () => {
      const f = fixture();
      f.state.registryStatus = 200;
      try {
        await expect(releaseWorkspace({ ...f.options, dryRun })).rejects.toThrow("npm-release-recovery.md");
        expect(uploads(f.events)).toEqual([]);
        expect(f.events.some((event) => event.args?.includes("verify"))).toBe(false);
      } finally {
        f.cleanup();
      }
    });
  }

  it("stops on registry errors instead of treating them as unpublished versions", async () => {
    const f = fixture();
    f.state.registryStatus = 503;
    try {
      await expect(releaseWorkspace(f.options)).rejects.toThrow("503");
      expect(uploads(f.events)).toEqual([]);
    } finally {
      f.cleanup();
    }
  });

  it("rejects a dirty checkout before installing or packaging", async () => {
    const f = fixture();
    f.state.status = "?? uncommitted.ts";
    try {
      await expect(releaseWorkspace(f.options)).rejects.toThrow("clean");
      expect(f.events.some((event) => event.args?.includes("install"))).toBe(false);
      expect(uploads(f.events)).toEqual([]);
    } finally {
      f.cleanup();
    }
  });

  it("requires the actual Bun version to match packageManager", async () => {
    const f = fixture();
    f.state.bun = "1.4.1";
    try {
      await expect(releaseWorkspace(f.options)).rejects.toThrow("bun@1.4.2");
      expect(f.events.some((event) => event.args?.includes("install"))).toBe(false);
    } finally {
      f.cleanup();
    }
  });

  for (const changeAfter of ["install --frozen-lockfile", "run verify", "run check:browser", "HEAD"]) {
    it(`stops when the release snapshot changes after ${changeAfter}`, async () => {
      const f = fixture();
      f.state.changeAfter = changeAfter;
      try {
        await expect(releaseWorkspace(f.options)).rejects.toThrow(/clean|HEAD/);
        expect(uploads(f.events)).toEqual([]);
      } finally {
        f.cleanup();
      }
    });
  }

  it("publishes the recorded artifacts in dependency order", async () => {
    const f = fixture();
    try {
      const recordPath = await releaseWorkspace(f.options);
      const record = JSON.parse(readFileSync(recordPath, "utf8"));
      expect(record).toMatchObject({ commit, version, packageManager: "bun@1.4.2", dryRun: false, registry: "https://registry.npmjs.org/", tag: "ts" });
      expect(record.nodeVersion).toEqual(process.versions.node);
      expect(record.packages.map((pkg) => pkg.name)).toEqual(["@fixture/core", "@fixture/adapter"]);
      for (const artifact of [...record.packages, record.browser, record.lockfile]) {
        const bytes = readFileSync(join(recordPath, "..", artifact.file));
        expect(artifact.integrity).toEqual(`sha512-${createHash("sha512").update(bytes).digest("base64")}`);
      }
      const sent = uploads(f.events);
      expect(sent.length).toEqual(2);
      expect(sent[0].args).toEqual(["publish", join(recordPath, "..", record.packages[0].file), "--registry=https://registry.npmjs.org/", "--tag=ts", "--access=public"]);
      expect(sent[1].args[1]).toEqual(join(recordPath, "..", record.packages[1].file));
      expect(f.events.some((event) => event.args?.join(" ") === "install --frozen-lockfile")).toBe(true);
      const browserCheck = f.events.findIndex((event) => event.args?.join(" ") === "run check:browser");
      expect(browserCheck).toBeGreaterThan(f.events.findIndex((event) => event.args?.join(" ") === "run verify"));
      expect(browserCheck).toBeLessThan(f.events.findIndex((event) => event.args?.[0] === "pm"));
    } finally {
      f.cleanup();
    }
  });

  it("dry run records and packages without authentication or uploading", async () => {
    const f = fixture();
    try {
      const recordPath = await releaseWorkspace({ ...f.options, dryRun: true });
      const record = JSON.parse(readFileSync(recordPath, "utf8"));
      expect(record.dryRun).toBe(true);
      expect(record.packages).toHaveLength(2);
      expect(uploads(f.events)).toEqual([]);
      expect(f.events.some((event) => event.args?.includes("whoami"))).toBe(false);
      expect(f.events.filter((event) => event.type === "registry")).toHaveLength(2);
    } finally {
      f.cleanup();
    }
  });

  it("preserves the recovery record after an npm failure", async () => {
    const f = fixture();
    f.state.failPublish = true;
    try {
      await expect(releaseWorkspace(f.options)).rejects.toThrow("npm publishing failed");
      expect(uploads(f.events)).toHaveLength(1);
      const { args } = uploads(f.events)[0];
      expect(JSON.parse(readFileSync(join(args[1], "..", "release.json"), "utf8")).commit).toEqual(commit);
    } finally {
      f.cleanup();
    }
  });

  it("stops if a saved upload artifact changes", async () => {
    const f = fixture();
    f.state.afterCommand = (_command, args) => {
      if (args[0] === "publish") writeFileSync(join(args[1], "..", "fixture-adapter-0.10.0-ts.1.tgz"), "changed after packaging");
    };
    try {
      await expect(releaseWorkspace(f.options)).rejects.toThrow("Artifact integrity changed");
      expect(uploads(f.events)).toHaveLength(1);
    } finally {
      f.cleanup();
    }
  });

  for (const plain of ["0.10.1", "0.11.0-alpha.1"]) {
    it(`refuses a version without the -ts.N suffix: ${plain}`, async () => {
      const f = fixture(plain);
      try {
        await expect(releaseWorkspace(f.options)).rejects.toThrow("must be X.Y.Z-ts.N");
        expect(f.events.some((event) => event.type === "registry")).toBe(false);
        expect(uploads(f.events)).toEqual([]);
      } finally {
        f.cleanup();
      }
    });
  }

  it("accepts only the dry-run option", () => {
    expect(parseReleaseArguments([])).toEqual({ dryRun: false });
    expect(parseReleaseArguments(["--dry-run"])).toEqual({ dryRun: true });
    expect(() => parseReleaseArguments(["--projects=@teacss/core"])).toThrow("Unknown option: --projects=@teacss/core");
  });
});
