import { useState } from "react";
import type { MatchedToken } from "../../src/types";

/** Sortable table of matched tokens shared by Overview and Module views. */
export function MatchedTable({ rows, showModules = false }: { rows: MatchedToken[]; showModules?: boolean }) {
  const [filter, setFilter] = useState("");
  const needle = filter.trim().toLowerCase();
  const visible = needle ? rows.filter((r) => r.token.toLowerCase().includes(needle) || r.category.toLowerCase().includes(needle)) : rows;

  if (!rows.length) return <p className="muted">No utilities matched.</p>;

  return (
    <>
      <input className="filter" placeholder="Filter utilities…" value={filter} onChange={(e) => setFilter(e.target.value)} />
      <table className="matched">
        <thead>
          <tr>
            <th>Token</th>
            <th>CSS</th>
            <th className="num">×</th>
            <th>Category</th>
            {showModules && <th>Modules</th>}
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r.token}>
              <td>
                <code className="token">{r.token}</code>
              </td>
              <td>
                <code className="css">{r.css}</code>
              </td>
              <td className="num">{r.count}</td>
              <td>
                <span className="tag">{r.category}</span>
              </td>
              {showModules && (
                <td className="muted small">
                  {r.modules.length ? (
                    r.modules.map((m) => (
                      <a key={m} href={`#/module?id=${encodeURIComponent(m)}`} className="modlink">
                        {tailPath(m)}
                      </a>
                    ))
                  ) : (
                    <span>—</span>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

function tailPath(id: string): string {
  const parts = id.split(/[\\/]/);
  return parts.slice(-2).join("/");
}
