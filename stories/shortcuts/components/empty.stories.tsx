import { specimenRow, tone, VariantGrid } from "@teacss/storybooks";
import { InboxIcon } from "lucide-react";
import preview from "#.storybook/preview";

const rows = [
  specimenRow("empty", [
    {
      caption: "empty · empty-header · empty-media · empty-title · empty-description · empty-content — a complete empty state with one next action",
      node: (
        <section className="empty">
          <div className="empty-header">
            <span className={`empty-media ${tone.input} w:10 h:10 rd:$radius-lg border-width:1`}>
              <InboxIcon aria-hidden="true" className="w:5 h:5" />
            </span>
            <h2 className="empty-title">No messages yet</h2>
            <p className={`empty-description ${tone.muted}`}>Conversations you start will appear here.</p>
          </div>
          <div className="empty-content">
            <button className={`btn ${tone.outline}`} type="button">
              Start a conversation
            </button>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "shortcuts/components",
  component: VariantGrid,
  args: { rows },
});

export const Empty = meta.story({ name: "empty" });
