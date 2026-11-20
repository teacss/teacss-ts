import { specimenRow, tone } from "@teacss/storybooks";
import { Fragment } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./otp.usage.json";

const DIGITS = ["4", "2", "0", "7", "1", "3"] as const;
const CELL = "otp-slot min-w:[24px] flex-shrink:1";

const rows = [
  specimenRow("otp", [
    {
      caption: "One labelled input holds the code; with data-ready the slots show the digits and the active slot.",
      node: (
        <div className="stack-column gap:2 max-w:100%">
          <label className="label-2x font-weight:5x" htmlFor="otp-code">
            Verification code
          </label>
          <div className="otp" data-ready="">
            <input aria-describedby="otp-code-hint" autoComplete="one-time-code" className="otp-input" defaultValue="420713" id="otp-code" inputMode="numeric" maxLength={6} name="otp-code" pattern="[0-9]*" />
            <div aria-hidden="true" className="otp-slots gap:1px gap:2@sm">
              {DIGITS.map((digit, index) => (
                <Fragment key={digit}>
                  {index === 3 ? <span className="otp-separator w:[0.5rem] font-size:[0.5rem]">—</span> : null}
                  <span className={`${CELL} w:7 h:7 w:8@sm h:8@sm ${tone.input} z-index:1@data-active`} data-active={index === 3 ? "" : undefined}>
                    {digit}
                  </span>
                </Fragment>
              ))}
            </div>
          </div>
          <p className={`label-1x m:0 ${tone.muted}`} id="otp-code-hint">
            Six digits from the message we sent
          </p>
        </div>
      ),
    },
  ]),
  specimenRow("otp-input · otp-slots", [
    {
      caption: "Without a script the input is a spaced text field and the slots stay hidden.",
      node: (
        <div className="otp">
          <input aria-label="Code" autoComplete="one-time-code" className={`otp-input ${tone.input}`} defaultValue="4207" id="otp-plain" inputMode="numeric" maxLength={4} name="otp-plain" pattern="[0-9]*" />
          <div aria-hidden="true" className="otp-slots">
            <span className={`${CELL} ${tone.input}`} />
            <span className={`${CELL} ${tone.input}`} />
            <span className={`${CELL} ${tone.input}`} />
            <span className={`${CELL} ${tone.input}`} />
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("joined", [
    {
      caption: "Joined cells use consumer-owned corners and border overlap.",
      node: (
        <div className="otp" data-ready="">
          <input aria-label="Joined code" autoComplete="one-time-code" className="otp-input" defaultValue="4207" id="otp-joined" inputMode="numeric" maxLength={4} name="otp-joined" pattern="[0-9]*" />
          <div aria-hidden="true" className="otp-slots gap:0">
            <span className={`${CELL} ${tone.input} rd-e:0`}>4</span>
            <span className={`${CELL} ${tone.input} rd:0 m-s:[-1px]`}>2</span>
            <span className={`${CELL} ${tone.input} rd:0 m-s:[-1px]`}>0</span>
            <span className={`${CELL} ${tone.input} rd-s:0 m-s:[-1px]`}>7</span>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("direction:ltr", [
    {
      caption: "One-time codes stay left to right inside a right-to-left context.",
      node: (
        <div className="stack-column max-w:100% gap:2" dir="rtl">
          <div className="otp" data-ready="">
            <input aria-label="Code" autoComplete="one-time-code" className="otp-input" defaultValue="4207" id="otp-rtl" inputMode="numeric" maxLength={4} name="otp-rtl" pattern="[0-9]*" />
            <div aria-hidden="true" className="otp-slots">
              <span className={`${CELL} ${tone.input}`}>4</span>
              <span className={`${CELL} ${tone.input}`}>2</span>
              <span className={`${CELL} ${tone.input}`}>0</span>
              <span className={`${CELL} ${tone.input}`}>7</span>
            </div>
          </div>
          <div aria-hidden="true" className="stack-row gap:2">
            <span className={`${CELL} ${tone.input}`}>4</span>
            <span className={`${CELL} ${tone.input}`}>2</span>
            <span className={`${CELL} ${tone.input}`}>0</span>
            <span className={`${CELL} ${tone.input}`}>7</span>
          </div>
          <p className={`m:0 label-1x ${tone.muted}`}>otp above, an ordinary row below</p>
        </div>
      ),
    },
  ]),
  specimenRow("tabular figures", [
    {
      caption: "Tabular figures keep changing digits on a stable width.",
      node: (
        <div className="stack-column max-w:100% gap:2">
          <div className="otp" data-ready="">
            <input aria-label="Code of ones" autoComplete="one-time-code" className="otp-input" defaultValue="1111" id="otp-ones" inputMode="numeric" maxLength={4} name="otp-ones" pattern="[0-9]*" />
            <div aria-hidden="true" className="otp-slots">
              <span className={`${CELL} ${tone.input}`}>1</span>
              <span className={`${CELL} ${tone.input}`}>1</span>
              <span className={`${CELL} ${tone.input}`}>1</span>
              <span className={`${CELL} ${tone.input}`}>1</span>
            </div>
          </div>
          <div className="otp" data-ready="">
            <input aria-label="Code of eights" autoComplete="one-time-code" className="otp-input" defaultValue="8888" id="otp-eights" inputMode="numeric" maxLength={4} name="otp-eights" pattern="[0-9]*" />
            <div aria-hidden="true" className="otp-slots">
              <span className={`${CELL} ${tone.input}`}>8</span>
              <span className={`${CELL} ${tone.input}`}>8</span>
              <span className={`${CELL} ${tone.input}`}>8</span>
              <span className={`${CELL} ${tone.input}`}>8</span>
            </div>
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
      "one-labelled-input-holds-the-code-with-data-ready-the-slots-show-the-digits-and-the-active-slot",
      "without-a-script-the-input-is-a-spaced-text-field-and-the-slots-stay-hidden",
      "joined-cells-use-consumer-owned-corners-and-border-overlap",
      "one-time-codes-stay-left-to-right-inside-a-right-to-left-context",
      "tabular-figures-keep-changing-digits-on-a-stable-width",
    ],
    usage,
    "otp",
  ),
});

export const Otp = meta.story({ name: "otp" });
