import { expect, it } from "bun:test";
import { createNanoEvents, type Emitter } from "@teacss/core";

it("does not let a completed unsubscribe remove a later subscription of the same callback", () => {
  const emitter = createNanoEvents<{ tick: (value: string) => void }>();
  const calls: string[] = [];
  const callback = (value: string) => calls.push(value);
  const unsubscribe = emitter.on("tick", callback);

  emitter.emit("tick", "first");
  unsubscribe();
  emitter.emit("tick", "removed");
  const unsubscribeAgain = emitter.on("tick", callback);
  unsubscribe();
  emitter.emit("tick", "second");
  unsubscribeAgain();
  emitter.emit("tick", "removed-again");

  expect(calls).toEqual(["first", "second"]);
});

it("stores prototype-shaped event names as own keys", () => {
  const emitter = createNanoEvents<{ __proto__: (value: string) => void }>();
  const values: string[] = [];
  const unsubscribe = emitter.on("__proto__", (value) => values.push(value));

  emitter.emit("__proto__", "first");
  unsubscribe();
  emitter.emit("__proto__", "second");

  expect(values).toEqual(["first"]);
  expect(Object.hasOwn(emitter.events, "__proto__")).toEqual(true);
});

it("replaces malformed event storage before subscribing", () => {
  const emitter = createNanoEvents<{ tick: (value: string) => void }>();
  const values: string[] = [];
  emitter.events = { tick: undefined };

  emitter.on("tick", (value) => values.push(value));
  emitter.emit("tick", "ready");

  expect(values).toEqual(["ready"]);
});

it("ignores inherited listeners in sparse public event storage", () => {
  const emitter = createNanoEvents<{ tick: () => void }>();
  const calls: string[] = [];
  const listeners = new Array<() => void>(1);
  Object.setPrototypeOf(listeners, Object.assign([], { 0: () => calls.push("inherited") }));
  emitter.events = { tick: listeners };

  const unsubscribe = emitter.on("tick", () => calls.push("own"));
  emitter.emit("tick");
  unsubscribe();
  emitter.emit("tick");

  expect(calls).toEqual(["own"]);
});

it("unsubscribes from the event store used at subscription time", () => {
  const shared = createNanoEvents<{ tick: () => void }>();
  const emitter = createNanoEvents<{ tick: () => void }>();
  const calls: string[] = [];
  emitter.events = shared.events;

  const unsubscribe = emitter.on("tick", () => calls.push("called"));
  emitter.events = Object.create(null);
  unsubscribe();
  shared.emit("tick");

  expect(calls).toEqual([]);
  expect(Object.hasOwn(emitter.events, "tick")).toEqual(false);
});

it("creates an own listener slot when Array.prototype has a numeric setter", () => {
  const previous = Object.getOwnPropertyDescriptor(Array.prototype, "0");
  const emitter = createNanoEvents<{ tick: () => void }>();
  let swallowed = 0;
  let calls = 0;

  try {
    Object.defineProperty(Array.prototype, "0", {
      configurable: true,
      set() {
        swallowed++;
      },
    });
    emitter.on("tick", () => {
      calls++;
    });
  } finally {
    if (previous) Object.defineProperty(Array.prototype, "0", previous);
    else delete (Array.prototype as unknown as Record<number, unknown>)[0];
  }

  emitter.emit("tick");
  expect(calls).toEqual(1);
  expect(swallowed).toEqual(0);
});

it("exports Emitter as a type-only contract", async () => {
  const emitter: Emitter<{ tick: () => void }> = createNanoEvents();
  const core = await import("@teacss/core");

  expect(typeof emitter.emit).toEqual("function");
  expect(Object.hasOwn(core, "Emitter")).toEqual(false);
});
