import { specimenRow, tone } from "@teacss/storybooks";
import { useId, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-calendar.json";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAY = "calendar-day scroll-m:1 border-color:transparent border-color:current@aria-pressed decoration-line:underline@aria-pressed@forced-colors bg-color:neutral-150@hover text-color:neutral-950";

function CalendarDemo({ rtl = false }: { rtl?: boolean }) {
  const [month, setMonth] = useState(8);
  const [selected, setSelected] = useState("2026-09-07");
  const id = useId();
  const first = new Date(Date.UTC(2026, month, 1));
  const heading = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const count = new Date(Date.UTC(2026, month + 1, 0)).getUTCDate();
  const offset = first.getUTCDay();
  const weeks = Array.from({ length: Math.ceil((offset + count) / 7) }, (_, week) => week);
  return (
    <div className="stack-column gap:2 min-w:0 max-w:100%" dir={rtl ? "rtl" : undefined}>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: the two-dimensional date grid must remain keyboard-scrollable at large text sizes. */}
      <section aria-label="Scrollable calendar" className="scroll-x max-w:100%" tabIndex={0}>
        <div className={`calendar ${tone.outline}`}>
          <div className="calendar-header">
            <button aria-label="Previous month" className={`btn ${tone.outline}`} onClick={() => setMonth(month - 1)} type="button">
              <span aria-hidden="true" className="rotate:180@rtl">
                ‹
              </span>
            </button>
            <span aria-live="polite" className="text-label" id={id}>
              {heading}
            </span>
            <button aria-label="Next month" className={`btn ${tone.outline}`} onClick={() => setMonth(month + 1)} type="button">
              <span aria-hidden="true" className="rotate:180@rtl">
                ›
              </span>
            </button>
          </div>
          <table aria-labelledby={id} className="calendar-grid">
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
      <output className="text-caption">Selected: {selected}</output>
      <p className="text-caption m:0">The first day is unavailable. Tab to dates; Enter or Space selects.</p>
    </div>
  );
}

const rows = [
  specimenRow("calendar", [{ caption: "calendar · calendar-header · calendar-grid · calendar-weekday · calendar-cell · calendar-day — Month geometry, not a date-picker runtime. This native table uses ordinary buttons, not an ARIA grid.", node: <CalendarDemo /> }]),
  specimenRow("RTL", [{ caption: "The table follows document direction; date state and theme remain consumer-owned.", node: <CalendarDemo rtl /> }]),
];
const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--calendar", rows, [null, null], learningRules, "calendar"),
});
export const Calendar = meta.story({ name: "calendar" });
