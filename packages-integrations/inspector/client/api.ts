import type { ModuleInfo, OverviewInfo, ProjectInfo, ReplResult } from "../src/types";
import { API_BASE } from "../src/types";

const API = `/${API_BASE}`;

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API}${path}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  return (await res.json()) as T;
}

export const fetchProject = () => get<ProjectInfo>("/");
export const fetchOverview = () => get<OverviewInfo>("/overview");
export const fetchModule = (id: string) => get<ModuleInfo>(`/module?id=${encodeURIComponent(id)}`);
export const fetchRepl = (token: string, safelist: boolean) => get<ReplResult>(`/repl?token=${encodeURIComponent(token)}&safelist=${safelist}`);

/** UTF-8 byte length of a string (so sizes match the server's gzip byte count). */
export const byteLength = (s: string): number => new TextEncoder().encode(s).length;

/** Human-readable byte size. */
export function prettyBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(2)} kB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}
