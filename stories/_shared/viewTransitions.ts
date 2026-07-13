export interface ViewTransitionHost {
  startViewTransition?: (update: () => void) => unknown;
}

export type ViewTransitionStartMode = "fallback" | "native";

type ViewTransitionResult = { ready?: PromiseLike<unknown>; finished?: PromiseLike<unknown> };

export function startViewTransition(host: ViewTransitionHost | null | undefined, update: () => void, onSettled?: (mode: ViewTransitionStartMode) => void): ViewTransitionStartMode {
  let didUpdate = false;
  const updateOnce = () => {
    if (didUpdate) return;
    didUpdate = true;
    update();
  };

  if (typeof host?.startViewTransition === "function") {
    try {
      const result = host.startViewTransition(updateOnce) as ViewTransitionResult | undefined;
      if (result?.ready && result.finished) {
        void Promise.all([result.ready, result.finished]).then(
          () => onSettled?.("native"),
          () => {
            updateOnce();
            onSettled?.("fallback");
          },
        );
      } else {
        onSettled?.("native");
      }
      return "native";
    } catch {
      // The state change remains useful when a browser rejects this transition root.
    }
  }

  updateOnce();
  onSettled?.("fallback");
  return "fallback";
}
