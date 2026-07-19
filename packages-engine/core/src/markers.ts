export const INCLUDE_COMMENT = "@teacss-include";
export const IGNORE_COMMENT = "@teacss-ignore";
export const INCLUDE_COMMENT_IDE = "@teacss-ide-include";
export const CSS_PLACEHOLDER = "@teacss-placeholder";
export const SKIP_START_COMMENT = "@teacss-skip-start";
export const SKIP_END_COMMENT = "@teacss-skip-end";
export const SKIP_COMMENT_RE = new RegExp(`(//\\s*?${SKIP_START_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_START_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_START_COMMENT}\\s*?-->)[\\s\\S]*?(//\\s*?${SKIP_END_COMMENT}\\s*?|\\/\\*\\s*?${SKIP_END_COMMENT}\\s*?\\*\\/|<!--\\s*?${SKIP_END_COMMENT}\\s*?-->)`, "g");

export const VIRTUAL_ENTRY_ALIAS = [/^(?:virtual:)?tea(?::(.+))?\.css(\?.*)?$/];
export const LAYER_MARK_ALL = "__ALL__";
