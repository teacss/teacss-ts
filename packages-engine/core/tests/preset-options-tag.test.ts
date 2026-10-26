import { expect, it } from "bun:test";
import { PRESET_OPTIONS_KEYS, tagPresetOptions } from "@teacss/core";

it("tags presets with non-enumerable, non-writable options", () => {
  const preset = tagPresetOptions({ name: "p" }, PRESET_OPTIONS_KEYS.standard, { preflight: true });
  expect(Object.keys(preset)).toEqual(["name"]);
  expect((preset as any)[Symbol.for("@teacss/preset-standard/options")]).toEqual({ preflight: true });
  const descriptor = Object.getOwnPropertyDescriptor(preset, PRESET_OPTIONS_KEYS.standard)!;
  expect([descriptor.enumerable, descriptor.writable, descriptor.configurable]).toEqual([false, false, true]);
});

it("exposes the three well-known symbols", () => {
  expect(PRESET_OPTIONS_KEYS.icons).toBe(Symbol.for("@teacss/preset-icons/options"));
  expect(PRESET_OPTIONS_KEYS.official).toBe(Symbol.for("@teacss/preset-official/options"));
});
