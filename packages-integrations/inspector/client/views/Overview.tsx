import { byteLength, fetchOverview, prettyBytes } from "../api";
import { useAsync } from "../hooks";
import { MatchedTable } from "./MatchedTable";

export function Overview() {
  const { data, error, loading, reload } = useAsync(fetchOverview, []);

  if (loading) return <div className="state">Loading overview…</div>;
  if (error) return <div className="state error">Failed: {error}</div>;
  if (!data) return null;

  return (
    <div className="view">
      <header className="view-head">
        <h1>Overview</h1>
        <button type="button" onClick={reload}>
          Refresh
        </button>
      </header>

      <div className="stats">
        <Stat label="Utilities" value={String(data.matched.length)} />
        <Stat label="CSS size" value={prettyBytes(byteLength(data.css))} />
        <Stat label="Gzipped" value={prettyBytes(data.gzipSize)} />
        <Stat label="Layers" value={String(data.layers.length)} />
      </div>

      <section>
        <h2>Layers</h2>
        <ul className="layers">
          {data.layers.map((l) => (
            <li key={l.name}>
              <code>{l.name}</code>
              <span className="muted">{prettyBytes(byteLength(l.css))}</span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Matched utilities</h2>
        <MatchedTable rows={data.matched} showModules />
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </div>
  );
}
