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

const globalGetter = Object.getOwnPropertyDescriptor(RegExp.prototype, "global")?.get;
const stickyGetter = Object.getOwnPropertyDescriptor(RegExp.prototype, "sticky")?.get;

export const nativeRegExpExec = RegExp.prototype.exec;

export function intrinsicRegExpSource(value: RegExp): string {
  return Reflect.apply(sourceGetter, value, []);
}

/** The `g`/`y` answer alone, for callers that branch on it without paying the full flag walk. */
export function intrinsicRegExpGlobalOrSticky(value: RegExp): boolean {
  return !!((globalGetter && Reflect.apply(globalGetter, value, [])) || (stickyGetter && Reflect.apply(stickyGetter, value, [])));
}

export function intrinsicRegExpFlags(value: RegExp): string {
  let flags = "";
  for (const [flag, getter] of flagGetters) {
    if (getter && Reflect.apply(getter, value, [])) flags += flag;
  }
  return flags;
}

/** Match from the start without leaking state, preserving custom exec behavior. */
export function matchRegex(input: string, matcher: RegExp): RegExpExecArray | null {
  const exec = matcher.exec;
  if (!intrinsicRegExpGlobalOrSticky(matcher)) return Reflect.apply(exec, matcher, [input]);

  const lastIndex = Object.getOwnPropertyDescriptor(matcher, "lastIndex");
  if (lastIndex?.writable === false) {
    if (exec !== nativeRegExpExec) return Reflect.apply(exec, matcher, [input]);
    const executable = new RegExp(intrinsicRegExpSource(matcher), intrinsicRegExpFlags(matcher));
    return Reflect.apply(nativeRegExpExec, executable, [input]);
  }

  matcher.lastIndex = 0;
  try {
    return Reflect.apply(exec, matcher, [input]);
  } finally {
    if (Object.getOwnPropertyDescriptor(matcher, "lastIndex")?.writable !== false) matcher.lastIndex = 0;
  }
}
