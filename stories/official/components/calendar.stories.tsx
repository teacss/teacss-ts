import { specimenRow, tone } from "@teacss/storybooks";
import { type KeyboardEvent, useId, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./calendar.usage.json";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY = "calendar-day scroll-m:1 text-color:neutral-950";
const STEPS: Record<string, number> = { ArrowUp: -7, ArrowDown: 7, ArrowLeft: -1, ArrowRight: 1 };

/** Arrow keys move focus between days; only one day stays in the tab order. */
function moveDayFocus(event: KeyboardEvent<HTMLTableElement>, rtl: boolean) {
  const step = STEPS[event.key];
  if (!step) return;
  const days = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button.calendar-day")];
  const target = days[days.indexOf(event.target as HTMLButtonElement) + (rtl && Math.abs(step) === 1 ? -step : step)];
  if (!target || target.disabled) return;
  event.preventDefault();
  target.focus();
}

function CalendarDemo({ rtl = false }: { rtl?: boolean }) {
  const [month, setMonth] = useState(8);
  const [selected, setSelected] = useState("2026-09-07");
  const id = useId();
  const first = new Date(Date.UTC(2026, month, 1));
  const heading = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const count = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
  const offset = first.getUTCDay();
  const weeks = Array.from({ length: Math.ceil((offset + count) / 7) }, (_, week) => week);
  const isoOf = (day: number) => new Date(Date.UTC(2026, month, day)).toISOString().slice(0, 10);
  const tabStop = Array.from({ length: count }, (_, index) => isoOf(index + 1)).includes(selected) ? selected : isoOf(2);
  return (
    <div className="stack-column gap:2 min-w:0 max-w:100%" dir={rtl ? "rtl" : undefined}>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the two-dimensional date grid must remain keyboard-scrollable at large text sizes. */}
      <section aria-label="Scrollable calendar" className="scroll-x max-w:100%" tabIndex={0}>
        <div className={`calendar ${tone.text}`}>
          <div className="calendar-header">
            <button aria-label="Previous month" className={`btn btn--outline`} onClick={() => setMonth(month - 1)} type="button">
              <span aria-hidden="true" className="rotate:180@rtl">
                ‹
              </span>
            </button>
            <span aria-live="polite" className="label-2x font-weight:5x" id={id}>
              {heading}
            </span>
            <button aria-label="Next month" className={`btn btn--outline`} onClick={() => setMonth(month + 1)} type="button">
              <span aria-hidden="true" className="rotate:180@rtl">
                ›
              </span>
            </button>
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: the arrow keys move focus between days, the case the calendar-day usage pairs with role="grid". */}
          <table aria-labelledby={id} className="calendar-grid" onKeyDown={(event) => moveDayFocus(event, rtl)} role="grid">
            <thead>
              <tr>
                {WEEKDAYS.map((name) => (
                  <th abbr={name} className="calendar-weekday" key={name} scope="col">
                    {name.slice(0, 2)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {weeks.map((week) => (
                <tr key={week}>
                  {WEEKDAYS.map((name, weekday) => {
                    const day = week * 7 + weekday - offset + 1;
                    if (day < 1 || day > count) return <td className="calendar-cell" key={name} />;
                    const date = new Date(Date.UTC(2026, month, day));
                    const iso = date.toISOString().slice(0, 10);
                    return (
                      <td className="calendar-cell" key={name}>
                        <button
                          aria-label={date.toLocaleDateString("en-US", { dateStyle: "full", timeZone: "UTC" })}
                          aria-pressed={selected === iso}
                          className={DAY}
                          disabled={day === 1}
                          onClick={() => setSelected(iso)}
                          onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                          tabIndex={iso === tabStop ? undefined : -1}
                          type="button"
                        >
                          {day}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <output className="label-1x">Selected: {selected}</output>
      <p className="label-1x m:0">The first day is unavailable. Tab to the selected date, move with the arrow keys, and press Enter or Space to select.</p>
    </div>
  );
}

const rows = [
  specimenRow("calendar", [{ caption: 'calendar · calendar-header · calendar-grid · calendar-weekday · calendar-cell · calendar-day — Month geometry, not a date-picker runtime. One day stays in the tab order and the arrow keys move focus, so this table takes role="grid".', node: <CalendarDemo /> }]),
  specimenRow("RTL", [{ caption: "The table follows document direction; date state and theme remain consumer-owned.", node: <CalendarDemo rtl /> }]),
];
const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--calendar", rows, [null, null], usage, "calendar"),
});
export const Calendar = meta.story({ name: "calendar" });
