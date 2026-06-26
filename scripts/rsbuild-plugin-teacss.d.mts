import type { RsbuildPlugin } from "@rsbuild/core";

/** Generate TeaCSS utilities and optimize with lightningcss — the postcss-free build path. */
export function pluginTeacss(options?: {
  /** Project root to scan + resolve config from. @default process.cwd() */
  cwd?: string;
  /** Path to teacss.config.ts. */
  configPath?: string;
  /** lightningcss targets (major<<16 | minor<<8) controlling vendor prefixing. */
  targets?: Record<string, number>;
  /** Minify the output. @default true */
  minify?: boolean;
}): RsbuildPlugin;
