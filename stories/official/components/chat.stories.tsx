import { specimenRow, tone } from "@teacss/storybooks";
import preview from "#.storybook/preview";
import { officialStory } from "../officialLearning";
import learningRules from "../rules.generated/components-chat.json";

const INCOMING = "bg-color:neutral-150 text-color:neutral-950";
const OUTGOING = "bg-color:primary-900 text-color:primary-100";

/** A data URI rather than a network image, so a specimen renders offline. */
function portraitDataUri(shade: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="${shade}"/><circle cx="24" cy="19" r="9" fill="#fcfcfc"/><circle cx="24" cy="47" r="15" fill="#fcfcfc"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const rows = [
  specimenRow("conversation", [
    {
      caption: "chat chat--start · chat chat--end — direction modifiers place message parts within a semantic conversation list",
      node: (
        <ol aria-label="Conversation" className="stack-column plain-list gap:2 w:[26rem] max-w:100%">
          <li className="chat chat--start">
            <div className="chat-media avatar">
              <img alt="" src={portraitDataUri("#646464")} />
            </div>
            <div className="chat-header">
              Ada
              <time className={tone.muted} dateTime="2026-09-03T12:45">
                12:45
              </time>
            </div>
            <div className={`chat-bubble ${INCOMING}`}>Did the migration finish?</div>
          </li>
          <li className="chat chat--end">
            <div className="chat-media avatar">
              <img alt="" src={portraitDataUri("#b4b4b4")} />
            </div>
            <div className="chat-header">
              You
              <time className={tone.muted} dateTime="2026-09-03T12:46">
                12:46
              </time>
            </div>
            <div className={`chat-bubble ${OUTGOING}`}>All twelve tables, no drift.</div>
            <div className={`chat-footer ${tone.muted}`}>Delivered</div>
          </li>
        </ol>
      ),
    },
  ]),
  specimenRow("the flattened corner", [
    {
      caption: "chat--start squares the bubble's block-end start corner; chat--end squares its block-end end corner",
      node: (
        <div className="stack-column gap:2 w:[24rem] max-w:100%">
          <div className="chat chat--start">
            <div className={`chat-bubble ${INCOMING}`}>Bottom-start corner squared</div>
          </div>
          <div className="chat chat--end">
            <div className={`chat-bubble ${OUTGOING}`}>Bottom-end corner squared</div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("chat-media", [
    {
      caption: "chat-media — spans the header and bubble, aligned to the bubble's block end",
      node: (
        <div className="chat chat--start w:[26rem] max-w:100%">
          <div className="chat-media avatar">
            <img alt="" src={portraitDataUri("#8d8d8d")} />
          </div>
          <div className="chat-header">
            Grace
            <time className={tone.muted} dateTime="2026-09-03T09:02">
              09:02
            </time>
          </div>
          <div className={`chat-bubble ${INCOMING}`}>Four lines of text, so the bubble is much taller than the avatar. Watch where the avatar sits: not beside the first line, and not centred, but flush with the bottom edge of the bubble.</div>
        </div>
      ),
    },
  ]),
  specimenRow("chat-header · chat-footer", [
    {
      caption: "chat-header · chat-footer — compact metadata rows before and after the bubble",
      node: (
        <div className="chat chat--end w:[26rem] max-w:100%">
          <div className="chat-header">
            You
            <time className={tone.muted} dateTime="2026-09-03T18:30">
              18:30
            </time>
          </div>
          <div className={`chat-bubble ${OUTGOING}`}>Shipping it now.</div>
          <div className={`chat-footer ${tone.muted}`}>
            Seen
            <time dateTime="2026-09-03T18:31">18:31</time>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("bubble constraints", [
    {
      caption: "min-w:10 · max-w:90% · min-h:8 — short and long messages keep readable bounds",
      node: (
        <div className="stack-column gap:2 w:[26rem] max-w:100%">
          <div className="chat chat--start">
            <div className={`chat-bubble ${INCOMING}`}>?</div>
          </div>
          <div className="chat chat--end">
            <div className={`chat-bubble ${OUTGOING}`}>This message is long enough to run past the width of the container it sits in, which is where the 90% ceiling starts doing its work.</div>
          </div>
        </div>
      ),
    },
  ]),
  specimenRow("anchor", [
    {
      caption: "chat-bubble pos:relative — consumer indicators can anchor to the bubble",
      node: (
        <div className="chat chat--end w:[26rem] max-w:100%">
          <div className={`chat-bubble ${OUTGOING}`}>
            Absolutely positioned against the bubble
            <span aria-hidden="true" className="status pos:absolute i-e:2 i-b:2 bg-color:success-900" />
          </div>
        </div>
      ),
    },
  ]),
];

const meta = preview.meta({
  title: "official/components",
  ...officialStory("official-components--chat", rows, ["chat-chat-start-chat-chat-end", "chat-start-squares-the-bubble-s-block-end-start-corner-chat-end-squares-its-bloc", "chat-media", "chat-header-chat-footer", "min-w-10-max-w-90-min-h-8", "chat-bubble-pos-relative"], learningRules, "chat"),
});

export const Chat = meta.story({ name: "chat" });
