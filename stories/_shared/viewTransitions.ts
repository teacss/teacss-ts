export interface ViewTransitionHost {
  startViewTransition?: (update: () => void) => unknown;
}

export type ViewTransitionStartMode = "fallback" | "native";

export function startViewTransition(host: ViewTransitionHost | null | undefined, update: () => void): ViewTransitionStartMode {
  let didUpdate = false;
  const updateOnce = () => {
    if (didUpdate) return;
    didUpdate = true;
    update();
  };

  if (typeof host?.startViewTransition === "function") {
    try {
      host.startViewTransition(updateOnce);
      return "native";
    } catch {
      // The state change remains useful when a browser rejects this transition root.
    }
  }

  updateOnce();
  return "fallback";
}
