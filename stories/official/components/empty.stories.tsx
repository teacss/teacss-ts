import { specimenRow, tone } from "@teacss/storybooks";
import { InboxIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-empty.json";

const rows = [
  specimenRow("empty", [
    {
      caption: "empty · empty-header · empty-media · empty-title · empty-description · empty-content — a complete empty state with one next action",
      node: (
        <section className="empty p-x:2@!sm">
          <div className="empty-header">
            <span className={`empty-media ${tone.input} w:10 h:10 rd:$radius-5x border-width:1`}>
              <InboxIcon aria-hidden="true" className="w:5 h:5" />
            </span>
            <h2 className="empty-title">No messages yet</h2>
            <p className={`empty-description ${tone.muted}`}>Conversations you start will appear here.</p>
          </div>
          <div className="empty-content">
            <button className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm ${tone.outline}`} type="button">
              Start a conversation
            </button>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--empty", rows, ["empty-empty-header-empty-media-empty-title-empty-description-empty-content"], learningRules, "empty"),
});

export const Empty = meta.story({ name: "empty" });
