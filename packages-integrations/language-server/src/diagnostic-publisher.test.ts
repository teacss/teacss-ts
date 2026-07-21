import { expect, it } from "bun:test";
import { createDiagnosticPublisher } from "./diagnostic-publisher";

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((resolvePromise) => {
    resolve = resolvePromise;
  });
  return { promise, resolve };
}

interface TestDocument {
  uri: string;
  version: number;
}

it("publishes only the latest diagnostics for a document", async () => {
  const firstDiagnostics = deferred<readonly unknown[]>();
  const sent: { uri: string; diagnostics: readonly unknown[] }[] = [];
  const publisher = createDiagnosticPublisher<TestDocument>({
    getDiagnostics(document) {
      return document.version === 1 ? firstDiagnostics.promise : Promise.resolve(["latest"]);
    },
    sendDiagnostics(uri, diagnostics) {
      sent.push({ uri, diagnostics });
    },
    reportError() {},
  });

  const firstPublication = publisher.publish({ uri: "file:///app.tsx", version: 1 });
  await publisher.publish({ uri: "file:///app.tsx", version: 2 });
  firstDiagnostics.resolve(["stale"]);
  await firstPublication;

  expect(sent).toEqual([{ uri: "file:///app.tsx", diagnostics: ["latest"] }]);
});

it("does not publish pending diagnostics after a document is invalidated", async () => {
  const pendingDiagnostics = deferred<readonly unknown[]>();
  const sent: { uri: string; diagnostics: readonly unknown[] }[] = [];
  const publisher = createDiagnosticPublisher<TestDocument>({
    getDiagnostics() {
      return pendingDiagnostics.promise;
    },
    sendDiagnostics(uri, diagnostics) {
      sent.push({ uri, diagnostics });
    },
    reportError() {},
  });

  const publication = publisher.publish({ uri: "file:///app.tsx", version: 1 });
  publisher.invalidate("file:///app.tsx");
  pendingDiagnostics.resolve(["stale"]);
  await publication;

  expect(sent).toEqual([]);
});

it("waits for asynchronous diagnostic delivery to finish", async () => {
  const delivery = deferred<void>();
  const deliveryStarted = deferred<void>();
  let finished = false;
  const publisher = createDiagnosticPublisher<TestDocument>({
    async getDiagnostics() {
      return ["diagnostic"];
    },
    sendDiagnostics() {
      deliveryStarted.resolve();
      return delivery.promise;
    },
    reportError() {},
  });

  const publication = publisher.publish({ uri: "file:///app.tsx", version: 1 }).then(() => {
    finished = true;
  });
  await deliveryStarted.promise;
  await Promise.resolve();

  expect(finished).toEqual(false);
  delivery.resolve();
  await publication;
  expect(finished).toEqual(true);
});

it("deduplicates consecutive diagnostic failures and reports them again after recovery", async () => {
  const reports: string[] = [];
  let shouldFail = true;
  const publisher = createDiagnosticPublisher<TestDocument>({
    async getDiagnostics() {
      if (shouldFail) throw new Error("diagnostics failed");
      return [];
    },
    sendDiagnostics() {},
    reportError(uri, error) {
      reports.push(`${uri}: ${error instanceof Error ? error.message : String(error)}`);
    },
  });
  const document = { uri: "file:///app.tsx", version: 1 };

  await publisher.publish(document);
  await publisher.publish(document);
  shouldFail = false;
  await publisher.publish(document);
  shouldFail = true;
  await publisher.publish(document);

  expect(reports).toEqual(["file:///app.tsx: diagnostics failed", "file:///app.tsx: diagnostics failed"]);
});

it("handles rejected asynchronous deliveries and reports them again after recovery", async () => {
  const reports: string[] = [];
  let shouldFail = true;
  const publisher = createDiagnosticPublisher<TestDocument, string>({
    async getDiagnostics() {
      return ["diagnostic"];
    },
    async sendDiagnostics() {
      if (shouldFail) throw new Error("delivery failed");
    },
    reportError(uri, error) {
      reports.push(`${uri}: ${error instanceof Error ? error.message : String(error)}`);
    },
  });
  const document = { uri: "file:///app.tsx", version: 1 };

  await publisher.publish(document);
  await publisher.publish(document);
  shouldFail = false;
  await publisher.publish(document);
  shouldFail = true;
  await publisher.publish(document);

  expect(reports).toEqual(["file:///app.tsx: delivery failed", "file:///app.tsx: delivery failed"]);
});

it("does not let a stale delivery clear the latest failure state", async () => {
  const delivery = deferred<void>();
  const deliveryStarted = deferred<void>();
  const reports: string[] = [];
  const publisher = createDiagnosticPublisher<TestDocument, string>({
    async getDiagnostics(document) {
      if (document.version > 1) throw new Error("latest failed");
      return ["stale"];
    },
    sendDiagnostics() {
      deliveryStarted.resolve();
      return delivery.promise;
    },
    reportError(_uri, error) {
      reports.push(error instanceof Error ? error.message : String(error));
    },
  });

  const stalePublication = publisher.publish({ uri: "file:///app.tsx", version: 1 });
  await deliveryStarted.promise;
  await publisher.publish({ uri: "file:///app.tsx", version: 2 });
  delivery.resolve();
  await stalePublication;
  await publisher.publish({ uri: "file:///app.tsx", version: 3 });

  expect(reports).toEqual(["latest failed"]);
});
