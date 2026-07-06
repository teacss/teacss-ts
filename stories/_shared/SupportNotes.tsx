import type { ReactNode } from "react";

const supportNoteClassName = "m-t:[10px] m-x:0 m-b:0 max-w:[680px] font-size:[13px] line-height:[1.5] text-color:[color-mix(in_oklab,currentColor_72%,transparent)]";

export function BrowserGatedNote({ children }: { children: ReactNode }) {
  return (
    <p data-support="browser-gated" className={supportNoteClassName}>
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
