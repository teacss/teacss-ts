import type { UserConfig } from "@teacss/core";

export interface TeacssPostcssPluginOptions {
  content?: (
    | string
    | {
        raw: string;
        extension: string;
      }
  )[];
  directiveMap?: {
    apply?: string;
    screen?: string;
    theme?: string;
    teacss?: string;
  };
  cwd?: string;
  configOrPath?: string | UserConfig;
}
