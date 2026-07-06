export const directionMap: Record<string, string[]> = {
  l: ["-left"],
  r: ["-right"],
  t: ["-top"],
  b: ["-bottom"],
  is: ["-inline-start"],
  ie: ["-inline-end"],
  "x-start": ["-inline-start"],
  "x-end": ["-inline-end"],
  x: ["-inline"],
  y: ["-block"],
  "": [""],
  bs: ["-block-start"],
  be: ["-block-end"],
  "y-start": ["-block-start"],
  "y-end": ["-block-end"],
  block: ["-block-start", "-block-end"],
  inline: ["-inline-start", "-inline-end"],
};

export type PhysicalSide = "top" | "right" | "bottom" | "left";

export const physicalDirectionKeys = ["", "x", "y", "t", "r", "b", "l", "is", "ie", "bs", "be"] as const;
export type PhysicalDirectionKey = (typeof physicalDirectionKeys)[number];

export const physicalDirectionMap: Record<PhysicalDirectionKey, readonly PhysicalSide[]> = {
  "": ["top", "right", "bottom", "left"],
  x: ["left", "right"],
  y: ["top", "bottom"],
  t: ["top"],
  r: ["right"],
  b: ["bottom"],
  l: ["left"],
  is: ["left"],
  ie: ["right"],
  bs: ["top"],
  be: ["bottom"],
};

export const insetEdgeKeys = ["inset", "inset-inline", "inset-block", "inset-inline-start", "inset-inline-end", "inset-block-start", "inset-block-end", "top", "right", "bottom", "left"] as const;
export type InsetEdgeKey = (typeof insetEdgeKeys)[number];

export const insetEdgeMap: Record<InsetEdgeKey, string[]> = {
  inset: ["inset"],
  "inset-inline": ["inset-inline"],
  "inset-block": ["inset-block"],
  "inset-inline-start": ["inset-inline-start"],
  "inset-inline-end": ["inset-inline-end"],
  "inset-block-start": ["inset-block-start"],
  "inset-block-end": ["inset-block-end"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
};

export const physicalInsetEdgeMap: Record<InsetEdgeKey, string[]> = {
  inset: ["inset-top", "inset-right", "inset-bottom", "inset-left"],
  "inset-inline": ["inset-left", "inset-right"],
  "inset-block": ["inset-top", "inset-bottom"],
  "inset-inline-start": ["inset-left"],
  "inset-inline-end": ["inset-right"],
  "inset-block-start": ["inset-top"],
  "inset-block-end": ["inset-bottom"],
  top: ["inset-top"],
  right: ["inset-right"],
  bottom: ["inset-bottom"],
  left: ["inset-left"],
};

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
  lt: ["-top-left"],
  tr: ["-top-right"],
  rt: ["-top-right"],
  bl: ["-bottom-left"],
  lb: ["-bottom-left"],
  br: ["-bottom-right"],
  rb: ["-bottom-right"],
  "": [""],
  bs: ["-start-start", "-start-end"],
  be: ["-end-start", "-end-end"],
  is: ["-end-start", "-start-start"],
  ie: ["-start-end", "-end-end"],
  "bs-is": ["-start-start"],
  "bs-ie": ["-start-end"],
  "be-is": ["-end-start"],
  "be-ie": ["-end-end"],
};

export const radiusConflictKeys = ["", "t", "r", "b", "l", "tl", "tr", "br", "bl", "block-start", "block-end", "inline-start", "inline-end", "ss", "se", "es", "ee"] as const;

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
  "block-start": ["start-start", "start-end"],
  "block-end": ["end-start", "end-end"],
  "inline-start": ["start-start", "end-start"],
  "inline-end": ["start-end", "end-end"],
  bs: ["start-start", "start-end"],
  be: ["end-start", "end-end"],
  is: ["start-start", "end-start"],
  ie: ["start-end", "end-end"],
  "bs-is": ["start-start"],
  "bs-ie": ["start-end"],
  "be-is": ["end-start"],
  "be-ie": ["end-end"],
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
  "end-safe": "safe end",
  center: "center",
  "center-safe": "safe center",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
  baseline: "baseline",
  "baseline-last": "last baseline",
  stretch: "stretch",
  normal: "normal",
};

export const flexboxAlignMap: Record<string, string> = {
  ...flexboxPlaceMap,
  start: "flex-start",
  end: "flex-end",
  "end-safe": "safe flex-end",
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
