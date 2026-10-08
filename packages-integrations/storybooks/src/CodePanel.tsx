import { type CSSProperties, type ReactElement, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { TOKEN_CLASS, tokenize } from "./highlight";

export interface CodePanelProps {
  /** The snippet to show, already formatted as the reader should copy it. */
  code: string;
  /** Start expanded when the snippet is the documentation itself. */
  defaultOpen?: boolean;
  /** Learning examples use a single toolbar with an explicit disclosure. */
  toolbar?: ReactNode;
  presentation?: "default" | "learning";
  listingId?: string;
  labelledBy?: string;
}

// A border-only hover keeps the control distinct from the panel in both themes.
const CONTROL = "min-h:6 rd:$radius-4x border-width:1 border-color:neutral-900 bg-color:neutral-100 p-y:1 p-x:2 cursor:pointer font-size:1x font-weight:5x line-height:[1.45] text-color:neutral-950 transition-property:[border-color] transition-duration:150 transition-timing:ease border-color:primary-900@hover";

const VEIL = "bg-color:[color-mix(in_oklab,var(--color-neutral-100)_45%,transparent)] bg-image:[linear-gradient(to_top,var(--color-neutral-100)_30%,color-mix(in_oklab,var(--color-neutral-100)_60%,transparent))]";

const LISTING = "min-w:0 overflow-x:auto transition-property:[max-block-size] transition-duration:200 transition-timing:ease-in-out transition:none@motion-reduce";

/*
 * The closed teaser. Measured in the browser: the listing is 14px on a 1.6
 * leading, so a line is 22.39px, and 7.6rem is 121.6px — five whole lines
 * plus 43% of a sixth. The sliver is the point: a clipped line is what says
 * there is more, where a flush five would read as the whole snippet.
 */
const TEASER = "max-h:[7.6rem]";

/** The number of complete lines visible in the closed teaser. */
export const TEASER_LINES = 5;

/** Whether a snippet fits without clipping or reveal controls. */
export function fitsTeaser(code: string): boolean {
  return code.split("\n").length <= TEASER_LINES;
}

const MESSAGE = {
  copied: "Code copied to clipboard",
  failed: "Copy failed — select the code to copy it manually",
} as const;

// Storybook iframes may lack clipboard access, so retain a selection fallback.
function copyBySelection(text: string): boolean {
  const field = document.createElement("textarea");
  field.value = text;
  field.readOnly = true;
  field.style.cssText = "position:fixed;inset-block-start:-9999px;opacity:0";
  document.body.append(field);
  field.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }

  field.remove();
  return copied;
}

async function copy(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyBySelection(text);
  }
}

export function CodePanel({ code, defaultOpen = false, toolbar, presentation = "default", listingId, labelledBy }: CodePanelProps): ReactElement {
  const [open, setOpen] = useState(defaultOpen);
  const [copied, setCopied] = useState<"copied" | "failed" | null>(null);
  const [full, setFull] = useState(0);
  const generatedId = useId();
  const listing = listingId ?? generatedId;
  const body = useRef<HTMLElement>(null);
  const settle = useRef<number>(undefined);
  const copyRequest = useRef(0);
  const currentCode = useRef(code);
  currentCode.current = code;

  const lines = code.split("\n");
  const fits = fitsTeaser(code);
  const learning = presentation === "learning";
  const shown = learning ? open : fits || open;

  // Animate to content height instead of spending the transition on empty space.
  useLayoutEffect(() => {
    const listing = body.current;
    const content = listing?.firstElementChild;
    const measure = () => setFull(code.length === 0 ? 0 : (listing?.scrollHeight ?? 0));
    measure();
    if (!content) return;
    // Generated styles and fonts can arrive after the first layout measurement.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    observer.observe(content);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [code, shown]);

  useEffect(() => {
    copyRequest.current++;
    setCopied(null);
    return () => {
      copyRequest.current++;
      window.clearTimeout(settle.current);
    };
  }, [code]);

  return (
    <div className="min-w:0 bg-color:neutral-150 bg-color:neutral-100@dark" data-code-presentation={presentation}>
      <div className="d:flex flex-wrap:wrap align-items:center justify-content:end gap:2 p-t:2 p-x:2">
        {toolbar}
        {learning && (
          <button type="button" aria-controls={listing} aria-expanded={open} data-code-disclosure="" className={CONTROL} onClick={() => setOpen(!open)}>
            {open ? "Hide code" : "View code"}
          </button>
        )}
        {copied === "failed" && <span className="font-size:1x line-height:[1.45] text-color:neutral-900">Select the code to copy it manually.</span>}
        <button
          className={`min-w:[4.5rem] ${CONTROL}`}
          onClick={() => {
            const request = ++copyRequest.current;
            setCopied(null);
            void copy(code).then((succeeded) => {
              if (request !== copyRequest.current || code !== currentCode.current) return;
              setCopied(succeeded ? "copied" : "failed");
              window.clearTimeout(settle.current);
              // Keep failures visible because they contain recovery instructions.
              if (succeeded) settle.current = window.setTimeout(() => setCopied(null), 1200);
            });
          }}
          type="button"
        >
          {copied === "copied" ? "Copied" : copied === "failed" ? "Failed" : "Copy"}
        </button>
      </div>

      {/* Renders empty from the first paint, which is what makes a repeated polite announcement land. */}
      <span className="sr-only" role="status">
        {copied ? MESSAGE[copied] : ""}
      </span>

      <div className="pos:relative min-w:0">
        <section
          aria-label="Code listing"
          aria-labelledby={labelledBy}
          role={learning ? "tabpanel" : undefined}
          hidden={learning && !open}
          className={`${LISTING} ${fits ? "" : shown ? "overflow-y:auto max-h:$listing-open" : `overflow-y:hidden ${TEASER}`}`}
          id={listing}
          // Keep clipped lines out of the accessibility tree and tab order.
          inert={!shown}
          ref={body}
          style={{ "--listing-open": `min(${learning ? "20rem" : "30rem"}, ${full}px)` } as CSSProperties}
          // Keep horizontal scrolling keyboard-accessible across browsers.
          tabIndex={shown ? 0 : undefined}
        >
          <pre className={`m:0 p-x:0 p-t:0 font-family:mono font-size:2x line-height:[1.6] ${fits ? "p-b:3" : "p-b:12"}`}>
            {lines.map((line, index) => (
              <span className="d:flex gap:3.5 p-e:3.5" key={index}>
                <span aria-hidden="true" className="w:9 flex-shrink:0 text-align:end user-select:none text-color:neutral-900">
                  {index + 1}
                </span>
                <span>
                  {tokenize(line).map((token, position) => (
                    <span key={position} className={TOKEN_CLASS[token.kind]}>
                      {token.text}
                    </span>
                  ))}
                  {"\n"}
                </span>
              </span>
            ))}
          </pre>
        </section>

        {!fits && !learning && (
          <>
            <span aria-hidden="true" className={`pos:absolute i:0 pointer-events:none transition-property:[opacity] transition-duration:200 transition-timing:ease-in-out ${VEIL} ${open ? "opacity:0" : "opacity:100"}`} data-code-veil={!open} />

            <div className="pos:absolute i-b:0 i-x:0 d:flex align-items:end justify-content:center p-y:3 pointer-events:none">
              <button aria-controls={listing} aria-expanded={open} className={`pointer-events:auto ${CONTROL}`} onClick={() => setOpen(!open)} type="button">
                {open ? "Hide code" : "View code"}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
