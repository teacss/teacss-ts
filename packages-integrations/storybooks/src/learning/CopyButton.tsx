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
    <span className="d:grid gap:1 min-w:0">
      <button
        type="button"
        className="min-h:[40px] p-inline:3 border-width:1 border-color:neutral-500 rd:2x bg-color:neutral-100 text-color:neutral-950 cursor:pointer"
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
      <span role="status" className="font-size:[13px] overflow-wrap:anywhere">
        {status}
      </span>
    </span>
  );
}
