import { expect, it } from "bun:test";
import { observePrepareStackTraceWrites } from "./prepare-stack-trace-observer.mjs";

it("counts writes and restores the original prepareStackTrace descriptor", () => {
  const descriptor = Object.getOwnPropertyDescriptor(Error, "prepareStackTrace");
  const observer = observePrepareStackTraceWrites();

  try {
    Error.prepareStackTrace = () => "first";
    Error.prepareStackTrace = () => "second";
    expect(observer.writeCount()).toEqual(2);
  } finally {
    observer.restore();
  }
  expect(Object.getOwnPropertyDescriptor(Error, "prepareStackTrace")).toEqual(descriptor);
});
