import type { CliEntryItem, TeacssPluginContext, UserConfig } from "@teacss/core";

/** Mark some properties as required, leaving others unchanged */
declare type MarkRequired<T, RK extends keyof T> = Omit<T, RK> & Required<Pick<T, RK>>;

interface CliGenericOptions {
  /**
   * Enable preflights
   */
  preflights?: boolean;
  /**
   * Minify generated CSS
   */
  minify?: boolean;
}

export interface CliOptions extends CliGenericOptions {
  /** Inspect the resolved TeaCSS project without generating CSS. */
  check?: boolean;
  /**
   * Current working directory
   *
   * @default process.cwd()
   */
  cwd?: string;
  /**
   * Glob patterns to scan for files
   */
  patterns?: Array<string>;
  /**
   * Output file path
   */
  outFile?: string;
  /**
   * Watch mode to rebuild on change
   */
  watch?: boolean;
  /**
   * CSS entry file path or project root to discover the entry from.
   */
  config?: string;
  /**
   * Output to standard output
   */
  stdout?: boolean;
  /**
   * Update source files with transformed utilities
   */
  rewrite?: boolean;

  /**
   * Update source files with transformed utilities (deprecated, use --rewrite)
   *
   * @deprecated use `rewrite` instead
   */
  writeTransformed?: boolean;

  /**
   * Enable debug mode
   */
  debug?: boolean;

  /**
   * Whether to output CSS files scanned from patterns to outFile
   *
   * - false: Do not output CSS files
   * - true: Transform and output scanned CSS file contents to outFile
   * - 'multi': Output each CSS file separately with filename format `${originFile}-[hash]`
   * - 'single': Merge multiple CSS files into one output file named `outFile-merged.css`
   *
   * @default true
   */
  splitCss?: boolean | "multi" | "single";

  /**
   * Built-in preset to use as a fallback when the resolved config supplies none.
   */
  preset?: "standard" | false;
  /** Opt-in unmatched-token reporting: warn, error (fail the build), or off (default). */
  unmatched?: "warn" | "error" | "off";
}

export interface CliWatchSession {
  /** Stop this watch invocation without affecting any other watch session. */
  dispose(): Promise<void>;
}

export interface ResolvedCliOptions extends Omit<MarkRequired<CliOptions, "cwd">, "config"> {
  entries: Required<CliEntryItem>[];
  ctx: TeacssPluginContext<UserConfig<object>>;
}

export interface FileEntryItem {
  id: string;
  code: string;
  rewrite: boolean;
  /** Exact source value used to populate the cached fields below. */
  processedCode?: string;
  /** Monotonic invalidation marker guarding asynchronous cache commits. */
  cacheRevision?: number;
  input?: string;
  /** Transform output currently being written, used to recognize early watcher events. */
  pendingRewrittenCode?: string;
  /** Last transformed source confirmed written by rewrite mode. */
  rewrittenCode?: string;
  /** Global transform epoch used to validate the cached matched-token set. */
  tokenEpoch?: number;
  tokens?: Set<string>;
  transformedCode?: string;
}
