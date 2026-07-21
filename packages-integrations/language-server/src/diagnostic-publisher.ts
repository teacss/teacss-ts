export interface DiagnosticDocument {
  uri: string;
}

export interface DiagnosticPublisherOptions<TDocument extends DiagnosticDocument, TDiagnostic = unknown> {
  getDiagnostics(document: TDocument): Promise<readonly TDiagnostic[]>;
  sendDiagnostics(uri: string, diagnostics: readonly TDiagnostic[]): void | Promise<void>;
  reportError(uri: string, error: unknown): void;
}

export interface DiagnosticPublisher<TDocument extends DiagnosticDocument> {
  publish(document: TDocument): Promise<void>;
  invalidate(uri: string): void;
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

export function createDiagnosticPublisher<TDocument extends DiagnosticDocument, TDiagnostic = unknown>(options: DiagnosticPublisherOptions<TDocument, TDiagnostic>): DiagnosticPublisher<TDocument> {
  const latestRequests = new Map<string, number>();
  const reportedFailures = new Map<string, string>();
  let nextRequest = 0;

  return {
    async publish(document) {
      const request = ++nextRequest;
      latestRequests.set(document.uri, request);

      try {
        const diagnostics = await options.getDiagnostics(document);
        if (latestRequests.get(document.uri) !== request) return;

        await options.sendDiagnostics(document.uri, diagnostics);
        if (latestRequests.get(document.uri) === request) reportedFailures.delete(document.uri);
      } catch (error) {
        if (latestRequests.get(document.uri) !== request) return;

        const message = errorMessage(error);
        if (reportedFailures.get(document.uri) === message) return;

        reportedFailures.set(document.uri, message);
        options.reportError(document.uri, error);
      }
    },
    invalidate(uri) {
      latestRequests.delete(uri);
      reportedFailures.delete(uri);
    },
  };
}
