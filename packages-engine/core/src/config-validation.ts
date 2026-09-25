import { ownArrayValues } from "./array-internal";
import type { ResolvedConfig } from "./types";

// Presets can register final validation without adding preset-specific fields to Core.
const validatorsKey = Symbol.for("@teacss/core/config-validators");

export function validateResolvedConfig<Theme extends object>(config: ResolvedConfig<Theme>): void {
  if (!Object.hasOwn(config, validatorsKey)) return;
  const validators = Reflect.get(config, validatorsKey);
  if (!Array.isArray(validators)) throw new TypeError("[Teacss] invalid internal configuration validators");
  for (const validate of ownArrayValues(validators)) validate(config);
}
