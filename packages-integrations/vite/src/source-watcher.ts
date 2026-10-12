import { watch } from "node:fs";
import { createSourceDeclarationCheck, planSourceWatches, probeSourceDeclarations, type SourceDeclarationProbe, SourceWatchRegistry, type sourceDeclarationStateOf, sourceDeclarationWatchTargets } from "@teacss/config/internal/source-scan";

export function createDeclarationWatcher(readState: () => ReturnType<typeof sourceDeclarationStateOf>, onChange: () => Promise<void>, onError: (error: unknown) => void) {
  let observed: SourceDeclarationProbe | undefined;
  let closed = false;
  let revision = 0;
  let baseline: Promise<SourceDeclarationProbe> | undefined;
  let pending = Promise.resolve();
  const registry = new SourceWatchRegistry(
    (directory, emit, recursive) => watch(directory, { recursive }, emit),
    () => check(),
    onError,
  );

  const integrity = createSourceDeclarationCheck(
    readState,
    async (current) => {
      await pending;
      if (!closed && current.signature !== observed?.signature) await check();
    },
    onError,
  );

  function reconcile() {
    registry.reconcile(planSourceWatches(sourceDeclarationWatchTargets(readState())));
  }

  function check() {
    if (closed) return;
    pending = pending
      .then(async () => {
        if (closed) return;
        reconcile();
        const version = revision;
        const expected = baseline;
        const current = await probeSourceDeclarations(readState());
        const loaded = await expected;
        if (closed || version !== revision) return;
        if (loaded) observed = loaded;
        baseline = undefined;
        if (current.signature === observed?.signature) return;
        const previous = observed;
        observed = current;
        try {
          await onChange();
        } catch (error) {
          observed = previous;
          throw error;
        }
        if (!closed && version === revision) observed = current;
      })
      .catch(onError);
    return pending;
  }

  function retire() {
    closed = true;
    integrity.retire();
    registry.retire();
  }

  return {
    resolved() {
      if (closed) return;
      reconcile();
      revision++;
      baseline = probeSourceDeclarations(readState(), true, observed);
      // Install rejection handling now; queued work may be awaiting host replay.
      void baseline.catch(onError);
      check();
    },
    retire,
    async close() {
      retire();
      await integrity.close();
      await pending;
    },
  };
}
