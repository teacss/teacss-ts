export interface ProcessErrorMonitorTarget {
  on(event: "uncaughtExceptionMonitor", listener: (error: Error, origin: NodeJS.UncaughtExceptionOrigin) => void): unknown;
}

export function registerProcessErrorMonitor(target: ProcessErrorMonitorTarget, report: (message: string) => void) {
  target.on("uncaughtExceptionMonitor", (error, origin) => {
    const label = origin === "unhandledRejection" ? "Unhandled rejection" : "Uncaught exception";
    report(`[teacss] ${label}: ${error.message}`);
  });
}
