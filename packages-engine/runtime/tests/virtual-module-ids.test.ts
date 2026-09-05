import { expect, it } from "bun:test";
import { createContext } from "../src";

it("does not treat a directory named after the virtual prefix as a stylesheet", async () => {
  const { RESOLVED_ID_RE, RESOLVED_ID_WITH_QUERY_RE } = await createContext().getVMPRegexes();

  expect(RESOLVED_ID_RE.test("/__tea_x/other.css")).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("/__tea_x/other.css?inline")).toEqual(false);
  expect(RESOLVED_ID_RE.test("C:\\__tea_x\\other.css")).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("C:\\__tea_x\\other.css?inline")).toEqual(false);
});

it("does not identify virtual stylesheet names or extensions inside suffixes", async () => {
  const { RESOLVED_ID_RE, RESOLVED_ID_WITH_QUERY_RE } = await createContext().getVMPRegexes();

  expect(RESOLVED_ID_RE.test("/__tea_x.txt?name=.css")).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("/__tea_x.txt?name=.css")).toEqual(false);
  expect(RESOLVED_ID_RE.test("/source.ts?module=/__tea.css")).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("/source.ts?module=/__tea.css")).toEqual(false);
  expect(RESOLVED_ID_RE.test("/source.ts#module=/__tea.css")).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("/source.ts#module=/__tea.css")).toEqual(false);
  expect(RESOLVED_ID_RE.test("/__tea_x.css?name=.css")).toEqual(false);
});

it("preserves literal prefixes and layer captures in POSIX and Windows paths", async () => {
  const { RESOLVED_ID_RE, RESOLVED_ID_WITH_QUERY_RE } = await createContext({ virtualModulePrefix: "tea+dev" }).getVMPRegexes();

  expect(RESOLVED_ID_RE.exec("/project/tea+dev_components.css")?.[1]).toEqual("components");
  expect(RESOLVED_ID_RE.exec("C:\\project\\tea+dev_components.css")?.[1]).toEqual("components");
  expect(RESOLVED_ID_WITH_QUERY_RE.exec("/project/tea+dev_components.css?inline")?.slice(1)).toEqual(["_components", "?inline"]);
  const baseMatch = RESOLVED_ID_WITH_QUERY_RE.exec("C:\\project\\tea+dev.css?inline");
  expect(baseMatch?.[1] === undefined).toEqual(true);
  expect(baseMatch?.[2]).toEqual("?inline");
  expect(RESOLVED_ID_RE.test("/teaadev.css")).toEqual(false);
  expect(RESOLVED_ID_RE.test("/tea+dev.css.map")).toEqual(false);
});

it("matches complete multiline queries without treating them as part of the filename", async () => {
  const { RESOLVED_ID_RE, RESOLVED_ID_WITH_QUERY_RE } = await createContext().getVMPRegexes();
  const query = "?value=first\nsecond\rthird\u2028fourth\u2029fifth";

  expect(RESOLVED_ID_WITH_QUERY_RE.exec(`/__tea_base.css${query}`)?.slice(1)).toEqual(["_base", query]);
  expect(RESOLVED_ID_RE.test(`/__tea_base.css${query}`)).toEqual(false);
  expect(RESOLVED_ID_WITH_QUERY_RE.test("/line\nbreak/__tea.css?inline")).toEqual(true);
});
