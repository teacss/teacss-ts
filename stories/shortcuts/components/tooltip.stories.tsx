import { Canvas, specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { useEffect, useId, useState } from "react";
import preview from "#.storybook/preview";

const BUBBLE = "bg-color:$color-popover text-color:$color-popover-foreground border-color:$color-border";
const SLOT = "align-items:center justify-content:center w:[11rem] h:[8rem]";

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
      className="tooltip p-t:2 m-t:-2"
      onBlur={(event) => {
        if (!event.currentTarget.matches(":hover") && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onFocus={() => setOpen(true)}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={(event) => {
        if (!event.currentTarget.matches(":focus-within")) setOpen(false);
      }}
    >
      <button aria-describedby={open ? id : undefined} className={`btn ${tone.outline}`} type="button">
        Hover or focus me
      </button>
      <span className={`tooltip-content tooltip-content--top tooltip-content--motion i-b:100% ${BUBBLE}`} data-open={open ? "" : undefined} id={id} role="tooltip">
        Visible on hover and keyboard focus
      </span>
    </span>
  );
}

function renderStaticTooltip({ hidden = false, id, label, message, placement }: { hidden?: boolean; id: string; label: string; message: string; placement: string }) {
  return (
    <span className="tooltip">
      <span aria-describedby={hidden ? undefined : id} className={`text-label ${tone.text}`}>
        {label}
      </span>
      <span className={`tooltip-content ${placement} ${BUBBLE}`} hidden={hidden || undefined} id={id} role="tooltip">
        {message}
      </span>
    </span>
  );
}

const rows = [
  specimenRow("live", [
    {
      caption: "tooltip · tooltip-content · tooltip-content--top · tooltip-content--motion — One state for hover, focus and Escape",
      node: <HoverTooltip />,
    },
  ]),
  specimenRow("placement", [
    {
      caption: "tooltip-content--top · tooltip-content--bottom · tooltip-content--inline-start · tooltip-content--inline-end — Logical placement around an anchor",
      node: (
        <>
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-top", label: "top anchor", message: "above", placement: "tooltip-content--top" })}</Canvas>
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-bottom", label: "bottom anchor", message: "below", placement: "tooltip-content--bottom" })}</Canvas>
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-start", label: "start anchor", message: "before", placement: "tooltip-content--inline-start" })}</Canvas>
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-end", label: "end anchor", message: "after", placement: "tooltip-content--inline-end" })}</Canvas>
        </>
      ),
    },
  ]),
  specimenRow("placement-free surface", [
    {
      caption: "tooltip-content — Placement can remain runtime- or utility-owned",
      node: (
        <>
          <Canvas className="pos:relative w:[16rem] h:[7rem]">{renderStaticTooltip({ id: "tip-runtime", label: "runtime anchor", message: "Placed by ordinary utilities", placement: "i-t:2 i-s:2" })}</Canvas>
          <Canvas className={SLOT}>{renderStaticTooltip({ hidden: true, id: "tip-hidden", label: "hidden contract", message: "hidden tooltip", placement: "tooltip-content--top" })}</Canvas>
        </>
      ),
    },
  ]),
  specimenRow("rtl", [
    {
      caption: 'dir="rtl" — Logical placement mirrors with document direction',
      node: (
        <div dir="rtl">
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-rtl-top", label: "فوق", message: "still centred", placement: "tooltip-content--top" })}</Canvas>
          <Canvas className={SLOT}>{renderStaticTooltip({ id: "tip-rtl-start", label: "قبل", message: "now on the right", placement: "tooltip-content--inline-start" })}</Canvas>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Tooltip = meta.story({ name: "tooltip" });
