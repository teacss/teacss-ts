const sourceGetter = Object.getOwnPropertyDescriptor(RegExp.prototype, "source")!.get!;
const flagGetters = [
  ["d", Object.getOwnPropertyDescriptor(RegExp.prototype, "hasIndices")?.get],
  ["g", Object.getOwnPropertyDescriptor(RegExp.prototype, "global")?.get],
  ["i", Object.getOwnPropertyDescriptor(RegExp.prototype, "ignoreCase")?.get],
  ["m", Object.getOwnPropertyDescriptor(RegExp.prototype, "multiline")?.get],
  ["s", Object.getOwnPropertyDescriptor(RegExp.prototype, "dotAll")?.get],
  ["u", Object.getOwnPropertyDescriptor(RegExp.prototype, "unicode")?.get],
  ["v", Object.getOwnPropertyDescriptor(RegExp.prototype, "unicodeSets")?.get],
  ["y", Object.getOwnPropertyDescriptor(RegExp.prototype, "sticky")?.get],
] as const;

export const nativeRegExpExec = RegExp.prototype.exec;

export function intrinsicRegExpSource(value: RegExp): string {
  return Reflect.apply(sourceGetter, value, []);
}

export function intrinsicRegExpFlags(value: RegExp): string {
  let flags = "";
  for (const [flag, getter] of flagGetters) {
    if (getter && Reflect.apply(getter, value, [])) flags += flag;
  }
  return flags;
}
