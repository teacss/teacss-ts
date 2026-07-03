import type { CSSProperties, ReactNode } from "react";

const supportNoteStyle: CSSProperties = {
  margin: "10px 0 0",
  maxWidth: 680,
  fontSize: 13,
  lineHeight: 1.5,
  color: "color-mix(in oklab, currentColor 72%, transparent)",
};

export function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="browser-gated" style={supportNoteStyle}>
      {children}
    </p>
  );
}

export function BrowserGatedCssNote({ property, value, effect = "a guaranteed live visual effect" }: { property: string; value: string; effect?: ReactNode }) {
  return (
    <BrowserGatedNote>
      Browser-gated reference: CSS.supports("{property}", "{value}") may be false in current browsers, so these rows keep the real TeaCSS classes inspectable instead of promising {effect}.
    </BrowserGatedNote>
  );
}
