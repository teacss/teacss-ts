import { expect, test } from "bun:test";
import { buildConditionSelector, type ConditionResolver, parseCondition, parseConditions, type ResolvedCondition, resolveConditions } from "./condition";

test("condition parsing excludes inherited segments exposed by an earlier getter", () => {
  const conditions = [".active", ".removed"];
  Object.setPrototypeOf(conditions, [".active", ".inherited"]);
  Object.defineProperty(conditions, "0", {
    get() {
      delete conditions[1];
      return ".active";
    },
  });

  expect(parseConditions(conditions)).toEqual([parseCondition(".active")]);
});

test("condition resolution excludes inherited conditions exposed by a resolver", () => {
  const conditions = parseConditions(["custom", ".removed"]);
  Object.setPrototypeOf(conditions, parseConditions(["custom", ".inherited"]));
  const resolver: ConditionResolver = (_condition, context) => {
    delete context.conditions[1];
    return { suffix: ":hover" };
  };

  expect(resolveConditions(conditions, [resolver])).toEqual({ resolved: [{ suffix: ":hover" }], unresolved: [] });
});

test("condition resolution excludes inherited resolvers exposed by an earlier callback", () => {
  const conditions = parseConditions(["custom"]);
  const resolvers: ConditionResolver[] = [
    () => {
      delete resolvers[1];
      return undefined;
    },
    () => ({ suffix: ":focus" }),
  ];
  const prototype: ConditionResolver[] = [() => undefined, () => ({ suffix: ":hover" })];
  Object.setPrototypeOf(resolvers, prototype);

  expect(resolveConditions(conditions, resolvers)).toEqual({ resolved: [], unresolved: conditions });
});

test("selector assembly excludes inherited conditions exposed while snapshotting fields", () => {
  const conditions: ResolvedCondition[] = [
    {
      get suffix() {
        delete conditions[1];
        return ":hover";
      },
    },
    { parent: "@media removed" },
  ];
  const prototype: ResolvedCondition[] = [{}, { parent: "@media inherited" }];
  Object.setPrototypeOf(conditions, prototype);

  expect(buildConditionSelector(".probe", conditions)).toEqual({ selector: ".probe:hover", parents: [] });
});
