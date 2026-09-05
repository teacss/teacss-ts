import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { TrendingUpIcon } from "lucide-react";
import preview from "#.storybook/preview";

const BAR = "d:block h:1 rd:$radius-sm bg-color:$color-border";
const rows = [
  specimenRow("composition", [
    {
      caption: "stats · stat · stat-title · stat-value · stat-desc — A description list of labelled metrics",
      node: (
        <dl className={`stats ${tone.card} m:0 max-w:100%`}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Total page views</dt>
            <dd className="stat-value m:0">89,400</dd>
            <dd className={`stat-desc m:0 ${tone.muted}`}>21% more than last month</dd>
          </div>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>New users</dt>
            <dd className="stat-value m:0">4,200</dd>
            <dd className={`stat-desc m:0 ${tone.muted}`}>Since 1 January</dd>
          </div>
        </dl>
      ),
    },
    {
      caption: "stat-desc — Supporting context for a metric",
      node: (
        <dl className={`stats ${tone.card} m:0 max-w:100%`}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Uptime</dt>
            <dd className="stat-value m:0">99.9%</dd>
            <dd className={`stat-desc m:0 ${tone.muted}`}>Over the past 30 days</dd>
          </div>
        </dl>
      ),
    },
  ]),
  specimenRow("parts", [
    {
      caption: "stat-figure — A decorative figure beside the metric",
      node: (
        <dl className={`stats ${tone.card} m:0 max-w:100%`}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Total likes</dt>
            <dd className="stat-value m:0">25.6K</dd>
            <dd className={`stat-desc m:0 ${tone.muted}`}>21% more than last month</dd>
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
        <dl className={`stats ${tone.card} m:0 max-w:100%`}>
          <div className="stat">
            <dt className={`stat-title m:0 ${tone.muted}`}>Account balance</dt>
            <dd className="stat-value m:0">$89,400</dd>
            <dd className="stat-actions m:0">
              <button className="btn bg-color:$color-primary text-color:$color-primary-foreground border-color:transparent" type="button">
                Add funds
              </button>
              <button className="btn border-color:$color-border" type="button">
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
      caption: "stats · stats--vertical — Horizontal and vertical metric groups",
      node: (
        <>
          <dl className={`stats ${tone.card} m:0 max-w:100%`}>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Sent</dt>
              <dd className="stat-value m:0">31K</dd>
            </div>
            <div className="stat">
              <dt className={`stat-title m:0 ${tone.muted}`}>Opened</dt>
              <dd className="stat-value m:0">21K</dd>
            </div>
          </dl>
          <dl className={`stats stats--vertical ${tone.card} m:0 max-w:100%`}>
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
      caption: "stats--horizontal — Explicit horizontal direction for responsive composition",
      node: (
        <dl className={`stats stats--horizontal ${tone.card} m:0 max-w:100%`}>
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
        <dl className={`stats stats--vertical ${tone.card} m:0 w:[19rem] max-w:100%`}>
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
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Stat = meta.story({ name: "stat" });
