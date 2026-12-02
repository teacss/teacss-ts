import { LoaderCircleIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

type Phase = "idle" | "pending" | "success" | "failure";

export function SaveChanges({ save }: { save: (signal: AbortSignal) => Promise<void> }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const active = useRef<AbortController | null>(null);
  const statusId = useId();
  const pending = phase === "pending";

  useEffect(
    () => () => {
      const controller = active.current;
      active.current = null;
      controller?.abort();
    },
    [],
  );

  async function submit() {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPhase("pending");
    try {
      await save(controller.signal);
      if (active.current === controller) setPhase("success");
    } catch {
      if (active.current === controller) setPhase("failure");
    } finally {
      if (active.current === controller) active.current = null;
    }
  }

  return (
    <div className="stack-column gap:2 ali:start">
      <button aria-busy={pending} aria-disabled={pending} aria-describedby={statusId} className="btn btn--primary" onClick={submit} type="button">
        <span>Save changes</span>
        <span className="btn-spinner" aria-hidden="true">
          <LoaderCircleIcon className="loading" />
        </span>
      </button>
      <p className="prose-2x m:0" id={statusId} role="status">
        {pending ? "Saving changes. Please wait before saving again." : phase === "success" ? "Changes saved." : phase === "failure" ? "Changes could not be saved. Try Save changes again." : "Your changes are ready to save."}
      </p>
    </div>
  );
}

export function ButtonLoading() {
  const [result, setResult] = useState("slow");
  return (
    <div className="stack-column gap:2 ali:start">
      <label>
        Simulated response{" "}
        <select className="select" value={result} onChange={(event) => setResult(event.currentTarget.value)}>
          <option value="fast">Fast success (200ms)</option>
          <option value="slow">Slow success (1200ms)</option>
          <option value="failure">Failure (1200ms)</option>
        </select>
      </label>
      <SaveChanges
        save={(signal) =>
          new Promise<void>((resolve, reject) => {
            const timer = setTimeout(
              () => {
                signal.removeEventListener("abort", abort);
                if (result === "failure") reject(new Error("The demo request failed."));
                else resolve();
              },
              result === "fast" ? 200 : 1200,
            );
            function abort() {
              clearTimeout(timer);
              reject(new Error("The demo request was cancelled."));
            }
            signal.addEventListener("abort", abort, { once: true });
          })
        }
      />
    </div>
  );
}
