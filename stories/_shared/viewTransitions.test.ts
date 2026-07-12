import { describe, expect, it } from "bun:test";
import { startViewTransition } from "./viewTransitions";

describe("startViewTransition", () => {
  it("lets a native host schedule the state update", () => {
    let scheduledUpdate: (() => void) | undefined;
    let updates = 0;
    const host = {
      startViewTransition(update: () => void) {
        scheduledUpdate = update;
      },
    };

    expect(startViewTransition(host, () => updates++)).toEqual("native");
    expect(updates).toEqual(0);
    scheduledUpdate?.();
    expect(updates).toEqual(1);
  });

  it("updates immediately when the API is unavailable", () => {
    let updates = 0;

    expect(startViewTransition({}, () => updates++)).toEqual("fallback");
    expect(updates).toEqual(1);
  });

  it("falls back exactly once when starting the transition throws", () => {
    let updates = 0;
    const host = {
      startViewTransition() {
        throw new Error("not available for this root");
      },
    };

    expect(startViewTransition(host, () => updates++)).toEqual("fallback");
    expect(updates).toEqual(1);
  });
});
