/* eslint-disable unused-imports/no-unused-vars */
import type { UserConfig } from "@teacss/core";

export function deprecationCheck(_config: UserConfig) {
  let warned = false;

  function _warn(msg: string) {
    warned = true;
    console.warn(`[Teacss] ${msg}`);
  }

  // eslint-disable-next-line node/prefer-global/process
  if (warned && typeof process !== "undefined" && process.env.CI) throw new Error("deprecation warning");
}
