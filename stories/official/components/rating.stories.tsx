import { specimenRow } from "@teacss/storybooks";
import { StarIcon } from "lucide-react";
import { type KeyboardEvent as ReactKeyboardEvent, useRef, useState } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-rating.json";

const STAR = "bg-color:transparent content:empty@::before d:block@::before w:100%@::before h:100%@::before clip-path:[polygon(50%_0%,61%_35%,98%_35%,68%_57%,79%_91%,50%_70%,21%_91%,32%_57%,2%_35%,39%_35%)]@::before bg-color:current@::before d:none@forced-colors@::before";
const GLYPH = "d:block w:100% h:100%";
const RESET = "p:0 border-width:0 bg-color:transparent cursor:pointer";
const FRAME = "w:[12rem] max-w:100% container-type:inline-size";
const SIZE = "w:[clamp(24px,calc((100cqi_-_0.5rem)/5),1.5rem)] h:auto aspect-ratio:square";
const LARGE_SIZE = "w:[clamp(32px,calc((100cqi_-_0.5rem)/5),2rem)] h:auto aspect-ratio:square";
const SCORES = [1, 2, 3, 4, 5] as const;
type Score = (typeof SCORES)[number];

function NativeRating({ label, name, initialScore, className }: { label: string; name: string; initialScore?: Score; className: string }) {
  const [score, setScore] = useState<Score | 0>(initialScore ?? 0);

  return (
    <fieldset className={`stack-column gap:2 border-width:0 p:0 m:0 ${FRAME}`}>
      <legend className="sr-only">{label}</legend>
      <div className={`rating ${className}`}>
        {SCORES.map((value) => (
          <input aria-label={`${value} of 5`} checked={score === value} className={`${STAR} ${SIZE}`} key={value} name={name} onChange={() => setScore(value)} type="radio" value={value} />
        ))}
      </div>
      <p className="label-1x m:0">{score === 0 ? "Not rated" : `${score} of 5`}</p>
    </fieldset>
  );
}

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
    <div className={FRAME}>
      <div aria-label="Rate this release" className="rating text-color:warning-900" onKeyDown={onKeyDown} ref={group} role="radiogroup">
        {SCORES.map((value) => (
          // biome-ignore lint/a11y/useSemanticElements: this specimen exists to show the wrapper+svg variant, and an <input type="radio"> cannot carry an svg child; the native-radio form is the specimen above.
          <button aria-checked={score === value} aria-label={`${value} of 5`} className={`${RESET} ${SIZE}`} key={value} onClick={() => select(value)} role="radio" tabIndex={score === value ? 0 : -1} type="button">
            <StarIcon aria-hidden="true" className={GLYPH} fill={value <= score ? "currentColor" : "none"} stroke="currentColor" />
          </button>
        ))}
      </div>
    </div>
  );
}

const rows = [
  specimenRow("rating", [
    {
      caption: "rating — Five container-bounded targets, at least 24px, reveal the selected score and preceding values.",
      node: (
        <>
          <NativeRating className="text-color:warning-900" initialScore={3} label="Rate this article" name="rating-stars" />
          <NativeRating className="text-color:warning-900" label="Rate this build" name="rating-unset" />
        </>
      ),
    },
    {
      caption: "appearance:none — Shape the decoration, not the input: keep native focus and a forced-colors radio fallback.",
      node: <NativeRating className="text-color:success-900" initialScore={4} label="Rate this build, alternate color" name="rating-success" />,
    },
  ]),
  specimenRow("the child combinator", [
    {
      captionKind: "text",
      caption: "ARIA radio group — Custom buttons use roving focus and boundary keys.",
      node: <AriaRating />,
    },
    {
      captionKind: "text",
      caption: "read-only — One image description conveys the complete score.",
      node: (
        <div className={FRAME}>
          <span aria-label="Rated 4 out of 5" className="rating text-color:warning-900" role="img">
            {SCORES.map((value) => (
              <span aria-current={value === 4 ? "true" : undefined} className={SIZE} key={value}>
                <StarIcon aria-hidden="true" className={GLYPH} fill={value <= 4 ? "currentColor" : "none"} stroke="currentColor" />
              </span>
            ))}
          </span>
        </div>
      ),
    },
  ]),
  specimenRow("overridden", [
    {
      captionKind: "text",
      caption: "Consumer sizing — Enlarge every rating item while keeping all five inside the container.",
      node: (
        <div className={FRAME}>
          <span aria-label="Rated 3 out of 5, larger" className="rating text-color:warning-900" role="img">
            {SCORES.map((value) => (
              <span aria-current={value === 3 ? "true" : undefined} className={LARGE_SIZE} key={value}>
                <StarIcon aria-hidden="true" className={GLYPH} fill={value <= 3 ? "currentColor" : "none"} stroke="currentColor" />
              </span>
            ))}
          </span>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--rating", rows, [null, null, null, "read-only", "consumer-sizing"], learningRules, "rating"),
});

export const Rating = meta.story({ name: "rating" });
