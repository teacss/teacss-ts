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
}

/** Data for one collection the caller supplies: an Iconify dataset factory, a per-icon loader, or SVG by icon name. */
export type CustomCollection = (() => Awaitable<IconifyJSON>) | CustomIconLoader | InlineCollection;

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
   * The collections icons resolve from, by name: `true` names a bundled
   * collection, any other value is a custom collection's data. A list of names
   * reads as each name with `true`.
   *
   * The preset bundles `carbon`, `crypto`, `flagpack`, `logo`, and `lucide`.
   * Naming one or more of them leaves the other bundled collections out: their
   * icons resolve like icons that do not exist. With none named, all five
   * resolve. Custom collections are always added, and one under a bundled name
   * replaces that collection without naming it.
   *
   * There is no filesystem lookup, registry install, or CDN fetch. Supply
   * other data inline or through a local loader such as `FileSystemIconLoader`
   * from `@iconify/utils/lib/loader/fs`.
   */
  collections?: readonly string[] | Record<string, true | CustomCollection | undefined>;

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
