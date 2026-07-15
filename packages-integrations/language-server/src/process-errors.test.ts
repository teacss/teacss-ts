import { expect, test } from "bun:test";
import { registerProcessErrorMonitor } from "./process-errors";

test("registers a non-recovering exception monitor", () => {
  let eventName = "";
  let listener: ((error: Error, origin: NodeJS.UncaughtExceptionOrigin) => void) | undefined;
  const messages: string[] = [];
  const target = {
    on(event: "uncaughtExceptionMonitor", callback: (error: Error, origin: NodeJS.UncaughtExceptionOrigin) => void) {
      eventName = event;
      listener = callback;
    },
  };

  registerProcessErrorMonitor(target, (message) => messages.push(message));
  listener?.(new Error("boom"), "unhandledRejection");

  expect(eventName).toEqual("uncaughtExceptionMonitor");
  expect(messages).toEqual(["[teacss] Unhandled rejection: boom"]);
});
