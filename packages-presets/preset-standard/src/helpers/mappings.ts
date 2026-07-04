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

export const insetEdgeKeys = ["inset", "inset-x", "inset-y", "inset-block", "inset-block-start", "inset-block-end", "inset-inline", "top", "right", "bottom", "left", "start", "end"] as const;
export type InsetEdgeKey = (typeof insetEdgeKeys)[number];

export const insetEdgeMap: Record<InsetEdgeKey, string[]> = {
  inset: ["inset"],
  "inset-x": ["left", "right"],
  "inset-y": ["top", "bottom"],
  "inset-block": ["inset-block"],
  "inset-block-start": ["inset-block-start"],
  "inset-block-end": ["inset-block-end"],
  "inset-inline": ["inset-inline"],
  top: ["top"],
  right: ["right"],
  bottom: ["bottom"],
  left: ["left"],
  start: ["inset-inline-start"],
  end: ["inset-inline-end"],
};

export const physicalInsetEdgeMap: Record<InsetEdgeKey, string[]> = {
  inset: ["inset-top", "inset-right", "inset-bottom", "inset-left"],
  "inset-x": ["inset-left", "inset-right"],
  "inset-y": ["inset-top", "inset-bottom"],
  "inset-block": ["inset-top", "inset-bottom"],
  "inset-block-start": ["inset-top"],
  "inset-block-end": ["inset-bottom"],
  "inset-inline": ["inset-left", "inset-right"],
  top: ["inset-top"],
  right: ["inset-right"],
  bottom: ["inset-bottom"],
  left: ["inset-left"],
  start: ["inset-left"],
  end: ["inset-right"],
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

export const radiusConflictKeys = ["", "x", "y", "t", "r", "b", "l", "tl", "lt", "tr", "rt", "br", "rb", "bl", "lb", "bs", "be", "is", "ie", "bs-is", "bs-ie", "be-is", "be-ie"] as const;

const radiusConflictOrder = ["top-left", "top-right", "bottom-right", "bottom-left", "start-start", "start-end", "end-start", "end-end"];

export function radiusCornersForConflict(key: string): string[] {
  if (key === "" || key === "x" || key === "y") return radiusConflictOrder.slice(0, 4);
  const corners = cornerMap[key];
  if (!corners) return radiusConflictOrder.slice(0, 4);
  return corners
    .map((corner) => corner.replace(/^-/, ""))
    .filter(Boolean)
    .sort((a, b) => radiusConflictOrder.indexOf(a) - radiusConflictOrder.indexOf(b));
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
