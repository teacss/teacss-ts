import { specimenRow, VariantGrid } from "@teacss/storybooks";
import { StarIcon } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";

const STAR = "clip-path:[polygon(50%_0%,61%_35%,98%_35%,68%_57%,79%_91%,50%_70%,21%_91%,32%_57%,2%_35%,39%_35%)] bg-color:$color-warning-foreground";
const GLYPH = "d:block w:100% h:100%";
const RESET = "p:0 border-width:0 bg-color:transparent cursor:pointer";
const SCORES = [1, 2, 3, 4, 5] as const;
type Score = (typeof SCORES)[number];

function AriaRating() {
  const [score, setScore] = useState<Score>(3);
  const group = useRef<HTMLDivElement>(null);

  const select = (value: Score) => {
    setScore(value);
    group.current?.querySelectorAll<HTMLButtonElement>("[role=radio]")[SCORES.indexOf(value)]?.focus();
  };

  const move = (delta: number) => {
    const next = SCORES[(SCORES.indexOf(score) + delta + SCORES.length) % SCORES.length];
    if (next === undefined) return;
    select(next);
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    if (event.key === (rtl ? "ArrowLeft" : "ArrowRight") || event.key === "ArrowDown") move(1);
    else if (event.key === (rtl ? "ArrowRight" : "ArrowLeft") || event.key === "ArrowUp") move(-1);
    else if (event.key === "Home") select(SCORES[0]);
    else if (event.key === "End") select(SCORES[SCORES.length - 1]);
    else return;
    event.preventDefault();
  };

  return (
    <div aria-label="Rate this release" className="rating text-color:$color-warning-foreground" onKeyDown={onKeyDown} ref={group} role="radiogroup">
      {SCORES.map((value) => (
        // biome-ignore lint/a11y/useSemanticElements: this specimen exists to show the wrapper+svg variant, and an <input type="radio"> cannot carry an svg child; the native-radio form is the specimen above.
        <button aria-checked={score === value} aria-label={`${value} of 5`} className={RESET} key={value} onClick={() => select(value)} role="radio" tabIndex={score === value ? 0 : -1} type="button">
          <StarIcon className={GLYPH} fill="currentColor" stroke="none" />
        </button>
      ))}
    </div>
  );
}

const rows = [
  specimenRow("rating", [
    {
      caption: "rating — Five 24px targets reveal the selected score and preceding values.",
      node: (
        <>
          <div aria-label="Rate this article" className="rating" role="radiogroup">
            {SCORES.map((value) => (
              <input aria-label={`${value} of 5`} className={STAR} defaultChecked={value === 3} key={value} name="rating-stars" type="radio" />
            ))}
          </div>
          <div aria-label="Rate this build" className="rating" role="radiogroup">
            {SCORES.map((value) => (
              <input aria-label={`${value} of 5`} className={STAR} key={value} name="rating-unset" type="radio" />
            ))}
          </div>
        </>
      ),
    },
    {
      caption: "appearance:none — Native radios accept a consumer-owned shape and colour.",
      node: (
        <div aria-label="Rate this release" className="rating" role="radiogroup">
          {SCORES.map((value) => (
            <input aria-label={`${value} of 5`} className={`${STAR} bg-color:$color-success`} defaultChecked={value === 4} key={value} name="rating-success" type="radio" />
          ))}
        </div>
      ),
    },
  ]),
  specimenRow("the child combinator", [
    {
      caption: "ARIA radio group — Custom buttons use roving focus and boundary keys.",
      node: <AriaRating />,
    },
    {
      caption: "read-only — One image description conveys the complete score.",
      node: (
        <span aria-label="Rated 4 out of 5" className="rating text-color:$color-warning-foreground" role="img">
          {SCORES.map((value) => (
            <span aria-current={value === 4 ? "true" : undefined} key={value}>
              <StarIcon className={GLYPH} fill="currentColor" stroke="none" />
            </span>
          ))}
        </span>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      caption: "w:8 h:8 — Consumer utilities can enlarge every rating item.",
      node: (
        <span aria-label="Rated 3 out of 5, larger" className="rating text-color:$color-warning-foreground" role="img">
          {SCORES.map((value) => (
            <span aria-current={value === 3 ? "true" : undefined} className="w:8 h:8" key={value}>
              <StarIcon className={GLYPH} fill="currentColor" stroke="none" />
            </span>
          ))}
        </span>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Rating = meta.story({ name: "rating" });
