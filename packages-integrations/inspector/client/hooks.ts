import { useEffect, useState } from "react";

/** Parse `#/path?query` into `{ path, params }`, reactive to hashchange. */
export interface Route {
  path: string;
  params: URLSearchParams;
}

function parse(): Route {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  const [path, query = ""] = hash.split("?");
  return { path: path || "/", params: new URLSearchParams(query) };
}

export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(parse);
  useEffect(() => {
    const onChange = () => setRoute(parse());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

/** Load data once (and on `deps` change); returns `{ data, error, loading, reload }`. */
export function useAsync<T>(loader: () => Promise<T>, deps: unknown[]): { data?: T; error?: string; loading: boolean; reload: () => void } {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [nonce, setNonce] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: refetch is keyed by the caller's `deps` plus the reload `nonce`; `loader` is re-created each render and intentionally not a dependency.
  useEffect(() => {
    let active = true;
    setState({ loading: true });
    loader()
      .then((data) => active && setState({ data, loading: false }))
      .catch((e) => active && setState({ error: e instanceof Error ? e.message : String(e), loading: false }));
    return () => {
      active = false;
    };
  }, [...deps, nonce]);
  return { ...state, reload: () => setNonce((n) => n + 1) };
}

/** Debounce a changing value by `ms`. */
export function useDebounced<T>(value: T, ms: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
