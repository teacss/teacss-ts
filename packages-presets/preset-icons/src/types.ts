import type { IconifyJSON } from "@iconify/types";
import type { CustomIconLoader, IconCustomizations, InlineCollection } from "@iconify/utils";
import type { Awaitable, CSSObject } from "@teacss/core";

export interface ParsedIcon {
  collection: string;
  name: string;
  svg: string;
}

interface IconMeta extends ParsedIcon {
  mode?: IconsOptions["mode"];

  /**
   * @deprecated renamed to `name`
   */
  icon: string;
}

export interface IconsOptions {
  /**
   * Scale related to the current font size (1em).
   *
   * @default 1
   */
  scale?: number;

  /**
   * Mode of generated CSS icons.
   *
   * - `mask` - use background color and the `mask` property for monochrome icons
   * - `bg` - use background image for the icons, colors are static
   * - `auto` - smartly decide mode between `mask` and `bg` per icon based on its style
   *
   * @default 'auto'
   * @see https://antfu.me/posts/icons-in-pure-css
   */
  mode?: "mask" | "bg" | "auto";

  /**
   * Extra CSS properties applied to the generated CSS
   *
   * @default {}
   */
  extraProperties?: Record<string, string>;

  /**
   * Emit warning when missing icons are matched
   *
   * @default false
   */
  warn?: boolean;

  /**
   * Extra collections resolved from data the caller supplies.
   *
   * The preset bundles the `lucide` dataset and loads nothing else on its own —
   * no filesystem lookup, no registry install, no CDN — so this is the way to
   * add another collection. Supply the data inline or through a loader that
   * reads it locally, for example `FileSystemIconLoader` from
   * `@iconify/utils/lib/loader/fs`.
   */
  collections?: Record<string, (() => Awaitable<IconifyJSON>) | undefined | CustomIconLoader | InlineCollection>;

  /**
   * Rule layer
   *
   * @default 'icons'
   */
  layer?: string;

  /**
   * Custom icon customizations.
   */
  customizations?: Omit<IconCustomizations, "additionalProps" | "trimCustomSvg">;

  /**
   * Custom icon unit.
   *
   * @default `em`
   */
  unit?: string;

  /**
   * Processor for the CSS object before stringify
   */
  processor?: (cssObject: CSSObject, meta: Required<IconMeta>) => Awaitable<void>;
}
