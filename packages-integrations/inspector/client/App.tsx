import type { ReactNode } from "react";
import { fetchProject } from "./api";
import { type Route, useAsync, useHashRoute } from "./hooks";
import { Module } from "./views/Module";
import { Overview } from "./views/Overview";
import { Repl } from "./views/Repl";

/** Map the current route to its view (Overview is the default). */
function viewFor(route: Route): ReactNode {
  switch (route.path) {
    case "/repl":
      return <Repl />;
    case "/module":
      return <Module id={route.params.get("id") ?? ""} />;
    default:
      return <Overview />;
  }
}

export function App() {
  const route = useHashRoute();
  const project = useAsync(fetchProject, []);

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="logo">🍵</span>
          <div>
            <strong>TeaCSS</strong>
            <div className="muted small">Inspector{project.data ? ` · v${project.data.version}` : ""}</div>
          </div>
        </div>

        <nav>
          <NavLink href="#/" current={route.path} match="/">
            Overview
          </NavLink>
          <NavLink href="#/repl" current={route.path} match="/repl">
            REPL
          </NavLink>
        </nav>

        {project.data && (
          <>
            <div className="side-meta">
              {project.data.config.presets.length > 0 && (
                <div>
                  <span className="muted small">Presets</span>
                  <div>{project.data.config.presets.join(", ")}</div>
                </div>
              )}
              <div>
                <span className="muted small">Root</span>
                <div className="ellipsis small" title={project.data.root}>
                  {project.data.root}
                </div>
              </div>
            </div>

            <div className="modules">
              <div className="muted small modules-head">Modules ({project.data.modules.length})</div>
              <ul>
                {project.data.modules.map((m) => (
                  <li key={m}>
                    <a href={`#/module?id=${encodeURIComponent(m)}`} className={route.params.get("id") === m ? "active" : ""} title={m}>
                      {shortenUnderRoot(m, project.data!.root)}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </aside>

      <main className="content">{viewFor(route)}</main>
    </div>
  );
}

function NavLink({ href, current, match, children }: { href: string; current: string; match: string; children: ReactNode }) {
  return (
    <a href={href} className={`navlink${current === match ? " active" : ""}`}>
      {children}
    </a>
  );
}

function shortenUnderRoot(id: string, root: string): string {
  const rel = id.startsWith(root) ? id.slice(root.length).replace(/^[\\/]/, "") : id;
  return rel.length > 38 ? `…${rel.slice(-37)}` : rel;
}
