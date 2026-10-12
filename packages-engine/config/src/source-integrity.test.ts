import { expect, it, spyOn } from "bun:test";
import * as fs from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createSourceDeclarationCheck, observeSourceDeclarations, sourceDeclarationSnapshot } from "./source-scan";

it("settles failed refresh observations and allows the error handler to stop checking", async () => {
  const root = fs.mkdtempSync(join(tmpdir(), "teacss-integrity-"));
  const file = join(root, "defs.css");
  fs.writeFileSync(file, '@safelist "p:1";');
  const consumed = await observeSourceDeclarations(sourceDeclarationSnapshot(root, [`${root}/**/*.css`], [], []));
  if (consumed.status === "failed") throw consumed.cause;
  const state = { consumed, attempted: consumed, recovered: false };
  const failure = new Error("refresh failed");
  const errors: unknown[] = [];
  let changes = 0;
  const check = createSourceDeclarationCheck(
    () => state,
    async () => {
      changes++;
      throw failure;
    },
    (error) => {
      errors.push(error);
      if (changes === 2) check.retire();
    },
  );
  try {
    fs.writeFileSync(file, '@safelist "p:2";');
    for (let poll = 0; poll < 100 && changes === 0; poll++) await Bun.sleep(20);
    expect(changes).toBe(1);
    expect(errors).toEqual([failure]);
    await Bun.sleep(1100);
    expect(changes).toBe(1);
    expect(errors).toEqual([failure]);
    fs.writeFileSync(file, '@safelist "p:3";');
    for (let poll = 0; poll < 100 && changes < 2; poll++) await Bun.sleep(20);
    expect(errors).toEqual([failure, failure]);
    fs.writeFileSync(file, '@safelist "p:4";');
    await Bun.sleep(600);
    expect(changes).toBe(2);
  } finally {
    await check.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
});

it("discards a changed observation completed after disposal and waits for its scan", async () => {
  const root = fs.realpathSync(fs.mkdtempSync(join(tmpdir(), "teacss-integrity-dispose-")));
  const file = join(root, "defs.css");
  fs.writeFileSync(file, '@safelist "p:1";');
  const consumed = await observeSourceDeclarations(sourceDeclarationSnapshot(root, [`${root}/**/*.css`], [], []));
  if (consumed.status === "failed") throw consumed.cause;
  const state = { consumed, attempted: consumed, recovered: false };
  const readdir = fs.readdir;
  const entered = Promise.withResolvers<void>();
  let release: (() => void) | undefined;
  let scans = 0;
  let changes = 0;
  const errors: unknown[] = [];
  const intercepted = spyOn(fs, "readdir").mockImplementation(((...args: Parameters<typeof fs.readdir>) => {
    if (resolve(String(args[0])) !== root) return readdir(...args);
    scans++;
    release = () => {
      release = undefined;
      readdir(...args);
    };
    entered.resolve();
  }) as typeof fs.readdir);
  const check = createSourceDeclarationCheck(
    () => state,
    async () => {
      changes++;
    },
    (error) => {
      errors.push(error);
    },
  );
  try {
    fs.writeFileSync(file, '@safelist "p:2";');
    await entered.promise;
    await Bun.sleep(1100);
    expect(scans).toBe(1);
    let closed = false;
    const closing = check.close().then(() => {
      closed = true;
    });
    await Bun.sleep(20);
    expect(closed).toBe(false);
    release?.();
    await closing;
    expect(changes).toBe(0);
    expect(errors).toEqual([]);
    await Bun.sleep(600);
    expect(scans).toBe(1);
  } finally {
    release?.();
    intercepted.mockRestore();
    await check.close();
    fs.rmSync(root, { recursive: true, force: true });
  }
});
