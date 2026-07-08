export const directionMap = {
  "": [""],
  x: ["-inline"],
  y: ["-block"],
  s: ["-inline-start"],
  e: ["-inline-end"],
  u: ["-block-start"],
  d: ["-block-end"],
  t: ["-top"],
  r: ["-right"],
  b: ["-bottom"],
  l: ["-left"],
} as const;
export type DirectionKey = keyof typeof directionMap;

export type DirectionConflictSide = "top" | "right" | "bottom" | "left" | "inline-start" | "inline-end" | "block-start" | "block-end";

export const directionKeys = ["", "x", "y", "s", "e", "u", "d", "t", "r", "b", "l"] as const satisfies readonly DirectionKey[];

export function isDirectionKey(value: string): value is DirectionKey {
  return value in directionMap;
}

export const directionConflictMap: Record<DirectionKey, readonly DirectionConflictSide[]> = {
  "": ["top", "right", "bottom", "left", "inline-start", "inline-end", "block-start", "block-end"],
  x: ["inline-start", "inline-end"],
  y: ["block-start", "block-end"],
  s: ["inline-start"],
  e: ["inline-end"],
  u: ["block-start"],
  d: ["block-end"],
  t: ["top"],
  r: ["right"],
  b: ["bottom"],
  l: ["left"],
};

export const insetEdgeKeys = ["i", "i-x", "i-y", "i-s", "i-e", "i-u", "i-d", "i-t", "i-r", "i-b", "i-l"] as const;
export type InsetEdgeKey = (typeof insetEdgeKeys)[number];

export const insetEdgeMap: Record<InsetEdgeKey, string[]> = {
  i: ["inset"],
  "i-x": ["inset-inline"],
  "i-y": ["inset-block"],
  "i-s": ["inset-inline-start"],
  "i-e": ["inset-inline-end"],
  "i-u": ["inset-block-start"],
  "i-d": ["inset-block-end"],
  "i-t": ["top"],
  "i-r": ["right"],
  "i-b": ["bottom"],
  "i-l": ["left"],
};

type InsetDirectionKey = "" | "s" | "e" | "u" | "d" | "x" | "y" | "t" | "r" | "b" | "l";

export const insetDirectionMap = {
  "": "i",
  s: "i-s",
  e: "i-e",
  u: "i-u",
  d: "i-d",
  x: "i-x",
  y: "i-y",
  t: "i-t",
  r: "i-r",
  b: "i-b",
  l: "i-l",
} as const satisfies Record<InsetDirectionKey, InsetEdgeKey>;

export const linearMap: Record<string, string[]> = {
  top: ["top"],
  bottom: ["bottom"],
  left: ["left"],
  right: ["right"],
  inline: ["left", "right"],
  block: ["top", "bottom"],
  t: ["top"],
  b: ["bottom"],
  l: ["left"],
  r: ["right"],
  x: ["left", "right"],
  y: ["top", "bottom"],
};

export const cornerMap: Record<string, string[]> = {
  l: ["-top-left", "-bottom-left"],
  r: ["-top-right", "-bottom-right"],
  t: ["-top-left", "-top-right"],
  b: ["-bottom-left", "-bottom-right"],
  tl: ["-top-left"],
  tr: ["-top-right"],
  bl: ["-bottom-left"],
  br: ["-bottom-right"],
  "": [""],
  ss: ["-start-start"],
  se: ["-start-end"],
  es: ["-end-start"],
  ee: ["-end-end"],
};

export const radiusConflictKeys = ["", "t", "r", "b", "l", "tl", "tr", "br", "bl", "s", "e", "u", "d", "ss", "se", "es", "ee"] as const;

const radiusConflictOrder = ["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"];
const radiusConflictMap: Record<string, string[]> = {
  "": radiusConflictOrder.slice(0, 4),
  t: ["top-left", "top-right"],
  r: ["top-right", "bottom-right"],
  b: ["bottom-right", "bottom-left"],
  l: ["top-left", "bottom-left"],
  tl: ["top-left"],
  tr: ["top-right"],
  br: ["bottom-right"],
  bl: ["bottom-left"],
  s: ["start-start", "end-start"],
  e: ["start-end", "end-end"],
  u: ["start-start", "start-end"],
  d: ["end-start", "end-end"],
  ss: ["start-start"],
  se: ["start-end"],
  es: ["end-start"],
  ee: ["end-end"],
};

export function radiusCornersForConflict(key: string): string[] {
  const corners = radiusConflictMap[key] ?? radiusConflictOrder;
  return corners.slice().sort((a, b) => radiusConflictOrder.indexOf(a) - radiusConflictOrder.indexOf(b));
}

export const placementMap: Record<string, string> = {
  top: "top",
  bottom: "bottom",
  left: "left",
  right: "right",
  center: "center",
  "top-left": "top left",
  "top-right": "top right",
  "bottom-left": "bottom left",
  "bottom-right": "bottom right",
};

export const flexboxPlaceMap: Record<string, string> = {
  auto: "auto",
  start: "start",
  end: "end",
  "safe-end": "safe end",
  center: "center",
  "safe-center": "safe center",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
  baseline: "baseline",
  last: "last baseline",
  stretch: "stretch",
  normal: "normal",
};

export const flexboxAlignMap: Record<string, string> = {
  ...flexboxPlaceMap,
  start: "flex-start",
  end: "flex-end",
  "safe-end": "safe flex-end",
};

export const gridDirectionMap: Record<string, string> = {
  min: "min-content",
  max: "max-content",
  fr: "minmax(0,1fr)",
};

export const wordBreakMap: Record<string, string> = {
  all: "break-all",
  keep: "keep-all",
};

export const repeatMap: Record<string, string> = {
  x: "repeat-x",
  y: "repeat-y",
  no: "no-repeat",
  none: "no-repeat",
  both: "repeat",
  round: "round",
  space: "space",
};

export const boxMap: Record<string, string> = {
  border: "border-box",
  padding: "padding-box",
  content: "content-box",
  fill: "fill-box",
  stroke: "stroke-box",
  view: "view-box",
  text: "text",
};
