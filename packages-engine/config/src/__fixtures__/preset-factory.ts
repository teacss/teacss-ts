import type { Preset } from "@teacss/core";

// Fixture for resolvePresets: a default export that is a preset *factory*
// (a function returning a Preset), to verify it gets called with no args.
export default function (): Preset {
  return { name: "fixture-factory" };
}
