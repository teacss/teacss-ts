import { specimenRow, tone } from "@teacss/storybooks";
import { Fragment } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-otp.json";

const DIGITS = ["4", "2", "0", "7", "1", "3"] as const;
const GROUP = "m:0 p:0 border-width:0 min-w:0 max-w:100%";
const CELL = "otp-slot min-w:[24px] flex-shrink:1";

const rows = [
  specimenRow("otp", [
    {
      caption: "A named verification-code group with width-adaptive cells and a separator.",
      node: (
        <fieldset className={GROUP}>
          <legend className="sr-only">Verification code</legend>
          <div className="otp gap:1px gap:2@sm">
            {DIGITS.map((digit, index) => (
              <Fragment key={digit}>
                {index === 3 ? (
                  <span aria-hidden="true" className="otp-separator w:[0.5rem] font-size:[0.5rem]">
                    —
                  </span>
                ) : null}
                <input aria-label={`Digit ${index + 1}`} autoComplete={index === 0 ? "one-time-code" : "off"} className={`${CELL} w:7 h:7 w:8@sm h:8@sm ${tone.input} z-index:1@data-active`} data-active={index === 3 ? "" : undefined} defaultValue={digit} inputMode="numeric" maxLength={1} />
              </Fragment>
            ))}
          </div>
        </fieldset>
      ),
    },
    {
      caption: "Native input values remain centred and selectable.",
      node: (
        <fieldset className={GROUP}>
          <legend className="sr-only">Centred code cells</legend>
          <div className="otp">
            <input aria-label="Digit 1, centred" className={`${CELL} ${tone.input}`} defaultValue="4" inputMode="numeric" maxLength={1} />
            <input aria-label="Digit 2, centred" className={`${CELL} ${tone.input}`} defaultValue="2" inputMode="numeric" maxLength={1} />
          </div>
        </fieldset>
      ),
    },
  ]),
  specimenRow("joined", [
    {
      caption: "Joined cells use consumer-owned corners and border overlap.",
      node: (
        <div className="otp gap:0">
          <span className={`${CELL} ${tone.input} rd-e:0`}>4</span>
          <span className={`${CELL} ${tone.input} rd:0 m-s:[-1px]`}>2</span>
          <span className={`${CELL} ${tone.input} rd:0 m-s:[-1px]`}>0</span>
          <span className={`${CELL} ${tone.input} rd-s:0 m-s:[-1px]`}>7</span>
        </div>
      ),
    },
  ]),
  specimenRow("direction:ltr", [
    {
      caption: "One-time codes stay left to right inside a right-to-left context.",
      node: (
        <div className="stack-column max-w:100% gap:2" dir="rtl">
          <div className="otp">
            <span className={`${CELL} ${tone.input}`}>4</span>
            <span className={`${CELL} ${tone.input}`}>2</span>
            <span className={`${CELL} ${tone.input}`}>0</span>
            <span className={`${CELL} ${tone.input}`}>7</span>
          </div>
          <div className="stack-row gap:2">
            <span className={`${CELL} ${tone.input}`}>4</span>
            <span className={`${CELL} ${tone.input}`}>2</span>
            <span className={`${CELL} ${tone.input}`}>0</span>
            <span className={`${CELL} ${tone.input}`}>7</span>
          </div>
          <p className={`m:0 text-caption ${tone.muted}`}>otp above, an ordinary row below</p>
        </div>
      ),
    },
  ]),
  specimenRow("tabular figures", [
    {
      caption: "Tabular figures keep changing digits on a stable width.",
      node: (
        <div className="stack-column max-w:100% gap:2">
          <div className="otp">
            <span className={`${CELL} ${tone.input}`}>1</span>
            <span className={`${CELL} ${tone.input}`}>1</span>
            <span className={`${CELL} ${tone.input}`}>1</span>
            <span className={`${CELL} ${tone.input}`}>1</span>
          </div>
          <div className="otp">
            <span className={`${CELL} ${tone.input}`}>8</span>
            <span className={`${CELL} ${tone.input}`}>8</span>
            <span className={`${CELL} ${tone.input}`}>8</span>
            <span className={`${CELL} ${tone.input}`}>8</span>
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory(
    "official-components--otp",
    rows,
    [
      "a-named-verification-code-group-with-width-adaptive-cells-and-a-separator",
      "native-input-values-remain-centred-and-selectable",
      "joined-cells-use-consumer-owned-corners-and-border-overlap",
      "one-time-codes-stay-left-to-right-inside-a-right-to-left-context",
      "tabular-figures-keep-changing-digits-on-a-stable-width",
    ],
    learningRules,
    "otp",
  ),
});

export const Otp = meta.story({ name: "otp" });
