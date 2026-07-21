import { expect, it } from "bun:test";
import { addRemToPxComment, getCSS, getPrettiedCSS } from "../src/utils/css";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

it("adds a pixel comment when the rem value starts at index zero", () => {
  expect(addRemToPxComment("1rem;", 16)).toEqual("1rem; /* 16px */");
});

it("memoizes generated CSS per generator and utility input", async () => {
  let generateCalls = 0;
  const generator = {
    async generate() {
      generateCalls++;
      return { css: ".p\\:4{padding:1rem;}" };
    },
  };

  await expect(getCSS(generator as never, "p:4")).resolves.toBe(".p\\:4{padding:1rem;}");
  await expect(getCSS(generator as never, "p:4")).resolves.toBe(".p\\:4{padding:1rem;}");
  expect(generateCalls).toBe(1);
});

it("coalesces in-flight generated CSS requests", async () => {
  let generateCalls = 0;
  const generator = {
    async generate() {
      generateCalls++;
      await new Promise((resolve) => setTimeout(resolve, 1));
      return { css: ".m\\:2{margin:.5rem;}" };
    },
  };

  const [first, second] = await Promise.all([getCSS(generator as never, "m:2"), getCSS(generator as never, "m:2")]);

  expect(first).toBe(".m\\:2{margin:.5rem;}");
  expect(second).toBe(".m\\:2{margin:.5rem;}");
  expect(generateCalls).toBe(1);
});

it("does not reuse generated CSS after the generator config changes", async () => {
  let generateCalls = 0;
  const generator = {
    config: { color: "red" },
    async generate() {
      generateCalls++;
      return { css: `.state{color:${this.config.color};}` };
    },
  };

  expect(await getCSS(generator as never, "state")).toEqual(".state{color:red;}");
  generator.config = { color: "blue" };

  expect(await getCSS(generator as never, "state")).toEqual(".state{color:blue;}");
  expect(generateCalls).toEqual(2);
});

it("does not let an evicted rejection delete a newer request for the same utility", async () => {
  const targetRequests: ReturnType<typeof deferred<{ css: string }>>[] = [];
  const generator = {
    generate(tokens: Set<string>) {
      const token = tokens.values().next().value;
      if (token === "target") {
        const request = deferred<{ css: string }>();
        targetRequests.push(request);
        return request.promise;
      }
      return Promise.resolve({ css: `.${token}{display:block;}` });
    },
  };

  const stale = getCSS(generator as never, "target");
  await Promise.all(Array.from({ length: 1000 }, (_, index) => getCSS(generator as never, `filler-${index}`)));
  const current = getCSS(generator as never, "target");

  targetRequests[0].reject(new Error("stale failed"));
  let staleFailure = "";
  try {
    await stale;
  } catch (error) {
    staleFailure = error instanceof Error ? error.message : String(error);
  }
  targetRequests[1].resolve({ css: ".target{display:block;}" });
  await current;

  const cached = getCSS(generator as never, "target");
  expect(staleFailure).toEqual("stale failed");
  expect(targetRequests.length).toEqual(2);
  expect(await cached).toEqual(".target{display:block;}");
});

it("shares the formatter load across concurrent formatting requests", async () => {
  const generator = {
    async generate() {
      return { css: ".p\\:4{padding:1rem;}" };
    },
  };

  const [first, second] = await Promise.all([getPrettiedCSS(generator as never, "p:4", -1), getPrettiedCSS(generator as never, "p:4", -1)]);

  expect(first.prettified).toEqual(".p\\:4 {\n  padding: 1rem;\n}\n");
  expect(second.prettified).toEqual(first.prettified);
});
