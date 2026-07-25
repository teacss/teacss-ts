export type {
  ClassDict,
  ClassValue,
  ConflictAtoms,
  ConflictMeta,
  Merger,
  MergerOptions,
  MergerPlugin,
  MergerProtocolErrorCode,
  MergerTokenOccurrence,
  MergerTokenView,
  OverlapMode,
  ResolveVerdict,
} from "./merge";
export { createMerger, MERGE_OPAQUE, MergerProtocolError } from "./merge";
export type { ClassProp, VariantProps } from "./variants";
export { defineVariants } from "./variants";
