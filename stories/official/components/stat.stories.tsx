import { specimenHandler, specimenRow, tone } from "@teacss/storybooks";
import { TrendingUpIcon } from "lucide-react";
import type { FocusEvent } from "react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-stat.json";

const BAR = "d:block h:1 rd:$radius-2x bg-color:neutral-500";
const rows = [
  specimenRow("composition", [
    {
      caption: "stat-group · stat · stat-title · stat-value · stat-description — Labelled metrics; focus each group and use arrow keys to scroll when needed",
      node: (
        <dl aria-label="Page views and new users" className={`stat-group look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Total page views</dt>
            <dd className="stat-value m:0">89,400</dd>
            <dd className={`stat-description m:0 ${tone.muted}`}>21% more than last month</dd>
          </div>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>New users</dt>
            <dd className="stat-value m:0">4,200</dd>
            <dd className={`stat-description m:0 ${tone.muted}`}>Since 1 January</dd>
          </div>
        </dl>
      ),
    },
    {
      caption: "stat-description — Supporting context for a metric",
      node: (
        <dl aria-label="Uptime" className={`stat-group look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Uptime</dt>
            <dd className="stat-value m:0">99.9%</dd>
            <dd className={`stat-description m:0 ${tone.muted}`}>Over the past 30 days</dd>
          </div>
        </dl>
      ),
    },
  ]),
  specimenRow("parts", [
    {
      caption: "stat-figure — A decorative figure beside the metric",
      node: (
        <dl aria-label="Total likes" className={`stat-group look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Total likes</dt>
            <dd className="stat-value m:0">25.6K</dd>
            <dd className={`stat-description m:0 ${tone.muted}`}>21% more than last month</dd>
            <dd aria-hidden="true" className={`stat-figure m:0 ${tone.accent}`}>
              <TrendingUpIcon className="w:8 h:8" />
            </dd>
          </div>
        </dl>
      ),
    },
    {
      caption: "stat-actions — Actions associated with one metric",
      node: (
        <dl aria-label="Account balance" className={`stat-group look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Account balance</dt>
            <dd className="stat-value m:0">$89,400</dd>
            <dd className="stat-actions m:0">
              <button
                className="btn p-x:2@!sm bg-color:primary-800 text-color:primary-000 border-color:transparent"
                onFocus={specimenHandler((event: FocusEvent<HTMLButtonElement>) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }), '(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })')}
                type="button"
              >
                Add funds
              </button>
              <button
                className="btn p-x:2@!sm border-color:neutral-500"
                onFocus={specimenHandler((event: FocusEvent<HTMLButtonElement>) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }), '(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })')}
                type="button"
              >
                Withdraw
              </button>
            </dd>
          </div>
        </dl>
      ),
    },
  ]),
  specimenRow("direction", [
    {
      caption: "stat-group · stat-group--vertical — Horizontal and vertical metric groups",
      node: (
        <>
          <dl aria-label="Horizontal delivery metrics" className={`stat-group look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Sent</dt>
              <dd className="stat-value m:0">31K</dd>
            </div>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Opened</dt>
              <dd className="stat-value m:0">21K</dd>
            </div>
          </dl>
          <dl aria-label="Vertical delivery metrics" className={`stat-group stat-group--vertical look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Sent</dt>
              <dd className="stat-value m:0">31K</dd>
            </div>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Opened</dt>
              <dd className="stat-value m:0">21K</dd>
            </div>
          </dl>
        </>
      ),
    },
    {
      caption: "stat-group--horizontal — Explicit horizontal direction for responsive composition",
      node: (
        <dl aria-label="Downloads and stars" className={`stat-group stat-group--horizontal look-ring@focus-visible ${tone.card} m:0 max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Downloads</dt>
            <dd className="stat-value m:0">31K</dd>
          </div>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Stars</dt>
            <dd className="stat-value m:0">4.2K</dd>
          </div>
        </dl>
      ),
    },
  ]),
  specimenRow("figure column", [
    {
      caption: "stat-figure — The optional figure column does not reserve empty space",
      node: (
        <dl aria-label="Metrics with and without figures" className={`stat-group stat-group--vertical look-ring@focus-visible ${tone.card} m:0 w:[19rem] max-w:100%`} tabIndex={0}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>No figure</dt>
            <dd className="stat-value m:0">1,204</dd>
            <dd className="stat-actions m:0">
              <span className={BAR} />
            </dd>
          </div>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>With figure</dt>
            <dd className="stat-value m:0">3,410</dd>
            <dd className="stat-actions m:0">
              <span className={BAR} />
            </dd>
            <dd aria-hidden="true" className={`stat-figure m:0 ${tone.accent}`}>
              <TrendingUpIcon className="w:8 h:8" />
            </dd>
          </div>
        </dl>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--stat", rows, ["stat-group-stat-stat-title-stat-value-stat-description", "stat-description", "stat-figure", "stat-actions", "stat-group-stat-group-vertical", "stat-group-horizontal", "stat-figure-2"], learningRules, "stat"),
});

export const Stat = meta.story({ name: "stat" });
