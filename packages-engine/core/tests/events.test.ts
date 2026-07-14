import { expect, it } from "bun:test";
import { createNanoEvents } from "@teacss/core";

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
