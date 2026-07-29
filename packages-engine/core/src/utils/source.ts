import { escapeRegExp } from "./escape";

const hashLength = 6;
const hashSuffixRE = /^[\da-z]{6}$/;
const cssIdMatcher = /\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/;

export function getPath(id: string) {
  return id.replace(/\?.*$/, "");
}

export function isCssId(id: string) {
  return cssIdMatcher.test(id);
}

export function hash(str: string) {
  let i;
  let l;
  let hval = 0x811c9dc5;

  for (i = 0, l = str.length; i < l; i++) {
    hval ^= str.charCodeAt(i);
    hval += (hval << 1) + (hval << 4) + (hval << 7) + (hval << 8) + (hval << 24);
  }
  return `00000${(hval >>> 0).toString(36)}`.slice(-6);
}

function sourceSkipKeys(code: string, keyFlag: string): ReadonlySet<string> {
  const keys = new Set<string>();
  const keyLength = keyFlag.length + hashLength;
  for (let from = 0; from + keyLength <= code.length; ) {
    const index = code.indexOf(keyFlag, from);
    if (index === -1 || index + keyLength > code.length) break;
    const key = code.slice(index, index + keyLength);
    if (hashSuffixRE.test(key.slice(keyFlag.length))) keys.add(key);
    from = index + 1;
  }
  return keys;
}

function skipKeyPattern(map: ReadonlyMap<string, string>): RegExp | undefined {
  const first = map.keys().next().value;
  if (first === undefined || first.length < hashLength) return;
  const prefix = first.slice(0, -hashLength);
  if (!prefix || /[\da-z]/.test(prefix[0])) return;
  for (const key of map.keys()) {
    if (key.length !== prefix.length + hashLength || !key.startsWith(prefix) || !hashSuffixRE.test(key.slice(prefix.length))) return;
  }
  return new RegExp(`${escapeRegExp(prefix)}[\\da-z]{${hashLength}}`, "g");
}

export function transformSkipCode(code: string, map: Map<string, string>, SKIP_RULES_RE: RegExp, keyFlag: string) {
  const sourceKeys = sourceSkipKeys(code, keyFlag);
  const occupied = new Set([...map.keys(), ...sourceKeys]);
  return code.replace(SKIP_RULES_RE, (matched) => {
    let salt = 0;
    let withHashKey: string;
    while (true) {
      withHashKey = `${keyFlag}${hash(salt ? `${matched}:${salt}` : matched)}`;
      salt++;
      if (map.get(withHashKey) === matched && !sourceKeys.has(withHashKey)) break;
      if (!occupied.has(withHashKey)) break;
    }
    occupied.add(withHashKey);
    map.set(withHashKey, matched);
    return withHashKey;
  });
}

export function restoreSkipCode(code: string, map: Map<string, string>) {
  const pattern = skipKeyPattern(map);
  if (pattern !== undefined) return code.replace(pattern, (key) => map.get(key) ?? key);
  const keys = [...map.keys()].filter(Boolean).sort((left, right) => right.length - left.length);
  if (!keys.length) return code;
  const fallbackPattern = new RegExp(keys.map(escapeRegExp).join("|"), "g");
  return code.replace(fallbackPattern, (key) => map.get(key) ?? key);
}

// https://github.com/dsblv/string-replace-async/blob/main/index.js
export function replaceAsync(string: string, searchValue: RegExp, replacer: (substring: string, ...args: any[]) => Promise<string>) {
  try {
    const matches: Array<{ args: any[]; end: number; start: number }> = [];
    String.prototype.replace.call(string, searchValue, (...args: any[]) => {
      const hasGroups = args.length > 0 && typeof args.at(-1) === "object";
      const offset = args[args.length - (hasGroups ? 3 : 2)] as number;
      Object.defineProperty(matches, matches.length, {
        configurable: true,
        enumerable: true,
        value: {
          args,
          end: offset + String(args[0]).length,
          start: offset,
        },
        writable: true,
      });
      return args[0];
    });
    return Promise.all(matches.map(({ args }) => Promise.resolve(replacer(args[0], ...args.slice(1))))).then((resolved) => {
      let cursor = 0;
      let result = "";
      for (let index = 0; index < matches.length; index++) {
        const match = matches[index];
        if (match.start < cursor) continue;
        result += string.slice(cursor, match.start) + resolved[index];
        cursor = match.end;
      }
      return result + string.slice(cursor);
    });
  } catch (error) {
    return Promise.reject(error);
  }
}
