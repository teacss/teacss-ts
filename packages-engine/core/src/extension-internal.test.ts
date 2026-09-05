import { describe, expect, it } from "bun:test";
import { extensionValue } from "./extension-internal";

describe("extensionValue", () => {
  it("reads own fields and symbols without falling through an own undefined value", () => {
    const key = Symbol("extension");
    const source = Object.assign(Object.create({ order: 10 }), { order: undefined, [key]: 0 });

    expect(extensionValue(source, "order")).toEqual(undefined);
    expect(extensionValue<number>(source, key)).toEqual(0);
    expect(extensionValue<number>(Object.assign(Object.create(null), { order: 2 }), "order")).toEqual(2);
  });

  it("reads inherited getters once with the original instance as receiver", () => {
    let reads = 0;
    class Base {
      value = 4;

      get order() {
        reads++;
        return this.value;
      }
    }
    class Extension extends Base {}

    expect(extensionValue<number>(new Extension(), "order")).toEqual(4);
    expect(reads).toEqual(1);
    expect(extensionValue<number>(Object.create({ order: 3 }), "order")).toEqual(3);
  });

  it("stops at built-in prototypes without reading their fields", () => {
    expect(extensionValue({}, "toString")).toEqual(undefined);
    expect(extensionValue([], "map")).toEqual(undefined);
    expect(extensionValue(() => {}, "bind")).toEqual(undefined);
    expect(extensionValue(Object.prototype, "toString")).toEqual(undefined);
    expect(extensionValue(Array.prototype, "map")).toEqual(undefined);
    expect(extensionValue(Function.prototype, "bind")).toEqual(undefined);
  });

  it("propagates a getter failure without retrying it", () => {
    let reads = 0;
    const source = {
      get order() {
        reads++;
        throw new Error("invalid extension");
      },
    };

    expect(() => extensionValue(source, "order")).toThrow("invalid extension");
    expect(reads).toEqual(1);
  });
});
