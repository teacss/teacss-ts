import type { StringifiedUtil, TeacssGenerator } from "@teacss/core";
import { notNull } from "@teacss/core";

type Writeable<T> = { -readonly [P in keyof T]: T[P] };

export type ResolvedApplyToken = readonly [name: string, utilities: Awaited<ReturnType<TeacssGenerator["parseToken"]>>];
export type PreparedApplyUtility = Writeable<StringifiedUtil>;

export async function resolveApplyTokens(classNames: readonly string[], generator: TeacssGenerator): Promise<ResolvedApplyToken[]> {
  return await Promise.all(classNames.map(async (name) => [name, await generator.parseToken(name, "-")] as const));
}

export function missingApplyTokens(tokens: readonly ResolvedApplyToken[]): string[] {
  return tokens.filter(([, utilities]) => utilities == null).map(([name]) => name);
}

export function prepareApplyUtilities(tokens: readonly ResolvedApplyToken[], parentOrders: ReadonlyMap<string, number>): PreparedApplyUtility[] {
  return tokens
    .flatMap(([, utilities]) => utilities ?? [])
    .filter(notNull)
    .sort((a, b) => a[0] - b[0])
    .sort((a, b) => (a[3] ? (parentOrders.get(a[3]) ?? 0) : 0) - (b[3] ? (parentOrders.get(b[3]) ?? 0) : 0))
    .reduce<PreparedApplyUtility[]>((prepared, utility) => {
      const target = prepared.find((candidate) => candidate[1] === utility[1] && candidate[3] === utility[3]);
      if (target) target[2] += utility[2];
      else prepared.push([...utility]);
      return prepared;
    }, []);
}
