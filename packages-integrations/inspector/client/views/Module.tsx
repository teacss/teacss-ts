import { fetchModule, prettyBytes } from "../api";
import { useAsync } from "../hooks";
import { MatchedTable } from "./MatchedTable";

export function Module({ id }: { id: string }) {
  const { data, error, loading } = useAsync(() => fetchModule(id), [id]);

  if (!id) return <div className="state">Pick a module from the sidebar.</div>;
  if (loading) return <div className="state">Loading module…</div>;
  if (error) return <div className="state error">Failed: {error}</div>;
  if (!data) return null;

  return (
    <div className="view">
      <header className="view-head">
        <h1 className="ellipsis" title={data.id}>
          {data.id}
        </h1>
        <span className="muted">{prettyBytes(data.gzipSize)} gzipped</span>
      </header>

      <section>
        <h2>Matched utilities ({data.matched.length})</h2>
        <MatchedTable rows={data.matched} />
      </section>

      <section>
        <h2>Generated CSS</h2>
        <pre className="code">{data.css || "/* nothing generated */"}</pre>
      </section>

      <section>
        <h2>Source</h2>
        <pre className="code source">{data.code}</pre>
      </section>
    </div>
  );
}
