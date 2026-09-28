import { expect, it } from "bun:test";
import { assertBrowserReport } from "./check-browser.mjs";

it("requires completed, nonempty browser assertions rather than HTTP success", () => {
  expect(() => assertBrowserReport(undefined, "/")).toThrow("missing or incomplete");
  expect(() => assertBrowserReport({ passed: true, count: 0, results: [] }, "/")).toThrow("missing or incomplete");
  expect(() => assertBrowserReport({ passed: true, count: 2, results: [{ passed: true }] }, "/")).toThrow("missing or incomplete");
  expect(() => assertBrowserReport({ passed: true, count: 1, results: [{ name: "padding", passed: false }] }, "/scaling")).toThrow("padding");
  expect(() => assertBrowserReport({ passed: true, count: 1, results: [{ passed: true }] }, "/")).not.toThrow();
});
