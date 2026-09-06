import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { CircleCheckIcon } from "lucide-react";
import preview from "#.storybook/preview";

const RULE = "bg-color:$color-border";
const MUTED = "text-caption text-color:$color-muted-foreground";
const rows = [
  specimenRow("composition", [
    {
      caption: "timeline · timeline-item · timeline-start · timeline-middle · timeline-end — A horizontal ordered timeline; focus it and use the arrow keys to scroll on narrow screens",
      node: (
        // biome-ignore lint/a11y/noNoninteractiveTabindex: the labelled scroll region needs keyboard access to off-screen events.
        <section aria-label="Release milestones" className="scroll-x max-w:100% p:1" tabIndex={0}>
          <ol className="timeline">
            <li className="timeline-item">
              <div className={`timeline-start ${MUTED}`}>2021</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>First commit</div>
              <hr className={RULE} role="presentation" />
            </li>
            <li className="timeline-item">
              <hr className={RULE} role="presentation" />
              <div className={`timeline-start ${MUTED}`}>2023</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>Public beta</div>
              <hr className={RULE} role="presentation" />
            </li>
            <li className="timeline-item">
              <hr className={RULE} role="presentation" />
              <div className={`timeline-start ${MUTED}`}>2025</div>
              <div className={`timeline-middle ${tone.accent}`}>
                <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
              </div>
              <div className={`timeline-end timeline-box ${tone.card}`}>1.0</div>
            </li>
          </ol>
        </section>
      ),
    },
  ]),
  specimenRow("timeline--vertical", [
    {
      caption: "timeline--vertical — The same ordered events in a vertical flow",
      node: (
        <ol className="timeline timeline--vertical max-w:100%">
          <li className="timeline-item">
            <div className={`timeline-start ${MUTED}`}>2021</div>
            <div className={`timeline-middle ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
            </div>
            <div className={`timeline-end timeline-box ${tone.card}`}>First commit</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className="timeline-item">
            <hr className={RULE} role="presentation" />
            <div className={`timeline-start ${MUTED}`}>2023</div>
            <div className={`timeline-middle ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
            </div>
            <div className={`timeline-end timeline-box ${tone.card}`}>Public beta</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className="timeline-item">
            <hr className={RULE} role="presentation" />
            <div className={`timeline-start ${MUTED}`}>2025</div>
            <div className={`timeline-middle ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
            </div>
            <div className={`timeline-end timeline-box ${tone.card}`}>1.0</div>
          </li>
        </ol>
      ),
    },
  ]),
  specimenRow("timeline-box", [
    {
      caption: "timeline-box — A bordered event can appear on either side of the marker",
      node: (
        <ol className="timeline timeline--vertical max-w:100%">
          <li className="timeline-item">
            <div className={`timeline-start timeline-box ${tone.card}`}>Ticket opened</div>
            <div className={`timeline-middle ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
            </div>
            <div className={`timeline-end ${MUTED}`}>09:04</div>
            <hr className={RULE} role="presentation" />
          </li>
          <li className="timeline-item">
            <hr className={RULE} role="presentation" />
            <div className={`timeline-start ${MUTED}`}>11:20</div>
            <div className={`timeline-middle ${tone.accent}`}>
              <CircleCheckIcon aria-hidden="true" className="w:5 h:5" />
            </div>
            <div className={`timeline-end timeline-box ${tone.card}`}>Assigned to on-call</div>
          </li>
        </ol>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Timeline = meta.story({ name: "timeline" });
