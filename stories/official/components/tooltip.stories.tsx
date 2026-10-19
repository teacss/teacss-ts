import { Canvas, specimenRow, tone } from "@teacss/storybooks";
import { useEffect, useId, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-tooltip.json";

const BUBBLE = "bg-color:neutral-100 text-color:neutral-950 border-color:neutral-500";
const SLOT = "ali:center juc:center w:[24rem] min-w:[24rem] h:[14rem]";

function HoverTooltip() {
  const id = useId();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const dismiss = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, []);

  return (
    // The wrapper's padding bridges the visual gap, so slow pointer movement
    // between trigger and bubble never leaves the hover target.
    // biome-ignore lint/a11y/noStaticElementInteractions: this wrapper delegates native-button focus and includes the hoverable tooltip; it is not an additional control.
    <span
      className="tooltip p-t:2 m-t:-2 max-w:100%"
      onBlur={(event) => {
        if (!event.currentTarget.matches(":hover") && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onFocus={() => setOpen(true)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.matches(":focus-within")) setOpen(false);
      }}
    >
      <button aria-describedby={open ? id : undefined} className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm btn--outline`} type="button">
        Hover or focus me
      </button>
      <span className={`tooltip-content tooltip-content--top tooltip-content--motion look-shown@data-open i-b:100% ${BUBBLE}`} data-open={open ? "" : undefined} id={id} role="tooltip">
        Visible on hover and keyboard focus
      </span>
    </span>
  );
}

function renderStaticTooltip({ hidden = false, id, label, labelLang, message, placement }: { hidden?: boolean; id: string; label: string; labelLang?: string; message: string; placement: string }) {
  return <StaticTooltip hidden={hidden} id={id} label={label} labelLang={labelLang} message={message} placement={placement} />;
}

function StaticTooltip({ hidden, id, label, labelLang, message, placement }: { hidden: boolean; id: string; label: string; labelLang?: string; message: string; placement: string }) {
  return (
    <section
      aria-label={`Tooltip placement: ${placement}`}
      className="scroll-x w:100% max-w:100% container-type:inline-size"
      ref={(region) => {
        // Initially show the anchor; subsequent scrolling stays user-controlled.
        if (region) region.scrollLeft = ((region.scrollWidth - region.clientWidth) / 2) * (getComputedStyle(region).direction === "rtl" ? -1 : 1);
      }}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: this named two-dimensional placement diagram must remain keyboard-scrollable.
      tabIndex={0}
    >
      <Canvas className={SLOT}>
        <span className="tooltip">
          <span aria-describedby={hidden ? undefined : id} className={`label-2x font-weight:5x ${tone.text}`} lang={labelLang}>
            {label}
          </span>
          <span className={`tooltip-content max-w:[min(16rem,calc(100cqi_-_2rem))] ${placement} ${BUBBLE}`} hidden={hidden || undefined} id={id} role="tooltip">
            {message}
          </span>
        </span>
      </Canvas>
    </section>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "tooltip · tooltip-content · tooltip-content--top · tooltip-content--motion — One state for hover, focus and Escape; look-shown@data-open reveals it (native [open] is composed)",
      node: <HoverTooltip />,
    },
  ]),
  specimenRow("placement", [
    {
      caption: "tooltip-content--top · tooltip-content--bottom · tooltip-content--inline-start · tooltip-content--inline-end — Scroll these diagrams to inspect logical placement around an anchor",
      node: (
        <>
          {renderStaticTooltip({ id: "tip-top", label: "top anchor", message: "above", placement: "tooltip-content--top" })}
          {renderStaticTooltip({ id: "tip-bottom", label: "bottom anchor", message: "below", placement: "tooltip-content--bottom" })}
          {renderStaticTooltip({ id: "tip-start", label: "start anchor", message: "before", placement: "tooltip-content--inline-start" })}
          {renderStaticTooltip({ id: "tip-end", label: "end anchor", message: "after", placement: "tooltip-content--inline-end" })}
        </>
      ),
    },
  ]),
  specimenRow("placement-free surface", [
    {
      caption: "tooltip-content — Placement can remain runtime- or utility-owned",
      node: (
        <>
          {renderStaticTooltip({ id: "tip-runtime", label: "runtime anchor", message: "Placed by ordinary utilities", placement: "i-t:2 i-s:2" })}
          {renderStaticTooltip({ hidden: true, id: "tip-hidden", label: "hidden contract", message: "hidden tooltip", placement: "tooltip-content--top" })}
        </>
      ),
    },
  ]),
  specimenRow("rtl", [
    {
      caption: 'dir="rtl" — Logical placement mirrors with document direction',
      node: (
        <div className="w:100% max-w:100%" dir="rtl">
          {renderStaticTooltip({ id: "tip-rtl-top", label: "فوق", labelLang: "ar", message: "still centred", placement: "tooltip-content--top" })}
          {renderStaticTooltip({ id: "tip-rtl-start", label: "قبل", labelLang: "ar", message: "now on the right", placement: "tooltip-content--inline-start" })}
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--tooltip", rows, [null, null, null, null], learningRules, "tooltip"),
});

export const Tooltip = meta.story({ name: "tooltip" });
