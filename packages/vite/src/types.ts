import type { UserConfig } from "@teacss/core";

export interface TeacssVitePluginConfig<Theme extends object = object> extends UserConfig<Theme> {
  /**
   * Generation mode. Only `global` is supported (a single virtual stylesheet
   * collecting every utility found across the project).
   *
   * @default "global"
   */
  mode?: "global";
}
