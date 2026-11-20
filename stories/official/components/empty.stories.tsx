import { specimenRow, tone } from "@teacss/storybooks";
import { InboxIcon } from "lucide-react";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import usage from "./empty.usage.json";

const rows = [
  specimenRow("empty", [
    {
      caption: "empty · empty-header · empty-media · empty-title · empty-description · empty-content — a complete empty state with one next action",
      node: (
        <section className="empty p-x:2@!sm">
          <div className="empty-header">
            <span className={`empty-media ${tone.input} w:10 h:10 rd:2x border-width:1`}>
              <InboxIcon aria-hidden="true" className="w:5 h:5" />
            </span>
            <h2 className="empty-title">No messages yet</h2>
            <p className={`empty-description ${tone.muted}`}>Conversations you start will appear here.</p>
          </div>
          <div className="empty-content">
            <button className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm btn--outline`} type="button">
              Start a conversation
            </button>
          </div>
        </section>
      ),
    },
    {
      caption: "no search results — the title states the query, the description the filters, and the action clears them",
      node: (
        <section className="empty p-x:2@!sm">
          <div className="empty-header">
            <h2 className="empty-title">No invoices match “Acme”</h2>
            <p className={`empty-description ${tone.muted}`}>Filters: Status is Overdue, Issued in October. Clear the filters to search all invoices.</p>
          </div>
          <div className="empty-content">
            <button className={`btn max-w:100% white-space:normal h:auto h:auto@sm min-h:9 min-h:8@sm btn--outline`} type="button">
              Clear filters
            </button>
          </div>
        </section>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--empty", rows, ["empty-empty-header-empty-media-empty-title-empty-description-empty-content", "no-search-results"], usage, "empty"),
});

export const Empty = meta.story({ name: "empty" });
