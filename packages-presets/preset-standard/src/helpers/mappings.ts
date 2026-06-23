export const directionMap: Record<string, string[]> = {
  l: ["-left"],
  r: ["-right"],
  t: ["-top"],
  b: ["-bottom"],
  s: ["-inline-start"],
  e: ["-inline-end"],
  x: ["-inline"],
  y: ["-block"],
  "": [""],
  bs: ["-block-start"],
  be: ["-block-end"],
  // No three-letter `is`/`ie`: the inline axis uses single-letter `s`/`e`
  // (de-dup — `mis`≡`ms`). Block axis keeps `bs`/`be` (no single-letter form).
  block: ["-block-start", "-block-end"],
  inline: ["-inline-start", "-inline-end"],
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
  s: ["-end-start", "-start-start"],
  is: ["-end-start", "-start-start"],
  e: ["-start-end", "-end-end"],
  ie: ["-start-end", "-end-end"],
  ss: ["-start-start"],
  "bs-is": ["-start-start"],
  "is-bs": ["-start-start"],
  se: ["-start-end"],
  "bs-ie": ["-start-end"],
  "ie-bs": ["-start-end"],
  es: ["-end-start"],
  "be-is": ["-end-start"],
  "is-be": ["-end-start"],
  ee: ["-end-end"],
  "be-ie": ["-end-end"],
  "ie-be": ["-end-end"],
};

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
