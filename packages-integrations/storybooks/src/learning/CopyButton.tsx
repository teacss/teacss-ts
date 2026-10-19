import { useEffect, useRef, useState } from "react";

export function CopyButton({ text, label }: { text: string; label: string }) {
  const [status, setStatus] = useState("");
  const request = useRef(0);
  useEffect(() => {
    request.current++;
    setStatus("");
    return () => {
      request.current++;
    };
  }, [text]);
  return (
    <span className="d:grid gap:1 min-w:0 font-family:sans">
      <button
        type="button"
        className="min-h:9 min-h:8@sm p-block:1 p-inline:3 border-width:1 border-color:neutral-600 border-color:neutral-700@hover rd:2x bg-color:neutral-200 bg-color:neutral-300@hover text-color:neutral-950 font-size:3x font-size:2x@sm line-height:3x line-height:2x@sm cursor:pointer outline-color:focused-900@focus-visible outline-style:solid@focus-visible outline-width:2@focus-visible outline-offset:2"
        onClick={async () => {
          const current = ++request.current;
          setStatus("Copying…");
          try {
            if (!navigator.clipboard) throw new Error("Clipboard unavailable");
            await navigator.clipboard.writeText(text);
            if (request.current === current) setStatus("Copied");
          } catch {
            if (request.current === current) setStatus("Copy failed. Select the displayed text to copy manually.");
          }
        }}
      >
        {label}
      </button>
      <span role="status" className="font-size:1x line-height:2x overflow-wrap:anywhere">
        {status}
      </span>
    </span>
  );
}
