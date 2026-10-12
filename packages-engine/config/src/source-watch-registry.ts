import { isAbsolute, relative, resolve, sep } from "node:path";
import { type SourceWatchPlan, type SourceWatchPlanning, sourceWatchEventRelevant } from "./source-scan";

type WatchHandle = {
  close(): void;
  on(event: "error", listener: (error: unknown) => void): unknown;
};

type WatchFactory = (directory: string, onChange: (eventType: string, filename: string | Buffer | null) => void, recursive: boolean) => WatchHandle;

function isWithin(parent: string, candidate: string): boolean {
  const path = relative(parent, candidate);
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

export class SourceWatchRegistry {
  #disposed = false;
  #recoveryPrompted = new Map<string, SourceWatchPlan>();
  #watchers = new Map<string, { plan: SourceWatchPlan; handle: WatchHandle }>();

  constructor(
    private readonly createWatcher: WatchFactory,
    private readonly onChange: (target: string | undefined) => void,
    private readonly onError: (error: unknown) => void,
  ) {}

  get roots(): string[] {
    return [...this.#watchers.values()].map(({ plan }) => plan.directory);
  }

  reconcile(planning: SourceWatchPlanning): void {
    if (this.#disposed) return;
    const ordered = [...planning.plans].sort((a, b) => a.directory.length - b.directory.length || a.directory.localeCompare(b.directory));
    const nextPlans = ordered.filter((plan, index) => !plan.recursive || !ordered.slice(0, index).some((parent) => parent.recursive && isWithin(parent.directory, plan.directory)));
    let stalePlan = false;
    const denied: Array<{ key: string; plan: SourceWatchPlan; error: unknown }> = [];
    const staged = new Map<string, { plan: SourceWatchPlan; handle: WatchHandle }>();
    try {
      for (const plan of nextPlans) {
        const key = JSON.stringify(plan);
        if (this.#watchers.has(key)) continue;
        let handle: WatchHandle | undefined;
        try {
          handle = this.createWatcher(
            plan.directory,
            (_eventType, filename) => {
              if (this.#disposed || this.#watchers.get(key)?.handle !== handle || !sourceWatchEventRelevant(plan, filename)) return;
              const affected = filename == null ? (plan.recursive ? [plan.directory] : plan.children.map((child) => resolve(plan.directory, child))) : [resolve(plan.directory, filename.toString())];
              for (const [failedKey, failed] of this.#recoveryPrompted) {
                const targets = failed.recursive ? [failed.directory] : failed.children.map((child) => resolve(failed.directory, child));
                if (
                  affected.some((eventPath) =>
                    targets.some((target) => {
                      const nativeEvent = eventPath.normalize("NFC").toLowerCase();
                      const nativeTarget = target.normalize("NFC").toLowerCase();
                      return isWithin(nativeEvent, nativeTarget) || isWithin(nativeTarget, nativeEvent);
                    }),
                  )
                )
                  this.#recoveryPrompted.delete(failedKey);
              }
              this.onChange(filename == null ? undefined : resolve(plan.directory, filename.toString()));
            },
            plan.recursive,
          );
          const activeHandle = handle;
          handle.on("error", (error) => {
            if (this.#disposed || this.#watchers.get(key)?.handle !== activeHandle) return;
            this.#watchers.delete(key);
            const prompt = !this.#recoveryPrompted.has(key);
            this.#recoveryPrompted.set(key, plan);
            this.closeWatcher(activeHandle);
            this.onError(error);
            if (prompt && !this.#disposed && this.#recoveryPrompted.has(key)) this.onChange(undefined);
          });
          staged.set(key, { plan, handle });
        } catch (error) {
          if (handle) this.closeWatcher(handle);
          const code = (error as NodeJS.ErrnoException)?.code;
          if (code === "ENOENT" || code === "ENOTDIR" || code === "ELOOP") {
            stalePlan = true;
            continue;
          }
          if (!handle && code === "EACCES") {
            denied.push({ key, plan, error });
            continue;
          }
          throw error;
        }
      }
    } catch (error) {
      for (const { handle } of staged.values()) this.closeWatcher(handle);
      throw error;
    }
    if (this.#disposed) {
      for (const { handle } of staged.values()) this.closeWatcher(handle);
      return;
    }
    const committed = new Map<string, { plan: SourceWatchPlan; handle: WatchHandle }>();
    for (const plan of nextPlans) {
      const key = JSON.stringify(plan);
      const watcher = this.#watchers.get(key) ?? staged.get(key);
      if (watcher) committed.set(key, watcher);
    }
    const desired = new Set(nextPlans.map((plan) => JSON.stringify(plan)));
    for (const key of this.#recoveryPrompted.keys()) if (!desired.has(key)) this.#recoveryPrompted.delete(key);
    const previous = this.#watchers;
    this.#watchers = committed;
    for (const [key, { handle }] of previous) {
      if (!committed.has(key)) this.closeWatcher(handle);
    }
    if (this.#disposed || this.#watchers !== committed) return;
    const retryKeys = denied.filter(({ key }) => !this.#recoveryPrompted.has(key)).map(({ key }) => key);
    for (const { key, plan } of denied) this.#recoveryPrompted.set(key, plan);
    for (const error of [...planning.permissionErrors, ...denied.map(({ error }) => error)]) {
      if (this.#disposed || this.#watchers !== committed) return;
      this.onError(error);
    }
    if (!this.#disposed && this.#watchers === committed && (stalePlan || retryKeys.some((key) => this.#recoveryPrompted.has(key)))) this.onChange(undefined);
  }

  retire(): void {
    if (this.#disposed) return;
    this.#disposed = true;
    this.#recoveryPrompted.clear();
    const watchers = this.#watchers;
    this.#watchers = new Map();
    for (const { handle } of watchers.values()) this.closeWatcher(handle);
  }

  private closeWatcher(watcher: WatchHandle): void {
    try {
      watcher.close();
    } catch (error) {
      this.onError(error);
    }
  }
}
