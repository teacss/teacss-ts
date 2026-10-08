import type { ReactNode } from "react";

const supportNoteClassName = "m-t:[10px] m-x:0 m-b:0 max-w:[680px] font-size:[13px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_72%,transparent)]";
const supportStatusClassName =
  "d:inline-flex align-items:center w:max min-h:[22px] p-x:[7px] border-width:1 border-style:solid border-color:[color-mix(in_oklab,currentColor_18%,transparent)] bg-color:[color-mix(in_oklab,currentColor_7%,transparent)] font-family:sans font-size:[11px] font-style:normal font-variant-caps:normal font-weight:7x line-height:[1] letter-spacing:[0.01em] text-color:neutral-950";

function cssSupportResult(property: string, value: string): "supported" | "unsupported" | "unknown" {
  if (typeof CSS === "undefined" || typeof CSS.supports !== "function") return "unknown";
  return CSS.supports(property, value) ? "supported" : "unsupported";
}

export function SupportStatus({ kind, children }: { kind: "browser-gated" | "font-fixture" | "font-gated"; children: ReactNode }) {
  return (
    <span data-support-status={kind} className={supportStatusClassName}>
      {children}
    </span>
  );
}

export function CssSupportStatus({ property, value }: { property: string; value: string }) {
  const result = cssSupportResult(property, value);
  const label = result === "supported" ? "Supported here" : result === "unsupported" ? "Unsupported here" : "Check browser";

  return (
    <span data-support-status="css" data-support-property={property} data-support-value={value} data-support-result={result} className={supportStatusClassName}>
      {label}
    </span>
  );
}

export function FontFixtureStatus() {
  return <SupportStatus kind="font-fixture">Bundled test font</SupportStatus>;
}

export function FontGatedNote({ children }: { children: ReactNode }) {
  return (
    <p role="note" data-support="font-gated" className={supportNoteClassName}>
      <SupportStatus kind="font-gated">Font required</SupportStatus> {children}
    </p>
  );
}

export function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p role="note" data-support="browser-gated" className={supportNoteClassName}>
      <SupportStatus kind="browser-gated">Browser-dependent</SupportStatus> {children}
    </p>
  );
}

export function BrowserGatedCssNote({ property, value, effect = "a guaranteed live visual effect" }: { property: string; value: string; effect?: ReactNode }) {
  return (
    <BrowserGatedNote>
      <CssSupportStatus property={property} value={value} /> Browser-gated reference: CSS.supports("{property}", "{value}") may be false in current browsers, so these rows keep the real TeaCSS classes inspectable instead of promising {effect}.
    </BrowserGatedNote>
  );
}
