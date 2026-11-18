import { useCallback, useEffect, useRef, useState } from "react";

export type CopyStatus = "idle" | "copied" | "failed";
export type CopyState = { status: CopyStatus; text: string };
export const COPY_LABELS: Record<CopyStatus, string> = { idle: "Copy", copied: "Copied", failed: "Copy failed" };
const IDLE: CopyState = { status: "idle", text: "" };

/** Copies text and reports the latest call's result for 1.5s; a late result from an earlier call is dropped. */
export function useCopy() {
  const [state, setState] = useState(IDLE);
  const latest = useRef(0);
  useEffect(() => {
    if (state === IDLE) return;
    const timer = setTimeout(() => setState(IDLE), 1500);
    return () => clearTimeout(timer);
  }, [state]);
  const copy = useCallback((text: string) => {
    const call = ++latest.current;
    const settle = (status: CopyStatus) => {
      if (call === latest.current) setState({ status, text });
    };
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => settle("copied"),
        () => settle("failed"),
      );
  }, []);
  return [state, copy] as const;
}

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, copy] = useCopy();
  const status = copied.text === text ? copied.status : "idle";
  return (
    <span className="d:grid gap:1 min-w:0 font-family:sans">
      <button
        type="button"
        className="min-h:9 min-h:8@sm p-block:1 p-inline:3 rd:2x btn--minimal font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-color:focused-900@focus-visible outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2"
        onClick={() => copy(text)}
      >
        {label}
      </button>
      <span role="status" className="font-size:1x line-height:2x overflow-wrap:anywhere">
        {status === "copied" ? "Copied" : status === "failed" ? "Copy failed. Select the displayed text to copy manually." : ""}
      </span>
    </span>
  );
}
