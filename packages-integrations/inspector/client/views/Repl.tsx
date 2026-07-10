import { useState } from "react";
import { fetchRepl } from "../api";
import { useAsync, useDebounced } from "../hooks";

const SAMPLE = "d:flex p:4 bg-color:red-500 text-color:white radius:2x\nfont-weight:bold hover:bg-color:red-600";

export function Repl() {
  const [input, setInput] = useState(SAMPLE);
  const [safelist, setSafelist] = useState(false);
  const debounced = useDebounced(input, 300);
  const { data, error, loading } = useAsync(() => fetchRepl(debounced, safelist), [debounced, safelist]);

  return (
    <div className="view repl">
      <header className="view-head">
        <h1>REPL</h1>
        <label className="toggle">
          <input type="checkbox" checked={safelist} onChange={(e) => setSafelist(e.target.checked)} /> safelist
        </label>
      </header>

      <div className="repl-grid">
        <textarea className="repl-input" spellCheck={false} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type TeaCSS tokens, whitespace-separated…" />
        <div className="repl-output">
          {error ? (
            <div className="state error">Failed: {error}</div>
          ) : (
            <>
              <div className="muted small">{loading ? "Generating…" : `${data?.matched.length ?? 0} matched`}</div>
              <pre className="code">{data?.css || "/* no output */"}</pre>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
