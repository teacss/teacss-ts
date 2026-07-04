// Storybook-maintained W3C property coverage matrix.
// biome-ignore-all format: coverage matrix keeps W3C module/property order stable.

export type W3cTeaCssCoverage = "supported" | "planned" | "unsupported" | "pending";

export type W3cPropertyCoverageRow = {
  readonly property: string;
  readonly url: string;
  readonly teacss: W3cTeaCssCoverage;
  readonly w3cStatus: string;
  readonly syntax: readonly string[];
  readonly note: string;
};

export type W3cPropertyCoverageGroup = {
  readonly module: string;
  readonly supported: number;
  readonly planned: number;
  readonly unsupported: number;
  readonly pending: number;
  readonly total: number;
  readonly rows: readonly W3cPropertyCoverageRow[];
};

export const w3cPropertyCoverageSnapshotAt = "2026-07-02";

export const w3cPropertyCoverageSummary = {
  "total": 724,
  "supported": 607,
  "planned": 0,
  "unsupported": 117,
  "pending": 0,
  "groups": 84
} as const;

export const w3cPropertyCoverageGroups = [
  {
    "module": "2011",
    "rows": [
      {
        "property": "azimuth",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-azimuth",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `azimuth` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "elevation",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-elevation",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `elevation` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "pitch",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-pitch",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `pitch` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "pitch-range",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-pitch-range",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `pitch-range` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "play-during",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-play-during",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `play-during` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "richness",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-richness",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `richness` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "speak-header",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-header",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `speak-header` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "speak-numeral",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-numeral",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `speak-numeral` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "speak-punctuation",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speak-punctuation",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `speak-punctuation` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "speech-rate",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-speech-rate",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `speech-rate` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "stress",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-stress",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `stress` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      },
      {
        "property": "volume",
        "url": "https://www.w3.org/TR/2011/REC-CSS2-20110607/aural.html#propdef-volume",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `volume` belongs to the CSS 2 aural property set preserved in the 2011 recommendation, not to the modern speech property model TeaCSS documents. A REC label is not enough here: these names are largely historical, poorly aligned with current browser behavior, and easy for authors to mistake for dependable accessibility APIs. Keeping them out protects the preset from teaching a dead-end vocabulary."
      }
    ],
    "supported": 0,
    "planned": 0,
    "unsupported": 12,
    "pending": 0,
    "total": 12
  },
  {
    "module": "compositing-1",
    "rows": [
      {
        "property": "background-blend-mode",
        "url": "https://www.w3.org/TR/compositing-1/#propdef-background-blend-mode",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "bg-blend-mode:"
        ],
        "note": "Supported because `background-blend-mode` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-blend-mode:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "isolation",
        "url": "https://www.w3.org/TR/compositing-1/#propdef-isolation",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "isolation:"
        ],
        "note": "Supported because `isolation` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `isolation:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mix-blend-mode",
        "url": "https://www.w3.org/TR/compositing-1/#propdef-mix-blend-mode",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mix-blend-mode:"
        ],
        "note": "Supported because `mix-blend-mode` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mix-blend-mode:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-align-3",
    "rows": [
      {
        "property": "align-content",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-align-content",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "align-content:"
        ],
        "note": "Supported because `align-content` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `align-content:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "align-items",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-align-items",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "align-items:"
        ],
        "note": "Supported because `align-items` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `align-items:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "justify-content",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-justify-content",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "justify-content:"
        ],
        "note": "Supported because `justify-content` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `justify-content:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "justify-items",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-justify-items",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "justify-items:"
        ],
        "note": "Supported because `justify-items` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `justify-items:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "place-content",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-place-content",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "place-content:"
        ],
        "note": "Supported because `place-content` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `place-content:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "place-items",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-place-items",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "place-items:"
        ],
        "note": "Supported because `place-items` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `place-items:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "place-self",
        "url": "https://www.w3.org/TR/css-align-3/#propdef-place-self",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "place-self:"
        ],
        "note": "Supported because `place-self` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `place-self:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 7,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-anchor-position-1",
    "rows": [
      {
        "property": "align-self",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-align-self",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "align-self:"
        ],
        "note": "Supported because `align-self` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `align-self:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "anchor-name",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-name",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "anchor-name:"
        ],
        "note": "Supported because `anchor-name` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `anchor-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "anchor-scope",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-anchor-scope",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "anchor-scope:"
        ],
        "note": "Supported because `anchor-scope` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `anchor-scope:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "justify-self",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-justify-self",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "justify-self:"
        ],
        "note": "Supported because `justify-self` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `justify-self:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position-anchor",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-anchor",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position-anchor:"
        ],
        "note": "Supported because `position-anchor` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `position-anchor:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position-area",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-area",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position-area:"
        ],
        "note": "Supported because `position-area` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `position-area:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position-try",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `position-try` is a shorthand in `css-anchor-position-1` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `position-try-fallbacks:` and `position-try-order:` when the individual pieces are needed."
      },
      {
        "property": "position-try-fallbacks",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-fallbacks",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position-try-fallbacks:"
        ],
        "note": "Supported because `position-try-fallbacks` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `position-try-fallbacks:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position-try-order",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-try-order",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position-try-order:"
        ],
        "note": "Supported because `position-try-order` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `position-try-order:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position-visibility",
        "url": "https://www.w3.org/TR/css-anchor-position-1/#propdef-position-visibility",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position-vis:"
        ],
        "note": "Supported because `position-visibility` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `position-vis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 9,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 10
  },
  {
    "module": "css-animations-1",
    "rows": [
      {
        "property": "animation",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation:"
        ],
        "note": "Supported because `animation` is a common CSS shorthand that authors use as one coherent motion and timeline control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `animation:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-delay",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-delay",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-delay:"
        ],
        "note": "Supported because `animation-delay` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-delay:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-direction",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-direction",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-direction:"
        ],
        "note": "Supported because `animation-direction` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-direction:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-fill-mode",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-fill-mode",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-fill:"
        ],
        "note": "Supported because `animation-fill-mode` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `animation-fill:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-iteration-count",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-iteration-count",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-iteration:"
        ],
        "note": "Supported because `animation-iteration-count` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `animation-iteration:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-name",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-name",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-name:"
        ],
        "note": "Supported because `animation-name` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-play-state",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-play-state",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-play:"
        ],
        "note": "Supported because `animation-play-state` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `animation-play:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-timing-function",
        "url": "https://www.w3.org/TR/css-animations-1/#propdef-animation-timing-function",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-timing:"
        ],
        "note": "Supported because `animation-timing-function` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `animation-timing:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 8,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 8
  },
  {
    "module": "css-animations-2",
    "rows": [
      {
        "property": "animation-composition",
        "url": "https://www.w3.org/TR/css-animations-2/#propdef-animation-composition",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-composition:"
        ],
        "note": "Supported because `animation-composition` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-composition:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-duration",
        "url": "https://www.w3.org/TR/css-animations-2/#propdef-animation-duration",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-duration:"
        ],
        "note": "Supported because `animation-duration` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-duration:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-timeline",
        "url": "https://www.w3.org/TR/css-animations-2/#propdef-animation-timeline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-timeline:"
        ],
        "note": "Supported because `animation-timeline` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-timeline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-backgrounds-4",
    "rows": [
      {
        "property": "background",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background` is a shorthand in `css-backgrounds-4` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `bg-attachment:`, `bg-clip:`, `bg-color:`, `bg-image:`, and `bg-origin:` when the individual pieces are needed."
      },
      {
        "property": "background-attachment",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-attachment",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-attachment:"
        ],
        "note": "Supported because `background-attachment` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-attachment:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-clip",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-clip",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-clip:"
        ],
        "note": "Supported because `background-clip` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-clip:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-color",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-color",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-color:"
        ],
        "note": "Supported because `background-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-image",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-image",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-image:"
        ],
        "note": "Supported because `background-image` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-image:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-origin",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-origin",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-origin:"
        ],
        "note": "Supported because `background-origin` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-origin:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-position",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-position:"
        ],
        "note": "Supported because `background-position` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-position:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-position-block",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-block",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background-position-block` is a logical-axis background positioning longhand that has less authoring and implementation evidence than the established `bg-position:` family. TeaCSS already teaches image anchoring through `bg-position:`, `bg-position-x:`, and `bg-position-y:`; adding a second, immature axis model would make the same visual concept harder to predict. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "background-position-inline",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-inline",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background-position-inline` is a logical-axis background positioning longhand that has less authoring and implementation evidence than the established `bg-position:` family. TeaCSS already teaches image anchoring through `bg-position:`, `bg-position-x:`, and `bg-position-y:`; adding a second, immature axis model would make the same visual concept harder to predict. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "background-position-x",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-x",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-position-x:"
        ],
        "note": "Supported because `background-position-x` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-position-x:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-position-y",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-position-y",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-position-y:"
        ],
        "note": "Supported because `background-position-y` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-position-y:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-repeat",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-repeat:"
        ],
        "note": "Supported because `background-repeat` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-repeat:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-repeat-block",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-block",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background-repeat-block` duplicates repeat-axis intent that TeaCSS can already express through `bg-repeat:` values. The logical-axis form is still too thin as an authoring convention to deserve a separate public prefix. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "background-repeat-inline",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-inline",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background-repeat-inline` duplicates repeat-axis intent that TeaCSS can already express through `bg-repeat:` values. The logical-axis form is still too thin as an authoring convention to deserve a separate public prefix. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "background-repeat-x",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-x",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided as a separate property because `background-repeat-x` is already covered by the practical TeaCSS intent `bg-repeat:x` and the corresponding CSS repeat keywords. A dedicated `background-repeat-x:` class would create two ways to express the same behavior while making override order harder to explain. The omission keeps the background-repeat model compact and predictable."
      },
      {
        "property": "background-repeat-y",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-repeat-y",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided as a separate property because `background-repeat-y` is already covered by the practical TeaCSS intent `bg-repeat:y` and the corresponding CSS repeat keywords. A dedicated `background-repeat-y:` class would create two ways to express the same behavior while making override order harder to explain. The omission keeps the background-repeat model compact and predictable."
      },
      {
        "property": "background-size",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-size",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "bg-size:"
        ],
        "note": "Supported because `background-size` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `bg-size:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "background-tbd",
        "url": "https://www.w3.org/TR/css-backgrounds-4/#propdef-background-tbd",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `background-tbd` is placeholder material from the indexed draft rather than an author-facing CSS property. TeaCSS coverage should document classes that can emit meaningful CSS today, not reserve vocabulary for an unspecified future field."
      }
    ],
    "supported": 10,
    "planned": 0,
    "unsupported": 8,
    "pending": 0,
    "total": 18
  },
  {
    "module": "css-borders-4",
    "rows": [
      {
        "property": "border",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border:"
        ],
        "note": "Supported because `border` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-y:"
        ],
        "note": "Supported because `border-block` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-y:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-block-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-block-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-y-color:"
        ],
        "note": "Supported because `border-block-color` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-y-color:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-be:"
        ],
        "note": "Supported because `border-block-end` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-be:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-end-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-block-end-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-block-end-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-be-color:"
        ],
        "note": "Supported because `border-block-end-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-be-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-end-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-block-end-radius:"
        ],
        "note": "Supported because `border-block-end-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-block-end-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-end-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-be-style:"
        ],
        "note": "Supported because `border-block-end-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-be-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-end-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-end-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-be-width:"
        ],
        "note": "Supported because `border-block-end-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-be-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-bs:"
        ],
        "note": "Supported because `border-block-start` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-bs:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-start-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-block-start-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-block-start-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-bs-color:"
        ],
        "note": "Supported because `border-block-start-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-bs-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-start-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-block-start-radius:"
        ],
        "note": "Supported because `border-block-start-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-block-start-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-start-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-bs-style:"
        ],
        "note": "Supported because `border-block-start-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-bs-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-start-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-start-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-bs-width:"
        ],
        "note": "Supported because `border-block-start-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-bs-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-y-style:"
        ],
        "note": "Supported because `border-block-style` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-y-style:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-block-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-block-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-y-width:"
        ],
        "note": "Supported because `border-block-width` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-y-width:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-b:"
        ],
        "note": "Supported because `border-bottom` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-b:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-bottom-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-bottom-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-b-color:"
        ],
        "note": "Supported because `border-bottom-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-b-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-left-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-left-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-bl:"
        ],
        "note": "Supported because `border-bottom-left-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-bl:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-bottom-radius:"
        ],
        "note": "Supported because `border-bottom-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-bottom-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-right-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-right-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-br:"
        ],
        "note": "Supported because `border-bottom-right-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-br:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-b-style:"
        ],
        "note": "Supported because `border-bottom-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-b-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-bottom-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-bottom-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-b-width:"
        ],
        "note": "Supported because `border-bottom-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-b-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-color:"
        ],
        "note": "Supported because `border-color` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-color:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-end-end-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-end-end-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-be-ie:"
        ],
        "note": "Supported because `border-end-end-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-be-ie:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-end-start-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-end-start-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-be-is:"
        ],
        "note": "Supported because `border-end-start-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-be-is:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-image:"
        ],
        "note": "Supported because `border-image` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-image:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image-outset",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image-outset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-image-outset:"
        ],
        "note": "Supported because `border-image-outset` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-image-outset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image-repeat",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image-repeat",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-repeat:"
        ],
        "note": "Supported because `border-image-repeat` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-repeat:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image-slice",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image-slice",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-image-slice:"
        ],
        "note": "Supported because `border-image-slice` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-image-slice:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image-source",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image-source",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-image-source:"
        ],
        "note": "Supported because `border-image-source` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-image-source:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-image-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-image-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-image-width:"
        ],
        "note": "Supported because `border-image-width` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-image-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-x:"
        ],
        "note": "Supported because `border-inline` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-x:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-inline-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-inline-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-x-color:"
        ],
        "note": "Supported because `border-inline-color` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-x-color:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-ie:"
        ],
        "note": "Supported because `border-inline-end` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-ie:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-end-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-inline-end-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-inline-end-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-ie-color:"
        ],
        "note": "Supported because `border-inline-end-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-ie-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-end-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-inline-end-radius:"
        ],
        "note": "Supported because `border-inline-end-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-inline-end-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-end-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-ie-style:"
        ],
        "note": "Supported because `border-inline-end-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-ie-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-end-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-end-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-ie-width:"
        ],
        "note": "Supported because `border-inline-end-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-ie-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-is:"
        ],
        "note": "Supported because `border-inline-start` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-is:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-start-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-inline-start-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-inline-start-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-is-color:"
        ],
        "note": "Supported because `border-inline-start-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-is-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-start-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-inline-start-radius:"
        ],
        "note": "Supported because `border-inline-start-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-inline-start-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-start-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-is-style:"
        ],
        "note": "Supported because `border-inline-start-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-is-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-start-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-start-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-is-width:"
        ],
        "note": "Supported because `border-inline-start-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-is-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-x-style:"
        ],
        "note": "Supported because `border-inline-style` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-x-style:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-inline-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-inline-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-x-width:"
        ],
        "note": "Supported because `border-inline-width` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-x-width:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-left",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-l:"
        ],
        "note": "Supported because `border-left` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-l:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-left-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-left-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-left-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-l-color:"
        ],
        "note": "Supported because `border-left-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-l-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-left-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-left-radius:"
        ],
        "note": "Supported because `border-left-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-left-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-left-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-l-style:"
        ],
        "note": "Supported because `border-left-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-l-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-left-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-left-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-l-width:"
        ],
        "note": "Supported because `border-left-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-l-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-limit",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-limit",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-limit` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded:"
        ],
        "note": "Supported because `border-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `rounded:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-right",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-r:"
        ],
        "note": "Supported because `border-right` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-r:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-right-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-right-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-right-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-r-color:"
        ],
        "note": "Supported because `border-right-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-r-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-right-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-right-radius:"
        ],
        "note": "Supported because `border-right-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-right-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-right-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-r-style:"
        ],
        "note": "Supported because `border-right-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-r-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-right-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-right-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-r-width:"
        ],
        "note": "Supported because `border-right-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-r-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-shape:"
        ],
        "note": "Supported because `border-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-start-end-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-start-end-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-bs-ie:"
        ],
        "note": "Supported because `border-start-end-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-bs-ie:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-start-start-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-start-start-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-bs-is:"
        ],
        "note": "Supported because `border-start-start-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-bs-is:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-style:"
        ],
        "note": "Supported because `border-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-t:"
        ],
        "note": "Supported because `border-top` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-t:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-clip",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-clip",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `border-top-clip` belongs to the CSS Borders 4 partial-border area that is explicitly not ready for implementation. TeaCSS avoids turning unstable geometry hooks into preset vocabulary, because users and models would otherwise learn classes whose behavior cannot be relied on or demonstrated consistently. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "border-top-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-t-color:"
        ],
        "note": "Supported because `border-top-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `border-t-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-left-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-left-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-tl:"
        ],
        "note": "Supported because `border-top-left-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-tl:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-top-radius:"
        ],
        "note": "Supported because `border-top-radius` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-top-radius:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-right-radius",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-right-radius",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rounded-tr:"
        ],
        "note": "Supported because `border-top-right-radius` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `rounded-tr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-style",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-t-style:"
        ],
        "note": "Supported because `border-top-style` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-t-style:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-top-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-top-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-t-width:"
        ],
        "note": "Supported because `border-top-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-t-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-width",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-border-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-width:"
        ],
        "note": "Supported because `border-width` is a common CSS shorthand that authors use as one coherent paint and visual-rendering control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `border-width:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow:"
        ],
        "note": "Supported because `box-shadow` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow-blur",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-blur",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow-blur:"
        ],
        "note": "Supported because `box-shadow-blur` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow-blur:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow-color",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow-color:"
        ],
        "note": "Supported because `box-shadow-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow-offset",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-offset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow-offset:"
        ],
        "note": "Supported because `box-shadow-offset` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow-offset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow-position",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow-position:"
        ],
        "note": "Supported because `box-shadow-position` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "box-shadow-spread",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-box-shadow-spread",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-shadow-spread:"
        ],
        "note": "Supported because `box-shadow-spread` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-shadow-spread:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner:"
        ],
        "note": "Supported because `corner` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-block-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-block-end:"
        ],
        "note": "Supported because `corner-block-end` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-block-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-block-end-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-block-end-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-block-end-shape:"
        ],
        "note": "Supported because `corner-block-end-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-block-end-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-block-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-block-start:"
        ],
        "note": "Supported because `corner-block-start` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-block-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-block-start-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-block-start-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-block-start-shape:"
        ],
        "note": "Supported because `corner-block-start-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-block-start-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom:"
        ],
        "note": "Supported because `corner-bottom` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom-left",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom-left:"
        ],
        "note": "Supported because `corner-bottom-left` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom-left:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom-left-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-left-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom-left-shape:"
        ],
        "note": "Supported because `corner-bottom-left-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom-left-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom-right",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom-right:"
        ],
        "note": "Supported because `corner-bottom-right` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom-right:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom-right-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-right-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom-right-shape:"
        ],
        "note": "Supported because `corner-bottom-right-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom-right-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-bottom-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-bottom-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-bottom-shape:"
        ],
        "note": "Supported because `corner-bottom-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-bottom-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-end-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-end-end:"
        ],
        "note": "Supported because `corner-end-end` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-end-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-end-end-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-end-end-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-end-end-shape:"
        ],
        "note": "Supported because `corner-end-end-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-end-end-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-end-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-end-start:"
        ],
        "note": "Supported because `corner-end-start` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-end-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-end-start-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-end-start-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-end-start-shape:"
        ],
        "note": "Supported because `corner-end-start-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-end-start-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-inline-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-inline-end:"
        ],
        "note": "Supported because `corner-inline-end` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-inline-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-inline-end-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-end-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-inline-end-shape:"
        ],
        "note": "Supported because `corner-inline-end-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-inline-end-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-inline-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-inline-start:"
        ],
        "note": "Supported because `corner-inline-start` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-inline-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-inline-start-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-inline-start-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-inline-start-shape:"
        ],
        "note": "Supported because `corner-inline-start-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-inline-start-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-left",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-left:"
        ],
        "note": "Supported because `corner-left` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-left:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-left-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-left-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-left-shape:"
        ],
        "note": "Supported because `corner-left-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-left-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-right",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-right:"
        ],
        "note": "Supported because `corner-right` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-right:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-right-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-right-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-right-shape:"
        ],
        "note": "Supported because `corner-right-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-right-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-shape:"
        ],
        "note": "Supported because `corner-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-start-end",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-start-end:"
        ],
        "note": "Supported because `corner-start-end` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-start-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-start-end-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-start-end-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-start-end-shape:"
        ],
        "note": "Supported because `corner-start-end-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-start-end-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-start-start",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-start-start:"
        ],
        "note": "Supported because `corner-start-start` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-start-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-start-start-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-start-start-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-start-start-shape:"
        ],
        "note": "Supported because `corner-start-start-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-start-start-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top:"
        ],
        "note": "Supported because `corner-top` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top-left",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top-left:"
        ],
        "note": "Supported because `corner-top-left` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top-left:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top-left-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top-left-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top-left-shape:"
        ],
        "note": "Supported because `corner-top-left-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top-left-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top-right",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top-right:"
        ],
        "note": "Supported because `corner-top-right` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top-right:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top-right-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top-right-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top-right-shape:"
        ],
        "note": "Supported because `corner-top-right-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top-right-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "corner-top-shape",
        "url": "https://www.w3.org/TR/css-borders-4/#propdef-corner-top-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "corner-top-shape:"
        ],
        "note": "Supported because `corner-top-shape` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `corner-top-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 108,
    "planned": 0,
    "unsupported": 12,
    "pending": 0,
    "total": 120
  },
  {
    "module": "css-box-4",
    "rows": [
      {
        "property": "margin",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "m:"
        ],
        "note": "Supported because `margin` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `m:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-bottom",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mb:"
        ],
        "note": "Supported because `margin-bottom` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mb:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-left",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "ml:"
        ],
        "note": "Supported because `margin-left` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `ml:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-right",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mr:"
        ],
        "note": "Supported because `margin-right` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-top",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mt:"
        ],
        "note": "Supported because `margin-top` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mt:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-trim",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-margin-trim",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "margin-trim:"
        ],
        "note": "Supported because `margin-trim` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `margin-trim:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-padding",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "p:"
        ],
        "note": "Supported because `padding` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `p:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-bottom",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-padding-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "pb:"
        ],
        "note": "Supported because `padding-bottom` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `pb:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-left",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-padding-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "pl:"
        ],
        "note": "Supported because `padding-left` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `pl:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-right",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-padding-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "pr:"
        ],
        "note": "Supported because `padding-right` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `pr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-top",
        "url": "https://www.w3.org/TR/css-box-4/#propdef-padding-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "pt:"
        ],
        "note": "Supported because `padding-top` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `pt:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 11,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 11
  },
  {
    "module": "css-break-4",
    "rows": [
      {
        "property": "box-decoration-break",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-box-decoration-break",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "box-decoration:"
        ],
        "note": "Supported because `box-decoration-break` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `box-decoration:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "break-after",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-break-after",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "break-after:"
        ],
        "note": "Supported because `break-after` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `break-after:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "break-before",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-break-before",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "break-before:"
        ],
        "note": "Supported because `break-before` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `break-before:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "break-inside",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-break-inside",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "break-inside:"
        ],
        "note": "Supported because `break-inside` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `break-inside:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "margin-break",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-margin-break",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `margin-break` belongs to fragmented layout where behavior depends heavily on paged or multicol formatting contexts. TeaCSS already covers the clearer break controls; adding this margin-specific control before it is broadly teachable would make publishing examples look more dependable than they are."
      },
      {
        "property": "orphans",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-orphans",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "orphans:"
        ],
        "note": "Supported because `orphans` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `orphans:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "widows",
        "url": "https://www.w3.org/TR/css-break-4/#propdef-widows",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "widows:"
        ],
        "note": "Supported because `widows` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `widows:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-cascade-5",
    "rows": [
      {
        "property": "all",
        "url": "https://www.w3.org/TR/css-cascade-5/#propdef-all",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "all:"
        ],
        "note": "Supported because `all` is a focused foundation-level cascade feature with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `all:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It shapes how other utilities resolve rather than adding decorative sugar, so explicit coverage makes the generated CSS model easier to reason about. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-color-4",
    "rows": [
      {
        "property": "color",
        "url": "https://www.w3.org/TR/css-color-4/#propdef-color",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "text-color:"
        ],
        "note": "Supported because `color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `text-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "opacity",
        "url": "https://www.w3.org/TR/css-color-4/#propdef-opacity",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "opacity:"
        ],
        "note": "Supported because `opacity` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `opacity:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-color-adjust-1",
    "rows": [
      {
        "property": "color-adjust",
        "url": "https://www.w3.org/TR/css-color-adjust-1/#propdef-color-adjust",
        "teacss": "unsupported",
        "w3cStatus": "CR",
        "syntax": [],
        "note": "Not provided because `color-adjust` is the legacy name that was replaced by the clearer `print-color-adjust` / forced-colors model. TeaCSS supports the modern controls instead, so authors get vocabulary that matches current CSS documentation and avoids a deprecated alias with confusing intent."
      },
      {
        "property": "color-scheme",
        "url": "https://www.w3.org/TR/css-color-adjust-1/#propdef-color-scheme",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "color-scheme:"
        ],
        "note": "Supported because `color-scheme` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `color-scheme:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "forced-color-adjust",
        "url": "https://www.w3.org/TR/css-color-adjust-1/#propdef-forced-color-adjust",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "forced-color-adjust:"
        ],
        "note": "Supported because `forced-color-adjust` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `forced-color-adjust:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "print-color-adjust",
        "url": "https://www.w3.org/TR/css-color-adjust-1/#propdef-print-color-adjust",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "print-color-adjust:"
        ],
        "note": "Supported because `print-color-adjust` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `print-color-adjust:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 4
  },
  {
    "module": "css-color-hdr-1",
    "rows": [
      {
        "property": "dynamic-range-limit",
        "url": "https://www.w3.org/TR/css-color-hdr-1/#propdef-dynamic-range-limit",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "dynamic-range-limit:"
        ],
        "note": "Supported because `dynamic-range-limit` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `dynamic-range-limit:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-conditional-5",
    "rows": [
      {
        "property": "container",
        "url": "https://www.w3.org/TR/css-conditional-5/#propdef-container",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `container` is a shorthand in `css-conditional-5` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `container-name:` and `container-type:` when the individual pieces are needed."
      },
      {
        "property": "container-name",
        "url": "https://www.w3.org/TR/css-conditional-5/#propdef-container-name",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "container-name:"
        ],
        "note": "Supported because `container-name` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `container-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "container-type",
        "url": "https://www.w3.org/TR/css-conditional-5/#propdef-container-type",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "container-type:"
        ],
        "note": "Supported because `container-type` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `container-type:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-contain-1",
    "rows": [
      {
        "property": "contain",
        "url": "https://www.w3.org/TR/css-contain-1/#propdef-contain",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "contain:"
        ],
        "note": "Supported because `contain` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-contain-2",
    "rows": [
      {
        "property": "content-visibility",
        "url": "https://www.w3.org/TR/css-contain-2/#propdef-content-visibility",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "content-vis:"
        ],
        "note": "Supported because `content-visibility` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `content-vis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-content-3",
    "rows": [
      {
        "property": "bookmark-label",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-bookmark-label",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "bookmark-label:"
        ],
        "note": "Supported because `bookmark-label` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `bookmark-label:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "bookmark-level",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-bookmark-level",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "bookmark-level:"
        ],
        "note": "Supported because `bookmark-level` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `bookmark-level:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "bookmark-state",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-bookmark-state",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "bookmark-state:"
        ],
        "note": "Supported because `bookmark-state` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `bookmark-state:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "content",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-content",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "content:"
        ],
        "note": "Supported because `content` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `content:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "quotes",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-quotes",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "quotes:"
        ],
        "note": "Supported because `quotes` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `quotes:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "string-set",
        "url": "https://www.w3.org/TR/css-content-3/#propdef-string-set",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "string-set:"
        ],
        "note": "Supported because `string-set` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `string-set:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 6
  },
  {
    "module": "css-display-3",
    "rows": [
      {
        "property": "display",
        "url": "https://www.w3.org/TR/css-display-3/#propdef-display",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "display:"
        ],
        "note": "Supported because `display` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `display:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "order",
        "url": "https://www.w3.org/TR/css-display-3/#propdef-order",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "order:"
        ],
        "note": "Supported because `order` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `order:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "visibility",
        "url": "https://www.w3.org/TR/css-display-3/#propdef-visibility",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "vis:"
        ],
        "note": "Supported because `visibility` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `vis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-display-4",
    "rows": [
      {
        "property": "reading-flow",
        "url": "https://www.w3.org/TR/css-display-4/#propdef-reading-flow",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "reading-flow:"
        ],
        "note": "Supported because `reading-flow` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `reading-flow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "reading-order",
        "url": "https://www.w3.org/TR/css-display-4/#propdef-reading-order",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "reading-order:"
        ],
        "note": "Supported because `reading-order` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `reading-order:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-flexbox-1",
    "rows": [
      {
        "property": "flex",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex:"
        ],
        "note": "Supported because `flex` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `flex:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "flex-basis",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-basis",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex-basis:"
        ],
        "note": "Supported because `flex-basis` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flex-basis:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "flex-direction",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-direction",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex-direction:"
        ],
        "note": "Supported because `flex-direction` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flex-direction:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "flex-flow",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-flow",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `flex-flow` is a shorthand in `css-flexbox-1` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `flex:` when the individual pieces are needed."
      },
      {
        "property": "flex-grow",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-grow",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex-grow:"
        ],
        "note": "Supported because `flex-grow` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flex-grow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "flex-shrink",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-shrink",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex-shrink:"
        ],
        "note": "Supported because `flex-shrink` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flex-shrink:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "flex-wrap",
        "url": "https://www.w3.org/TR/css-flexbox-1/#propdef-flex-wrap",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "flex-wrap:"
        ],
        "note": "Supported because `flex-wrap` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flex-wrap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-fonts-3",
    "rows": [
      {
        "property": "font-stretch",
        "url": "https://www.w3.org/TR/css-fonts-3/#propdef-font-stretch",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "font-stretch:"
        ],
        "note": "Supported because `font-stretch` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-stretch:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-fonts-4",
    "rows": [
      {
        "property": "font",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `font` is a shorthand in `css-fonts-4` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `font-family:`, `font-feature:`, `font-kerning:`, `font-language-override:`, and `font-optical-sizing:` when the individual pieces are needed."
      },
      {
        "property": "font-family",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-family",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-family:"
        ],
        "note": "Supported because `font-family` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-family:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-feature-settings",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-feature-settings",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-feature:"
        ],
        "note": "Supported because `font-feature-settings` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `font-feature:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-kerning",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-kerning",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-kerning:"
        ],
        "note": "Supported because `font-kerning` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-kerning:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-language-override",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-language-override",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-language-override:"
        ],
        "note": "Supported because `font-language-override` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-language-override:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-optical-sizing",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-optical-sizing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-optical-sizing:"
        ],
        "note": "Supported because `font-optical-sizing` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-optical-sizing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-palette",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-palette",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-palette:"
        ],
        "note": "Supported because `font-palette` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-palette:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-size",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-size:"
        ],
        "note": "Supported because `font-size` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-size-adjust",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-size-adjust",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-size-adjust:"
        ],
        "note": "Supported because `font-size-adjust` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-size-adjust:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-style",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-style:"
        ],
        "note": "Supported because `font-style` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-synthesis",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `font-synthesis` is a shorthand in `css-fonts-4` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `font-synthesis-position:`, `font-synthesis-small-caps:`, `font-synthesis-style:`, and `font-synthesis-weight:` when the individual pieces are needed."
      },
      {
        "property": "font-synthesis-position",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-synthesis-position:"
        ],
        "note": "Supported because `font-synthesis-position` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-synthesis-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-synthesis-small-caps",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-small-caps",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-synthesis-small-caps:"
        ],
        "note": "Supported because `font-synthesis-small-caps` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-synthesis-small-caps:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-synthesis-style",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-synthesis-style:"
        ],
        "note": "Supported because `font-synthesis-style` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-synthesis-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-synthesis-weight",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-synthesis-weight",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-synthesis-weight:"
        ],
        "note": "Supported because `font-synthesis-weight` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-synthesis-weight:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `font-variant` is a shorthand in `css-fonts-4` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `font-variant-alternates:`, `font-variant-caps:`, `font-variant-east-asian:`, `font-variant-emoji:`, and `font-variant-ligatures:` when the individual pieces are needed."
      },
      {
        "property": "font-variant-alternates",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-alternates",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-alternates:"
        ],
        "note": "Supported because `font-variant-alternates` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-alternates:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-caps",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-caps",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-caps:"
        ],
        "note": "Supported because `font-variant-caps` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-caps:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-east-asian",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-east-asian",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-east-asian:"
        ],
        "note": "Supported because `font-variant-east-asian` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-east-asian:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-emoji",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-emoji",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-emoji:"
        ],
        "note": "Supported because `font-variant-emoji` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-emoji:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-ligatures",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-ligatures",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-ligatures:"
        ],
        "note": "Supported because `font-variant-ligatures` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-ligatures:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-numeric",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-numeric",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-numeric:"
        ],
        "note": "Supported because `font-variant-numeric` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-numeric:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variant-position",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variant-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variant-position:"
        ],
        "note": "Supported because `font-variant-position` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-variant-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-variation-settings",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-variation-settings",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-variation:"
        ],
        "note": "Supported because `font-variation-settings` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `font-variation:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-weight",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-weight",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-weight:"
        ],
        "note": "Supported because `font-weight` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-weight:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "font-width",
        "url": "https://www.w3.org/TR/css-fonts-4/#propdef-font-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "font-width:"
        ],
        "note": "Supported because `font-width` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `font-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 23,
    "planned": 0,
    "unsupported": 3,
    "pending": 0,
    "total": 26
  },
  {
    "module": "css-forms-1",
    "rows": [
      {
        "property": "field-sizing",
        "url": "https://drafts.csswg.org/css-forms-1/#propdef-field-sizing",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "field-sizing:"
        ],
        "note": "Supported because `field-sizing` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `field-sizing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "input-security",
        "url": "https://drafts.csswg.org/css-forms-1/#propdef-input-security",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `input-security` exposes form-control behavior that is still too browser- and user-agent-specific for a dependable atomic class. TeaCSS supports form-related properties when the emitted declaration has a clear cross-context teaching story; this one would mostly document an implementation experiment. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "slider-orientation",
        "url": "https://www.w3.org/TR/css-forms-1/#propdef-slider-orientation",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `slider-orientation` exposes form-control behavior that is still too browser- and user-agent-specific for a dependable atomic class. TeaCSS supports form-related properties when the emitted declaration has a clear cross-context teaching story; this one would mostly document an implementation experiment. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 2,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-gaps-1",
    "rows": [
      {
        "property": "column-gap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-gap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "gap-x:"
        ],
        "note": "Supported because `column-gap` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `gap-x:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-break",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-break",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-break:"
        ],
        "note": "Supported because `column-rule-break` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-break:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-color",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-color:"
        ],
        "note": "Supported because `column-rule-color` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-inset",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule-inset` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-inset-cap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule-inset-cap` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-inset-cap-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-inset-cap-end:"
        ],
        "note": "Supported because `column-rule-inset-cap-end` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-inset-cap-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-inset-cap-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-cap-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-inset-cap-start:"
        ],
        "note": "Supported because `column-rule-inset-cap-start` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-inset-cap-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-inset-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-end",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule-inset-end` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-inset-junction",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule-inset-junction` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-inset-junction-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-inset-junction-end:"
        ],
        "note": "Supported because `column-rule-inset-junction-end` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-inset-junction-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-inset-junction-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-junction-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-inset-junction-start:"
        ],
        "note": "Supported because `column-rule-inset-junction-start` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-inset-junction-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-inset-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-inset-start",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `column-rule-inset-start` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "column-rule-style",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-style:"
        ],
        "note": "Supported because `column-rule-style` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-visibility-items",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-visibility-items",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-visibility-items:"
        ],
        "note": "Supported because `column-rule-visibility-items` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-visibility-items:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "column-rule-width",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-column-rule-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "column-rule-width:"
        ],
        "note": "Supported because `column-rule-width` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-rule-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "gap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-gap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "gap:"
        ],
        "note": "Supported because `gap` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `gap:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-gap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-gap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "gap-y:"
        ],
        "note": "Supported because `row-gap` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `gap-y:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-break",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-break",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-break:"
        ],
        "note": "Supported because `row-rule-break` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-break:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-color",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-color:"
        ],
        "note": "Supported because `row-rule-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-inset",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule-inset` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-inset-cap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule-inset-cap` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-inset-cap-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-inset-cap-end:"
        ],
        "note": "Supported because `row-rule-inset-cap-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-inset-cap-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-inset-cap-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-cap-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-inset-cap-start:"
        ],
        "note": "Supported because `row-rule-inset-cap-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-inset-cap-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-inset-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-end",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule-inset-end` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-inset-junction",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule-inset-junction` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-inset-junction-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-inset-junction-end:"
        ],
        "note": "Supported because `row-rule-inset-junction-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-inset-junction-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-inset-junction-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-junction-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-inset-junction-start:"
        ],
        "note": "Supported because `row-rule-inset-junction-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-inset-junction-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-inset-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-inset-start",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `row-rule-inset-start` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "row-rule-style",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-style:"
        ],
        "note": "Supported because `row-rule-style` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-visibility-items",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-visibility-items",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-visibility-items:"
        ],
        "note": "Supported because `row-rule-visibility-items` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-visibility-items:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "row-rule-width",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-row-rule-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "row-rule-width:"
        ],
        "note": "Supported because `row-rule-width` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `row-rule-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "rule",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-break",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-break",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-break` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-color",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-color",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-color` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-inset",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-inset` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-inset-cap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-cap",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-inset-cap` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-inset-end",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-end",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-inset-end` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-inset-junction",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-junction",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-inset-junction` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-inset-start",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-inset-start",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-inset-start` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-overlap",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-overlap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rule-overlap:"
        ],
        "note": "Supported because `rule-overlap` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `rule-overlap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "rule-style",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-style",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-style` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-visibility-items",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-visibility-items",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-visibility-items` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      },
      {
        "property": "rule-width",
        "url": "https://www.w3.org/TR/css-gaps-1/#propdef-rule-width",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `rule-width` is part of the CSS Gap Decorations draft, where rule painting, insets, and junction behavior are still too unsettled for presetStandard. TeaCSS already supports the gap values and the most focused decoration longhands that can be shown clearly; this entry would add vocabulary before authors can verify consistent rendering. Because the spec is still a Working Draft, TeaCSS waits until the behavior has enough implementation evidence and a clear example surface."
      }
    ],
    "supported": 22,
    "planned": 0,
    "unsupported": 23,
    "pending": 0,
    "total": 45
  },
  {
    "module": "css-gcpm-3",
    "rows": [
      {
        "property": "footnote-display",
        "url": "https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-display",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "footnote-display:"
        ],
        "note": "Supported because `footnote-display` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `footnote-display:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "footnote-policy",
        "url": "https://www.w3.org/TR/css-gcpm-3/#propdef-footnote-policy",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "footnote-policy:"
        ],
        "note": "Supported because `footnote-policy` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `footnote-policy:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "running",
        "url": "https://www.w3.org/TR/css-gcpm-3/#propdef-running",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "running:"
        ],
        "note": "Supported because `running` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `running:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-grid-2",
    "rows": [
      {
        "property": "grid",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `grid` is a shorthand in `css-grid-2` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `grid-area:`, `grid-auto-columns:`, `grid-auto-flow:`, `grid-auto-rows:`, and `grid-column:` when the individual pieces are needed."
      },
      {
        "property": "grid-area",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-area",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-area:"
        ],
        "note": "Supported because `grid-area` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-area:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-auto-columns",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-columns",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-auto-columns:"
        ],
        "note": "Supported because `grid-auto-columns` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-auto-columns:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-auto-flow",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-flow",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-auto-flow:"
        ],
        "note": "Supported because `grid-auto-flow` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-auto-flow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-auto-rows",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-auto-rows",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-auto-rows:"
        ],
        "note": "Supported because `grid-auto-rows` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-auto-rows:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-column",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-column",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-column:"
        ],
        "note": "Supported because `grid-column` is a common CSS shorthand that authors use as one coherent document and publishing control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `grid-column:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-column-end",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-column-end",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-column-end:"
        ],
        "note": "Supported because `grid-column-end` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-column-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-column-start",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-column-start",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-column-start:"
        ],
        "note": "Supported because `grid-column-start` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-column-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-row",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-row",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-row:"
        ],
        "note": "Supported because `grid-row` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `grid-row:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-row-end",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-row-end",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-row-end:"
        ],
        "note": "Supported because `grid-row-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-row-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-row-start",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-row-start",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-row-start:"
        ],
        "note": "Supported because `grid-row-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-row-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-template",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-template",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `grid-template` is a shorthand in `css-grid-2` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `grid-template-areas:`, `grid-columns:`, and `grid-rows:` when the individual pieces are needed."
      },
      {
        "property": "grid-template-areas",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-template-areas",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-template-areas:"
        ],
        "note": "Supported because `grid-template-areas` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `grid-template-areas:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-template-columns",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-template-columns",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-columns:"
        ],
        "note": "Supported because `grid-template-columns` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `grid-columns:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "grid-template-rows",
        "url": "https://www.w3.org/TR/css-grid-2/#propdef-grid-template-rows",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "grid-rows:"
        ],
        "note": "Supported because `grid-template-rows` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `grid-rows:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 13,
    "planned": 0,
    "unsupported": 2,
    "pending": 0,
    "total": 15
  },
  {
    "module": "css-grid-3",
    "rows": [
      {
        "property": "flow-tolerance",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-flow-tolerance",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "flow-tolerance:"
        ],
        "note": "Supported because `flow-tolerance` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flow-tolerance:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "item-cross",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-cross",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "item-cross:"
        ],
        "note": "Supported because `item-cross` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `item-cross:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "item-direction",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-direction",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "item-direction:"
        ],
        "note": "Supported because `item-direction` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `item-direction:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "item-flow",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-flow",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `item-flow` is a shorthand in `css-grid-3` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. The coverage row keeps the omission explicit so authors know this is a deliberate boundary rather than missing data."
      },
      {
        "property": "item-pack",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-pack",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "item-pack:"
        ],
        "note": "Supported because `item-pack` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `item-pack:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "item-track",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-track",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "item-track:"
        ],
        "note": "Supported because `item-track` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `item-track:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "item-wrap",
        "url": "https://www.w3.org/TR/css-grid-3/#propdef-item-wrap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "item-wrap:"
        ],
        "note": "Supported because `item-wrap` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `item-wrap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-image-animation-1",
    "rows": [
      {
        "property": "image-animation",
        "url": "https://www.w3.org/TR/css-image-animation-1/#propdef-image-animation",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `image-animation` is early image-behavior work with no dependable Storybook demonstration path. A TeaCSS token should let authors inspect real emitted CSS and rendered behavior; here the platform contract is still too uncertain for that promise."
      }
    ],
    "supported": 0,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-images-3",
    "rows": [
      {
        "property": "image-orientation",
        "url": "https://www.w3.org/TR/css-images-3/#propdef-image-orientation",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "image-orientation:"
        ],
        "note": "Supported because `image-orientation` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `image-orientation:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "image-rendering",
        "url": "https://www.w3.org/TR/css-images-3/#propdef-image-rendering",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "image-rendering:"
        ],
        "note": "Supported because `image-rendering` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `image-rendering:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "object-position",
        "url": "https://www.w3.org/TR/css-images-3/#propdef-object-position",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "object-position:"
        ],
        "note": "Supported because `object-position` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `object-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-images-4",
    "rows": [
      {
        "property": "image-resolution",
        "url": "https://www.w3.org/TR/css-images-4/#propdef-image-resolution",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "image-resolution:"
        ],
        "note": "Supported because `image-resolution` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `image-resolution:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "object-fit",
        "url": "https://www.w3.org/TR/css-images-4/#propdef-object-fit",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "object-fit:"
        ],
        "note": "Supported because `object-fit` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `object-fit:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-inline-3",
    "rows": [
      {
        "property": "alignment-baseline",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-alignment-baseline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "alignment-baseline:"
        ],
        "note": "Supported because `alignment-baseline` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `alignment-baseline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "baseline-shift",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-baseline-shift",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "baseline-shift:"
        ],
        "note": "Supported because `baseline-shift` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `baseline-shift:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "baseline-source",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-baseline-source",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "baseline-source:"
        ],
        "note": "Supported because `baseline-source` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `baseline-source:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "dominant-baseline",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-dominant-baseline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "dominant-baseline:"
        ],
        "note": "Supported because `dominant-baseline` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `dominant-baseline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "initial-letter",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-initial-letter",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "initial-letter:"
        ],
        "note": "Supported because `initial-letter` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `initial-letter:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "initial-letter-align",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "initial-letter-align:"
        ],
        "note": "Supported because `initial-letter-align` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `initial-letter-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "initial-letter-wrap",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-initial-letter-wrap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "initial-letter-wrap:"
        ],
        "note": "Supported because `initial-letter-wrap` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `initial-letter-wrap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inline-sizing",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-inline-sizing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inline-sizing:"
        ],
        "note": "Supported because `inline-sizing` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `inline-sizing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-fit-edge",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-line-fit-edge",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-fit-edge:"
        ],
        "note": "Supported because `line-fit-edge` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-fit-edge:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-height",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-line-height",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-height:"
        ],
        "note": "Supported because `line-height` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-height:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-box",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-text-box",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `text-box` is a shorthand in `css-inline-3` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `text-box-edge:` and `text-box-trim:` when the individual pieces are needed."
      },
      {
        "property": "text-box-edge",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-text-box-edge",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-box-edge:"
        ],
        "note": "Supported because `text-box-edge` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-box-edge:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-box-trim",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-text-box-trim",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-box-trim:"
        ],
        "note": "Supported because `text-box-trim` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-box-trim:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "vertical-align",
        "url": "https://www.w3.org/TR/css-inline-3/#propdef-vertical-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "vertical-align:"
        ],
        "note": "Supported because `vertical-align` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `vertical-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 13,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 14
  },
  {
    "module": "css-line-grid-1",
    "rows": [
      {
        "property": "box-snap",
        "url": "https://www.w3.org/TR/css-line-grid-1/#propdef-box-snap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "box-snap:"
        ],
        "note": "Supported because `box-snap` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-snap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-grid",
        "url": "https://www.w3.org/TR/css-line-grid-1/#propdef-line-grid",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-grid:"
        ],
        "note": "Supported because `line-grid` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-grid:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-snap",
        "url": "https://www.w3.org/TR/css-line-grid-1/#propdef-line-snap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-snap:"
        ],
        "note": "Supported because `line-snap` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-snap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-lists-3",
    "rows": [
      {
        "property": "counter-increment",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-counter-increment",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "counter-increment:"
        ],
        "note": "Supported because `counter-increment` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `counter-increment:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "counter-reset",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-counter-reset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "counter-reset:"
        ],
        "note": "Supported because `counter-reset` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `counter-reset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "counter-set",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-counter-set",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "counter-set:"
        ],
        "note": "Supported because `counter-set` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `counter-set:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "list-style",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-list-style",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `list-style` is a shorthand in `css-lists-3` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `list-style-image:`, `list-style-position:`, and `list-style-type:` when the individual pieces are needed."
      },
      {
        "property": "list-style-image",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-list-style-image",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "list-style-image:"
        ],
        "note": "Supported because `list-style-image` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `list-style-image:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "list-style-position",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-list-style-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "list-style-position:"
        ],
        "note": "Supported because `list-style-position` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `list-style-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "list-style-type",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-list-style-type",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "list-style-type:"
        ],
        "note": "Supported because `list-style-type` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `list-style-type:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "marker-side",
        "url": "https://www.w3.org/TR/css-lists-3/#propdef-marker-side",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "list-marker-side:"
        ],
        "note": "Supported because `marker-side` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `list-marker-side:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 7,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 8
  },
  {
    "module": "css-logical-1",
    "rows": [
      {
        "property": "block-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-block-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "y-size:"
        ],
        "note": "Supported because `block-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `y-size:` because y is the sizing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inline-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inline-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "x-size:"
        ],
        "note": "Supported because `inline-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `x-size:` because x is the sizing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inset:"
        ],
        "note": "Supported because `inset` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `inset:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-block",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inset-block:"
        ],
        "note": "Supported because `inset-block` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `inset-block:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-block-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inset-block-end:"
        ],
        "note": "Supported because `inset-block-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `inset-block-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-block-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inset-block-start:"
        ],
        "note": "Supported because `inset-block-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `inset-block-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-inline",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "inset-inline:"
        ],
        "note": "Supported because `inset-inline` is a common CSS shorthand that authors use as one coherent layout and positioning control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `inset-inline:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-inline-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "end:"
        ],
        "note": "Supported because `inset-inline-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `end:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "inset-inline-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-inset-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "start:"
        ],
        "note": "Supported because `inset-inline-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `start:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-block",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "my:"
        ],
        "note": "Supported because `margin-block` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `my:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-block-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "my-end:"
        ],
        "note": "Supported because `margin-block-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `my-end:` because y is the spacing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-block-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "my-start:"
        ],
        "note": "Supported because `margin-block-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `my-start:` because y is the spacing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-inline",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mx:"
        ],
        "note": "Supported because `margin-inline` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mx:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-inline-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mx-end:"
        ],
        "note": "Supported because `margin-inline-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mx-end:` because x is the spacing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "margin-inline-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-margin-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "mx-start:"
        ],
        "note": "Supported because `margin-inline-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `mx-start:` because x is the spacing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "max-block-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-max-block-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "max-y-size:"
        ],
        "note": "Supported because `max-block-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `max-y-size:` because y is the sizing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "max-inline-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-max-inline-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "max-x-size:"
        ],
        "note": "Supported because `max-inline-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `max-x-size:` because x is the sizing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "min-block-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-min-block-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "min-y-size:"
        ],
        "note": "Supported because `min-block-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `min-y-size:` because y is the sizing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "min-inline-size",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-min-inline-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "min-x-size:"
        ],
        "note": "Supported because `min-inline-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `min-x-size:` because x is the sizing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-block",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "py:"
        ],
        "note": "Supported because `padding-block` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `py:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-block-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "py-end:"
        ],
        "note": "Supported because `padding-block-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `py-end:` because y is the spacing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-block-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "py-start:"
        ],
        "note": "Supported because `padding-block-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `py-start:` because y is the spacing-family alias for the logical block axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-inline",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "px:"
        ],
        "note": "Supported because `padding-inline` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `px:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-inline-end",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "px-end:"
        ],
        "note": "Supported because `padding-inline-end` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `px-end:` because x is the spacing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "padding-inline-start",
        "url": "https://www.w3.org/TR/css-logical-1/#propdef-padding-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "px-start:"
        ],
        "note": "Supported because `padding-inline-start` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `px-start:` because x is the spacing-family alias for the logical inline axis; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 25,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 25
  },
  {
    "module": "css-masking-1",
    "rows": [
      {
        "property": "clip",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-clip",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "sr:"
        ],
        "note": "Supported through `sr:` because the useful TeaCSS contract for `clip` is not a broad legacy clipping API; it is the accessibility pattern for visually hidden content that remains available to assistive technology. The utility emits the clipping composition authors actually need, while the coverage row makes clear that support is intentionally scoped. That keeps an otherwise confusing legacy property tied to one reliable, testable use case."
      },
      {
        "property": "clip-path",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-clip-path",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "clip-path:"
        ],
        "note": "Supported because `clip-path` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `clip-path:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "clip-rule",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-clip-rule",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "clip-rule:"
        ],
        "note": "Supported because `clip-rule` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `clip-rule:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `mask` is a shorthand in `css-masking-1` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `mask-border-mode:`, `mask-border-outset:`, `mask-border-repeat:`, `mask-border-slice:`, and `mask-border-source:` when the individual pieces are needed."
      },
      {
        "property": "mask-border",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `mask-border` is a shorthand in `css-masking-1` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `mask-border-mode:`, `mask-border-outset:`, `mask-border-repeat:`, `mask-border-slice:`, and `mask-border-source:` when the individual pieces are needed."
      },
      {
        "property": "mask-border-mode",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-mode",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-mode:"
        ],
        "note": "Supported because `mask-border-mode` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-mode:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-border-outset",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-outset",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-outset:"
        ],
        "note": "Supported because `mask-border-outset` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-outset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-border-repeat",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-repeat",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-repeat:"
        ],
        "note": "Supported because `mask-border-repeat` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-repeat:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-border-slice",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-slice",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-slice:"
        ],
        "note": "Supported because `mask-border-slice` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-slice:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-border-source",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-source",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-source:"
        ],
        "note": "Supported because `mask-border-source` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-source:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-border-width",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-border-width",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-border-width:"
        ],
        "note": "Supported because `mask-border-width` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-border-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-clip",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-clip",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-clip:"
        ],
        "note": "Supported because `mask-clip` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-clip:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-composite",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-composite",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-composite:"
        ],
        "note": "Supported because `mask-composite` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-composite:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-image",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-image",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-image:"
        ],
        "note": "Supported because `mask-image` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-image:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-mode",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-mode",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-mode:"
        ],
        "note": "Supported because `mask-mode` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-mode:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-origin",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-origin",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-origin:"
        ],
        "note": "Supported because `mask-origin` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-origin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-position",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-position",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-position:"
        ],
        "note": "Supported because `mask-position` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-repeat",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-repeat",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-repeat:"
        ],
        "note": "Supported because `mask-repeat` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-repeat:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-size",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-size",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-size:"
        ],
        "note": "Supported because `mask-size` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "mask-type",
        "url": "https://www.w3.org/TR/css-masking-1/#propdef-mask-type",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "mask-type:"
        ],
        "note": "Supported because `mask-type` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `mask-type:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 18,
    "planned": 0,
    "unsupported": 2,
    "pending": 0,
    "total": 20
  },
  {
    "module": "css-multicol-2",
    "rows": [
      {
        "property": "column-count",
        "url": "https://www.w3.org/TR/css-multicol-2/#propdef-column-count",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "column-count:"
        ],
        "note": "Supported because `column-count` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-count:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "column-fill",
        "url": "https://www.w3.org/TR/css-multicol-2/#propdef-column-fill",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "column-fill:"
        ],
        "note": "Supported because `column-fill` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-fill:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "column-height",
        "url": "https://drafts.csswg.org/css-multicol-2/#propdef-column-height",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `column-height` is a newer multicol control without enough stable implementation evidence. TeaCSS keeps the established column count, width, fill, span, and shorthand controls, which are easier to demonstrate and compose. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "column-span",
        "url": "https://www.w3.org/TR/css-multicol-2/#propdef-column-span",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "column-span:"
        ],
        "note": "Supported because `column-span` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-span:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "column-width",
        "url": "https://www.w3.org/TR/css-multicol-2/#propdef-column-width",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "column-width:"
        ],
        "note": "Supported because `column-width` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `column-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "column-wrap",
        "url": "https://drafts.csswg.org/css-multicol-2/#propdef-column-wrap",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `column-wrap` is a newer multicol control without enough stable implementation evidence. TeaCSS keeps the established column count, width, fill, span, and shorthand controls, which are easier to demonstrate and compose. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "columns",
        "url": "https://www.w3.org/TR/css-multicol-2/#propdef-columns",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "columns:"
        ],
        "note": "Supported because `columns` is a common CSS shorthand that authors use as one coherent document and publishing control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `columns:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 2,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-nav-1",
    "rows": [
      {
        "property": "spatial-navigation-action",
        "url": "https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-action",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "spatial-navigation-action:"
        ],
        "note": "Supported because `spatial-navigation-action` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `spatial-navigation-action:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "spatial-navigation-contain",
        "url": "https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-contain",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "spatial-navigation-contain:"
        ],
        "note": "Supported because `spatial-navigation-contain` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `spatial-navigation-contain:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "spatial-navigation-function",
        "url": "https://www.w3.org/TR/css-nav-1/#propdef-spatial-navigation-function",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "spatial-navigation-function:"
        ],
        "note": "Supported because `spatial-navigation-function` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `spatial-navigation-function:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-overflow-3",
    "rows": [
      {
        "property": "overflow",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow:"
        ],
        "note": "Supported because `overflow` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `overflow:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-block",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-block:"
        ],
        "note": "Supported because `overflow-block` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-block:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow-clip-margin",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-margin:"
        ],
        "note": "Supported because `overflow-clip-margin` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-clip-margin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-inline",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-inline:"
        ],
        "note": "Supported because `overflow-inline` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-inline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-x",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow-x",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-x:"
        ],
        "note": "Supported because `overflow-x` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-x:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-y",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-overflow-y",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-y:"
        ],
        "note": "Supported because `overflow-y` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-y:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scroll-behavior",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-scroll-behavior",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scroll-behavior:"
        ],
        "note": "Supported because `scroll-behavior` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-behavior:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scrollbar-gutter",
        "url": "https://www.w3.org/TR/css-overflow-3/#propdef-scrollbar-gutter",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scrollbar-gutter:"
        ],
        "note": "Supported because `scrollbar-gutter` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scrollbar-gutter:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 8,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 8
  },
  {
    "module": "css-overflow-4",
    "rows": [
      {
        "property": "-webkit-line-clamp",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef--webkit-line-clamp",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-clamp:"
        ],
        "note": "Supported as compatibility output for `-webkit-line-clamp` through `line-clamp:` because real line clamping still needs the prefixed WebKit declaration in practical browser targets. TeaCSS keeps the public class modern while documenting the emitted compatibility layer, so authors do not have to memorize vendor-prefixed CSS. The decision is pragmatic rather than ideological: it supports the behavior people can verify today."
      },
      {
        "property": "block-ellipsis",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-block-ellipsis",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-ellipsis:"
        ],
        "note": "Supported because `block-ellipsis` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-ellipsis:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "continue",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-continue",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "continue:"
        ],
        "note": "Supported because `continue` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `continue:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-clamp",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-line-clamp",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-clamp:"
        ],
        "note": "Supported because `line-clamp` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-clamp:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "max-lines",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-max-lines",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "max-lines:"
        ],
        "note": "Supported because `max-lines` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `max-lines:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-block",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-my:"
        ],
        "note": "Supported because `overflow-clip-margin-block` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-my:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-block-end",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mbe:"
        ],
        "note": "Supported because `overflow-clip-margin-block-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mbe:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-block-start",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-block-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mbs:"
        ],
        "note": "Supported because `overflow-clip-margin-block-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mbs:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-bottom",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mb:"
        ],
        "note": "Supported because `overflow-clip-margin-bottom` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mb:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-inline",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mx:"
        ],
        "note": "Supported because `overflow-clip-margin-inline` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mx:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-inline-end",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mie:"
        ],
        "note": "Supported because `overflow-clip-margin-inline-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mie:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-inline-start",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-inline-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mis:"
        ],
        "note": "Supported because `overflow-clip-margin-inline-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-left",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-ml:"
        ],
        "note": "Supported because `overflow-clip-margin-left` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-ml:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-right",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mr:"
        ],
        "note": "Supported because `overflow-clip-margin-right` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-clip-margin-top",
        "url": "https://www.w3.org/TR/css-overflow-4/#propdef-overflow-clip-margin-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-clip-mt:"
        ],
        "note": "Supported because `overflow-clip-margin-top` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `overflow-clip-mt:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 15,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 15
  },
  {
    "module": "css-overflow-5",
    "rows": [
      {
        "property": "scroll-marker-group",
        "url": "https://www.w3.org/TR/css-overflow-5/#propdef-scroll-marker-group",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "scroll-marker-group:"
        ],
        "note": "Supported because `scroll-marker-group` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-marker-group:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "scroll-target-group",
        "url": "https://drafts.csswg.org/css-overflow-5/#propdef-scroll-target-group",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "scroll-target-group:"
        ],
        "note": "Supported because `scroll-target-group` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-target-group:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-overscroll-1",
    "rows": [
      {
        "property": "overscroll-behavior",
        "url": "https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "overscroll-behavior:"
        ],
        "note": "Supported because `overscroll-behavior` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `overscroll-behavior:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "overscroll-behavior-block",
        "url": "https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-block",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "overscroll-behavior-block:"
        ],
        "note": "Supported because `overscroll-behavior-block` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overscroll-behavior-block:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "overscroll-behavior-inline",
        "url": "https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-inline",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "overscroll-behavior-inline:"
        ],
        "note": "Supported because `overscroll-behavior-inline` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overscroll-behavior-inline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "overscroll-behavior-x",
        "url": "https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-x",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "overscroll-behavior-x:"
        ],
        "note": "Supported because `overscroll-behavior-x` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overscroll-behavior-x:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "overscroll-behavior-y",
        "url": "https://www.w3.org/TR/css-overscroll-1/#propdef-overscroll-behavior-y",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "overscroll-behavior-y:"
        ],
        "note": "Supported because `overscroll-behavior-y` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overscroll-behavior-y:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css-page-3",
    "rows": [
      {
        "property": "page",
        "url": "https://www.w3.org/TR/css-page-3/#propdef-page",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "page:"
        ],
        "note": "Supported because `page` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `page:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-page-floats-3",
    "rows": [
      {
        "property": "clear",
        "url": "https://www.w3.org/TR/css-page-floats-3/#propdef-clear",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "clear:"
        ],
        "note": "Supported because `clear` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `clear:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "float",
        "url": "https://www.w3.org/TR/css-page-floats-3/#propdef-float",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "float:"
        ],
        "note": "Supported because `float` is a focused document and publishing control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `float:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It is useful for long-form, paged, or fragmented content where authors need each control to stay explicit because output depends heavily on the formatter. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "float-defer",
        "url": "https://www.w3.org/TR/css-page-floats-3/#propdef-float-defer",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `float-defer` belongs to page-float behavior that depends on advanced paged-media layout engines rather than everyday browser layout. TeaCSS keeps `float:` and `clear:` for stable float behavior, but avoids promising a page-float contract that most authors cannot test in normal Storybook examples."
      },
      {
        "property": "float-offset",
        "url": "https://www.w3.org/TR/css-page-floats-3/#propdef-float-offset",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `float-offset` belongs to page-float behavior that depends on advanced paged-media layout engines rather than everyday browser layout. TeaCSS keeps `float:` and `clear:` for stable float behavior, but avoids promising a page-float contract that most authors cannot test in normal Storybook examples."
      },
      {
        "property": "float-reference",
        "url": "https://www.w3.org/TR/css-page-floats-3/#propdef-float-reference",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `float-reference` belongs to page-float behavior that depends on advanced paged-media layout engines rather than everyday browser layout. TeaCSS keeps `float:` and `clear:` for stable float behavior, but avoids promising a page-float contract that most authors cannot test in normal Storybook examples."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 3,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css-position-3",
    "rows": [
      {
        "property": "bottom",
        "url": "https://www.w3.org/TR/css-position-3/#propdef-bottom",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "bottom:"
        ],
        "note": "Supported because `bottom` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `bottom:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "left",
        "url": "https://www.w3.org/TR/css-position-3/#propdef-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "left:"
        ],
        "note": "Supported because `left` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `left:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "position",
        "url": "https://www.w3.org/TR/css-position-3/#propdef-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "position:"
        ],
        "note": "Supported because `position` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "right",
        "url": "https://www.w3.org/TR/css-position-3/#propdef-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "right:"
        ],
        "note": "Supported because `right` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `right:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "top",
        "url": "https://www.w3.org/TR/css-position-3/#propdef-top",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "top:"
        ],
        "note": "Supported because `top` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `top:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css-position-4",
    "rows": [
      {
        "property": "overlay",
        "url": "https://www.w3.org/TR/css-position-4/#propdef-overlay",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overlay:"
        ],
        "note": "Supported because `overlay` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overlay:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-regions-1",
    "rows": [
      {
        "property": "flow-from",
        "url": "https://www.w3.org/TR/css-regions-1/#propdef-flow-from",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because CSS Regions never became a dependable cross-browser layout primitive. `flow-from` would teach authors to build around a model that modern layout has largely replaced with grid, flexbox, multicol, and fragmentation controls. TeaCSS keeps the row for auditability but does not turn it into public syntax."
      },
      {
        "property": "flow-into",
        "url": "https://www.w3.org/TR/css-regions-1/#propdef-flow-into",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because CSS Regions never became a dependable cross-browser layout primitive. `flow-into` would teach authors to build around a model that modern layout has largely replaced with grid, flexbox, multicol, and fragmentation controls. TeaCSS keeps the row for auditability but does not turn it into public syntax."
      },
      {
        "property": "region-fragment",
        "url": "https://www.w3.org/TR/css-regions-1/#propdef-region-fragment",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because CSS Regions never became a dependable cross-browser layout primitive. `region-fragment` would teach authors to build around a model that modern layout has largely replaced with grid, flexbox, multicol, and fragmentation controls. TeaCSS keeps the row for auditability but does not turn it into public syntax."
      }
    ],
    "supported": 0,
    "planned": 0,
    "unsupported": 3,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-rhythm-1",
    "rows": [
      {
        "property": "block-step",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-block-step",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-step:"
        ],
        "note": "Supported because `block-step` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-step:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "block-step-align",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-step-align:"
        ],
        "note": "Supported because `block-step-align` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-step-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "block-step-insert",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-insert",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-step-insert:"
        ],
        "note": "Supported because `block-step-insert` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-step-insert:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "block-step-round",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-round",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-step-round:"
        ],
        "note": "Supported because `block-step-round` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-step-round:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "block-step-size",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-block-step-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "block-step-size:"
        ],
        "note": "Supported because `block-step-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `block-step-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-height-step",
        "url": "https://www.w3.org/TR/css-rhythm-1/#propdef-line-height-step",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-height-step:"
        ],
        "note": "Supported because `line-height-step` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-height-step:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 6
  },
  {
    "module": "css-round-display-1",
    "rows": [
      {
        "property": "border-boundary",
        "url": "https://www.w3.org/TR/css-round-display-1/#propdef-border-boundary",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-boundary:"
        ],
        "note": "Supported because `border-boundary` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-boundary:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "shape-inside",
        "url": "https://www.w3.org/TR/css-round-display-1/#propdef-shape-inside",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "shape-inside:"
        ],
        "note": "Supported because `shape-inside` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `shape-inside:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-ruby-1",
    "rows": [
      {
        "property": "ruby-align",
        "url": "https://www.w3.org/TR/css-ruby-1/#propdef-ruby-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "ruby-align:"
        ],
        "note": "Supported because `ruby-align` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `ruby-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "ruby-merge",
        "url": "https://www.w3.org/TR/css-ruby-1/#propdef-ruby-merge",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "ruby-merge:"
        ],
        "note": "Supported because `ruby-merge` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `ruby-merge:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "ruby-overhang",
        "url": "https://www.w3.org/TR/css-ruby-1/#propdef-ruby-overhang",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "ruby-overhang:"
        ],
        "note": "Supported because `ruby-overhang` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `ruby-overhang:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "ruby-position",
        "url": "https://www.w3.org/TR/css-ruby-1/#propdef-ruby-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "ruby-position:"
        ],
        "note": "Supported because `ruby-position` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `ruby-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 4,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 4
  },
  {
    "module": "css-scroll-anchoring-1",
    "rows": [
      {
        "property": "overflow-anchor",
        "url": "https://www.w3.org/TR/css-scroll-anchoring-1/#propdef-overflow-anchor",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-anchor:"
        ],
        "note": "Supported because `overflow-anchor` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-anchor:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-scroll-snap-1",
    "rows": [
      {
        "property": "scroll-margin",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-m:"
        ],
        "note": "Supported because `scroll-margin` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-m:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-block",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-my:"
        ],
        "note": "Supported because `scroll-margin-block` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-my:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-block-end",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block-end",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mbe:"
        ],
        "note": "Supported because `scroll-margin-block-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mbe:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-block-start",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-block-start",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mbs:"
        ],
        "note": "Supported because `scroll-margin-block-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mbs:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-bottom",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-bottom",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mb:"
        ],
        "note": "Supported because `scroll-margin-bottom` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mb:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-inline",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mx:"
        ],
        "note": "Supported because `scroll-margin-inline` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-mx:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-inline-end",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline-end",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mie:"
        ],
        "note": "Supported because `scroll-margin-inline-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mie:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-inline-start",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-inline-start",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mis:"
        ],
        "note": "Supported because `scroll-margin-inline-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-left",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-left",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-ml:"
        ],
        "note": "Supported because `scroll-margin-left` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-ml:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-right",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-right",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mr:"
        ],
        "note": "Supported because `scroll-margin-right` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-margin-top",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-margin-top",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-mt:"
        ],
        "note": "Supported because `scroll-margin-top` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-mt:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-p:"
        ],
        "note": "Supported because `scroll-padding` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-p:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-block",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-py:"
        ],
        "note": "Supported because `scroll-padding-block` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-py:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-block-end",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block-end",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pbe:"
        ],
        "note": "Supported because `scroll-padding-block-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pbe:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-block-start",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-block-start",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pbs:"
        ],
        "note": "Supported because `scroll-padding-block-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pbs:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-bottom",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-bottom",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pb:"
        ],
        "note": "Supported because `scroll-padding-bottom` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pb:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-inline",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-px:"
        ],
        "note": "Supported because `scroll-padding-inline` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-px:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-inline-end",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline-end",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pie:"
        ],
        "note": "Supported because `scroll-padding-inline-end` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pie:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-inline-start",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-inline-start",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pis:"
        ],
        "note": "Supported because `scroll-padding-inline-start` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-left",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-left",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pl:"
        ],
        "note": "Supported because `scroll-padding-left` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pl:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-right",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-right",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pr:"
        ],
        "note": "Supported because `scroll-padding-right` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pr:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-padding-top",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-padding-top",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scroll-pt:"
        ],
        "note": "Supported because `scroll-padding-top` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `scroll-pt:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-snap-align",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-align",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "snap-align:"
        ],
        "note": "Supported because `scroll-snap-align` is a common CSS shorthand that authors use as one coherent scrolling and overflow control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `snap-align:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-snap-stop",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-stop",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "snap-stop:"
        ],
        "note": "Supported because `scroll-snap-stop` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `snap-stop:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scroll-snap-type",
        "url": "https://www.w3.org/TR/css-scroll-snap-1/#propdef-scroll-snap-type",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "snap-type:"
        ],
        "note": "Supported because `scroll-snap-type` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `snap-type:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 25,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 25
  },
  {
    "module": "css-scroll-snap-2",
    "rows": [
      {
        "property": "scroll-initial-target",
        "url": "https://drafts.csswg.org/css-scroll-snap-2/#propdef-scroll-initial-target",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "scroll-initial-target:"
        ],
        "note": "Supported because `scroll-initial-target` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-initial-target:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "scroll-start-target",
        "url": "https://www.w3.org/TR/css-scroll-snap-2/#propdef-scroll-start-target",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "scroll-start-target:"
        ],
        "note": "Supported because `scroll-start-target` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-start-target:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-scrollbars-1",
    "rows": [
      {
        "property": "scrollbar-color",
        "url": "https://www.w3.org/TR/css-scrollbars-1/#propdef-scrollbar-color",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scrollbar-color:"
        ],
        "note": "Supported because `scrollbar-color` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scrollbar-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "scrollbar-width",
        "url": "https://www.w3.org/TR/css-scrollbars-1/#propdef-scrollbar-width",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "scrollbar-width:"
        ],
        "note": "Supported because `scrollbar-width` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scrollbar-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-shapes-1",
    "rows": [
      {
        "property": "shape-image-threshold",
        "url": "https://www.w3.org/TR/css-shapes-1/#propdef-shape-image-threshold",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "shape-image-threshold:"
        ],
        "note": "Supported because `shape-image-threshold` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `shape-image-threshold:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "shape-margin",
        "url": "https://www.w3.org/TR/css-shapes-1/#propdef-shape-margin",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "shape-margin:"
        ],
        "note": "Supported because `shape-margin` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `shape-margin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "shape-outside",
        "url": "https://www.w3.org/TR/css-shapes-1/#propdef-shape-outside",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "shape-outside:"
        ],
        "note": "Supported because `shape-outside` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `shape-outside:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-sizing-3",
    "rows": [
      {
        "property": "height",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-height",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "h:"
        ],
        "note": "Supported because `height` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `h:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "max-height",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-max-height",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "max-h:"
        ],
        "note": "Supported because `max-height` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `max-h:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "max-width",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-max-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "max-w:"
        ],
        "note": "Supported because `max-width` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `max-w:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "min-height",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-min-height",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "min-h:"
        ],
        "note": "Supported because `min-height` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `min-h:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "min-width",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-min-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "min-w:"
        ],
        "note": "Supported because `min-width` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `min-w:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "width",
        "url": "https://www.w3.org/TR/css-sizing-3/#propdef-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "w:"
        ],
        "note": "Supported because `width` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `w:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 6,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 6
  },
  {
    "module": "css-sizing-4",
    "rows": [
      {
        "property": "aspect-ratio",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-aspect-ratio",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "aspect-ratio:"
        ],
        "note": "Supported because `aspect-ratio` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `aspect-ratio:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "contain-intrinsic-block-size",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-block-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "contain-intrinsic-block-size:"
        ],
        "note": "Supported because `contain-intrinsic-block-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain-intrinsic-block-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "contain-intrinsic-height",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-height",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "contain-intrinsic-height:"
        ],
        "note": "Supported because `contain-intrinsic-height` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain-intrinsic-height:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "contain-intrinsic-inline-size",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-inline-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "contain-intrinsic-inline-size:"
        ],
        "note": "Supported because `contain-intrinsic-inline-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain-intrinsic-inline-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "contain-intrinsic-size",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "contain-intrinsic-size:"
        ],
        "note": "Supported because `contain-intrinsic-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain-intrinsic-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "contain-intrinsic-width",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-contain-intrinsic-width",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "contain-intrinsic-width:"
        ],
        "note": "Supported because `contain-intrinsic-width` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `contain-intrinsic-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "frame-sizing",
        "url": "https://drafts.csswg.org/css-sizing-4/#propdef-frame-sizing",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `frame-sizing` is still an early sizing proposal and does not yet have the stable mental model that `width:`, `height:`, intrinsic-size, and aspect-ratio utilities already provide. TeaCSS should not add a public sizing class until authors can predict how it interacts with replaced elements and layout containment."
      },
      {
        "property": "min-intrinsic-sizing",
        "url": "https://www.w3.org/TR/css-sizing-4/#propdef-min-intrinsic-sizing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "min-intrinsic-sizing:"
        ],
        "note": "Supported because `min-intrinsic-sizing` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `min-intrinsic-sizing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 7,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 8
  },
  {
    "module": "css-speech-1",
    "rows": [
      {
        "property": "cue",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-cue",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "cue:"
        ],
        "note": "Supported because `cue` is a common CSS shorthand that authors use as one coherent speech and aural-output control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `cue:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "cue-after",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-cue-after",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "cue-after:"
        ],
        "note": "Supported because `cue-after` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `cue-after:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "cue-before",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-cue-before",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "cue-before:"
        ],
        "note": "Supported because `cue-before` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `cue-before:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "pause",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-pause",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "pause:"
        ],
        "note": "Supported because `pause` is a common CSS shorthand that authors use as one coherent speech and aural-output control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `pause:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "pause-after",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-pause-after",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "pause-after:"
        ],
        "note": "Supported because `pause-after` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `pause-after:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "pause-before",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-pause-before",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "pause-before:"
        ],
        "note": "Supported because `pause-before` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `pause-before:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "rest",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-rest",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "rest:"
        ],
        "note": "Supported because `rest` is a common CSS shorthand that authors use as one coherent speech and aural-output control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `rest:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "rest-after",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-rest-after",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "rest-after:"
        ],
        "note": "Supported because `rest-after` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `rest-after:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "rest-before",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-rest-before",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "rest-before:"
        ],
        "note": "Supported because `rest-before` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `rest-before:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "speak",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-speak",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "speak:"
        ],
        "note": "Supported because `speak` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `speak:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "speak-as",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-speak-as",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "speak-as:"
        ],
        "note": "Supported because `speak-as` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `speak-as:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-balance",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-balance",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-balance:"
        ],
        "note": "Supported because `voice-balance` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-balance:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-duration",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-duration",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-duration:"
        ],
        "note": "Supported because `voice-duration` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-duration:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-family",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-family",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-family:"
        ],
        "note": "Supported because `voice-family` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-family:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-pitch",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-pitch",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-pitch:"
        ],
        "note": "Supported because `voice-pitch` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-pitch:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-range",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-range",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-range:"
        ],
        "note": "Supported because `voice-range` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-range:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-rate",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-rate",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-rate:"
        ],
        "note": "Supported because `voice-rate` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-rate:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-stress",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-stress",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-stress:"
        ],
        "note": "Supported because `voice-stress` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-stress:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "voice-volume",
        "url": "https://www.w3.org/TR/css-speech-1/#propdef-voice-volume",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "voice-volume:"
        ],
        "note": "Supported because `voice-volume` is a focused speech and aural-output control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `voice-volume:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It keeps aural CSS visible as a first-class accessibility surface, and the class can be taught as one declaration without inventing a TeaCSS-only abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 19,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 19
  },
  {
    "module": "css-tables-3",
    "rows": [
      {
        "property": "border-collapse",
        "url": "https://www.w3.org/TR/css-tables-3/#propdef-border-collapse",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-collapse:"
        ],
        "note": "Supported because `border-collapse` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-collapse:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "border-spacing",
        "url": "https://www.w3.org/TR/css-tables-3/#propdef-border-spacing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "border-spacing:"
        ],
        "note": "Supported because `border-spacing` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `border-spacing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "caption-side",
        "url": "https://www.w3.org/TR/css-tables-3/#propdef-caption-side",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "caption-side:"
        ],
        "note": "Supported because `caption-side` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `caption-side:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "empty-cells",
        "url": "https://www.w3.org/TR/css-tables-3/#propdef-empty-cells",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "cells-empty:"
        ],
        "note": "Supported because `empty-cells` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `cells-empty:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "table-layout",
        "url": "https://www.w3.org/TR/css-tables-3/#propdef-table-layout",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "table-layout:"
        ],
        "note": "Supported because `table-layout` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `table-layout:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css-template-3",
    "rows": [
      {
        "property": "chains",
        "url": "https://www.w3.org/TR/css-template-3/#chains0",
        "teacss": "unsupported",
        "w3cStatus": "NOTE",
        "syntax": [],
        "note": "Not provided because `chains` comes from the old CSS Template Layout work rather than the modern grid and layout modules TeaCSS supports. Adding it would confuse the layout story with a superseded model, so the coverage page records the W3C entry without promoting it to preset syntax."
      },
      {
        "property": "flow",
        "url": "https://www.w3.org/TR/css-template-3/#flow0",
        "teacss": "unsupported",
        "w3cStatus": "NOTE",
        "syntax": [],
        "note": "Not provided because `flow` comes from the old CSS Template Layout work rather than the modern grid and layout modules TeaCSS supports. Adding it would confuse the layout story with a superseded model, so the coverage page records the W3C entry without promoting it to preset syntax."
      }
    ],
    "supported": 0,
    "planned": 0,
    "unsupported": 2,
    "pending": 0,
    "total": 2
  },
  {
    "module": "css-text-4",
    "rows": [
      {
        "property": "hanging-punctuation",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hanging-punctuation",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hanging-punctuation:"
        ],
        "note": "Supported because `hanging-punctuation` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hanging-punctuation:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphenate-character",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphenate-character",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphenate-character:"
        ],
        "note": "Supported because `hyphenate-character` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphenate-character:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphenate-limit-chars",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-chars",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphenate-limit-chars:"
        ],
        "note": "Supported because `hyphenate-limit-chars` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphenate-limit-chars:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphenate-limit-last",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-last",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphenate-limit-last:"
        ],
        "note": "Supported because `hyphenate-limit-last` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphenate-limit-last:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphenate-limit-lines",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-lines",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphenate-limit-lines:"
        ],
        "note": "Supported because `hyphenate-limit-lines` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphenate-limit-lines:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphenate-limit-zone",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphenate-limit-zone",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphenate-limit-zone:"
        ],
        "note": "Supported because `hyphenate-limit-zone` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphenate-limit-zone:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "hyphens",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-hyphens",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "hyphens:"
        ],
        "note": "Supported because `hyphens` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `hyphens:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "letter-spacing",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-letter-spacing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "letter-spacing:"
        ],
        "note": "Supported because `letter-spacing` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `letter-spacing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-break",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-line-break",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-break:"
        ],
        "note": "Supported because `line-break` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-break:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "line-padding",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-line-padding",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "line-padding:"
        ],
        "note": "Supported because `line-padding` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `line-padding:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "overflow-wrap",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-overflow-wrap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "overflow-wrap:"
        ],
        "note": "Supported because `overflow-wrap` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `overflow-wrap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "tab-size",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-tab-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "tab-size:"
        ],
        "note": "Supported because `tab-size` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `tab-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-align",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-align:"
        ],
        "note": "Supported because `text-align` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-align-all",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-align-all",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-align-all:"
        ],
        "note": "Supported because `text-align-all` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-align-all:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-align-last",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-align-last",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-align-last:"
        ],
        "note": "Supported because `text-align-last` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-align-last:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-autospace",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-autospace",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-autospace:"
        ],
        "note": "Supported because `text-autospace` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-autospace:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-group-align",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-group-align",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-group-align:"
        ],
        "note": "Supported because `text-group-align` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-group-align:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-indent",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-indent",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-indent:"
        ],
        "note": "Supported because `text-indent` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-indent:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-justify",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-justify",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-justify:"
        ],
        "note": "Supported because `text-justify` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-justify:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-spacing",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-spacing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-spacing:"
        ],
        "note": "Supported because `text-spacing` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-spacing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-spacing-trim",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-spacing-trim",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-spacing-trim:"
        ],
        "note": "Supported because `text-spacing-trim` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-spacing-trim:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-transform",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-transform",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-transform:"
        ],
        "note": "Supported because `text-transform` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-transform:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-wrap",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-wrap",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-wrap:"
        ],
        "note": "Supported because `text-wrap` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-wrap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-wrap-mode",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-wrap-mode",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-wrap-mode:"
        ],
        "note": "Supported because `text-wrap-mode` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-wrap-mode:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-wrap-style",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-text-wrap-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-wrap-style:"
        ],
        "note": "Supported because `text-wrap-style` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-wrap-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "white-space",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-white-space",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "white-space:"
        ],
        "note": "Supported because `white-space` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `white-space:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "white-space-collapse",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-white-space-collapse",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "white-space-collapse:"
        ],
        "note": "Supported because `white-space-collapse` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `white-space-collapse:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "white-space-trim",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-white-space-trim",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "white-space-trim:"
        ],
        "note": "Supported because `white-space-trim` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `white-space-trim:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "word-break",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-word-break",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "word-break:"
        ],
        "note": "Supported because `word-break` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `word-break:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "word-space-transform",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-word-space-transform",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "word-space-transform:"
        ],
        "note": "Supported because `word-space-transform` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `word-space-transform:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "word-spacing",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-word-spacing",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "word-spacing:"
        ],
        "note": "Supported because `word-spacing` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `word-spacing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "wrap-after",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-wrap-after",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "wrap-after:"
        ],
        "note": "Supported because `wrap-after` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `wrap-after:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "wrap-before",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-wrap-before",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "wrap-before:"
        ],
        "note": "Supported because `wrap-before` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `wrap-before:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "wrap-inside",
        "url": "https://www.w3.org/TR/css-text-4/#propdef-wrap-inside",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "wrap-inside:"
        ],
        "note": "Supported because `wrap-inside` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `wrap-inside:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 34,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 34
  },
  {
    "module": "css-text-decor-3",
    "rows": [
      {
        "property": "text-decoration",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration",
        "teacss": "unsupported",
        "w3cStatus": "CRD",
        "syntax": [],
        "note": "Not provided because `text-decoration` is a shorthand in `css-text-decor-3` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `decoration-color:`, `decoration-line:`, and `decoration-style:` when the individual pieces are needed."
      },
      {
        "property": "text-decoration-color",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-color",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "decoration-color:"
        ],
        "note": "Supported because `text-decoration-color` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `decoration-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-decoration-line",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-line",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "decoration-line:"
        ],
        "note": "Supported because `text-decoration-line` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `decoration-line:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-decoration-style",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-decoration-style",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "decoration-style:"
        ],
        "note": "Supported because `text-decoration-style` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `decoration-style:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-emphasis",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "text-emphasis:"
        ],
        "note": "Supported because `text-emphasis` is a common CSS shorthand that authors use as one coherent typography and writing-system control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `text-emphasis:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-emphasis-color",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-color",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "emphasis-color:"
        ],
        "note": "Supported because `text-emphasis-color` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `emphasis-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-emphasis-position",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-position",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "emphasis-position:"
        ],
        "note": "Supported because `text-emphasis-position` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `emphasis-position:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-emphasis-style",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-emphasis-style",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "emphasis-style:"
        ],
        "note": "Supported because `text-emphasis-style` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `emphasis-style:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-shadow",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-shadow",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "text-shadow:"
        ],
        "note": "Supported because `text-shadow` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-shadow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "text-underline-position",
        "url": "https://www.w3.org/TR/css-text-decor-3/#propdef-text-underline-position",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "text-underline-position:"
        ],
        "note": "Supported because `text-underline-position` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-underline-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 9,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 10
  },
  {
    "module": "css-text-decor-4",
    "rows": [
      {
        "property": "text-decoration-inset",
        "url": "https://drafts.csswg.org/css-text-decor-4/#propdef-text-decoration-inset",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "text-decoration-inset:"
        ],
        "note": "Supported because `text-decoration-inset` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-inset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "text-decoration-skip",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip:"
        ],
        "note": "Supported because `text-decoration-skip` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-skip-box",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-box",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip-box:"
        ],
        "note": "Supported because `text-decoration-skip-box` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip-box:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-skip-ink",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-ink",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip-ink:"
        ],
        "note": "Supported because `text-decoration-skip-ink` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip-ink:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-skip-inset",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-inset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip-inset:"
        ],
        "note": "Supported because `text-decoration-skip-inset` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip-inset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-skip-self",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-self",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip-self:"
        ],
        "note": "Supported because `text-decoration-skip-self` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip-self:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-skip-spaces",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-skip-spaces",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-decoration-skip-spaces:"
        ],
        "note": "Supported because `text-decoration-skip-spaces` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-decoration-skip-spaces:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-decoration-thickness",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-decoration-thickness",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "decoration-thickness:"
        ],
        "note": "Supported because `text-decoration-thickness` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `decoration-thickness:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-emphasis-skip",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-emphasis-skip",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "text-emphasis-skip:"
        ],
        "note": "Supported because `text-emphasis-skip` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-emphasis-skip:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "text-underline-offset",
        "url": "https://www.w3.org/TR/css-text-decor-4/#propdef-text-underline-offset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "underline-offset:"
        ],
        "note": "Supported because `text-underline-offset` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `underline-offset:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 10,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 10
  },
  {
    "module": "css-transforms-1",
    "rows": [
      {
        "property": "transform",
        "url": "https://www.w3.org/TR/css-transforms-1/#propdef-transform",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "transform:"
        ],
        "note": "Supported because `transform` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transform:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "transform-box",
        "url": "https://www.w3.org/TR/css-transforms-1/#propdef-transform-box",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "transform-box:"
        ],
        "note": "Supported because `transform-box` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transform-box:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      },
      {
        "property": "transform-origin",
        "url": "https://www.w3.org/TR/css-transforms-1/#propdef-transform-origin",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "transform-origin:"
        ],
        "note": "Supported because `transform-origin` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transform-origin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-transforms-2",
    "rows": [
      {
        "property": "backface-visibility",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-backface-visibility",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "backface-vis:"
        ],
        "note": "Supported because `backface-visibility` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `backface-vis:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "perspective",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-perspective",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "perspective:"
        ],
        "note": "Supported because `perspective` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `perspective:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "perspective-origin",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-perspective-origin",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "perspective-origin:"
        ],
        "note": "Supported because `perspective-origin` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `perspective-origin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "rotate",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-rotate",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "rotate:"
        ],
        "note": "Supported because `rotate` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `rotate:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scale",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-scale",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scale:"
        ],
        "note": "Supported because `scale` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scale:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "transform-style",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-transform-style",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transform-style:"
        ],
        "note": "Supported because `transform-style` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transform-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "translate",
        "url": "https://www.w3.org/TR/css-transforms-2/#propdef-translate",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "translate:"
        ],
        "note": "Supported because `translate` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `translate:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 7,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 7
  },
  {
    "module": "css-transitions-1",
    "rows": [
      {
        "property": "transition",
        "url": "https://www.w3.org/TR/css-transitions-1/#propdef-transition",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition"
        ],
        "note": "Supported because `transition` is a common CSS shorthand that authors use as one coherent motion and timeline control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `transition` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "transition-delay",
        "url": "https://www.w3.org/TR/css-transitions-1/#propdef-transition-delay",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition-delay:"
        ],
        "note": "Supported because `transition-delay` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transition-delay:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "transition-duration",
        "url": "https://www.w3.org/TR/css-transitions-1/#propdef-transition-duration",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition-duration:"
        ],
        "note": "Supported because `transition-duration` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transition-duration:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "transition-property",
        "url": "https://www.w3.org/TR/css-transitions-1/#propdef-transition-property",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition-property:"
        ],
        "note": "Supported because `transition-property` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transition-property:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "transition-timing-function",
        "url": "https://www.w3.org/TR/css-transitions-1/#propdef-transition-timing-function",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition-timing:"
        ],
        "note": "Supported because `transition-timing-function` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `transition-timing:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css-transitions-2",
    "rows": [
      {
        "property": "transition-behavior",
        "url": "https://www.w3.org/TR/css-transitions-2/#propdef-transition-behavior",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "transition-behavior:"
        ],
        "note": "Supported because `transition-behavior` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `transition-behavior:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-ui-3",
    "rows": [
      {
        "property": "box-sizing",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-box-sizing",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "box-sizing:"
        ],
        "note": "Supported because `box-sizing` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `box-sizing:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "caret-color",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-caret-color",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "caret-color:"
        ],
        "note": "Supported because `caret-color` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `caret-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "cursor",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-cursor",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "cursor:"
        ],
        "note": "Supported because `cursor` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `cursor:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "outline",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-outline",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "outline:"
        ],
        "note": "Supported because `outline` is a common CSS shorthand that authors use as one coherent user-interface adjustment, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `outline:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "outline-color",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-outline-color",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "outline-color:"
        ],
        "note": "Supported because `outline-color` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `outline-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "outline-offset",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-outline-offset",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "outline-offset:"
        ],
        "note": "Supported because `outline-offset` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `outline-offset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "outline-style",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-outline-style",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "outline-style:"
        ],
        "note": "Supported because `outline-style` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `outline-style:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "outline-width",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-outline-width",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "outline-width:"
        ],
        "note": "Supported because `outline-width` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `outline-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "resize",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-resize",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "resize:"
        ],
        "note": "Supported because `resize` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `resize:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "text-overflow",
        "url": "https://www.w3.org/TR/css-ui-3/#propdef-text-overflow",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "text-overflow:"
        ],
        "note": "Supported because `text-overflow` is a focused scrolling and overflow control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-overflow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes containment, snapping, clamping, or scroll behavior directly, so TeaCSS benefits from a precise token that avoids guessing at the surrounding layout. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      }
    ],
    "supported": 10,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 10
  },
  {
    "module": "css-ui-4",
    "rows": [
      {
        "property": "accent-color",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-accent-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "accent-color:"
        ],
        "note": "Supported because `accent-color` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `accent-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "appearance",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-appearance",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "appearance:"
        ],
        "note": "Supported because `appearance` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `appearance:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "caret",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-caret",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `caret` is a shorthand in `css-ui-4` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `caret-animation:` and `caret-shape:` when the individual pieces are needed."
      },
      {
        "property": "caret-animation",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-caret-animation",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "caret-animation:"
        ],
        "note": "Supported because `caret-animation` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `caret-animation:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "caret-shape",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-caret-shape",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "caret-shape:"
        ],
        "note": "Supported because `caret-shape` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `caret-shape:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "interactivity",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-interactivity",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "interactivity:"
        ],
        "note": "Supported because `interactivity` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `interactivity:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "interest-delay",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-interest-delay",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "interest-delay:"
        ],
        "note": "Supported because `interest-delay` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `interest-delay:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "interest-delay-end",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "interest-delay-end:"
        ],
        "note": "Supported because `interest-delay-end` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `interest-delay-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "interest-delay-start",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-interest-delay-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "interest-delay-start:"
        ],
        "note": "Supported because `interest-delay-start` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `interest-delay-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "nav-down",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-nav-down",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "nav-down:"
        ],
        "note": "Supported because `nav-down` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `nav-down:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "nav-left",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-nav-left",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "nav-left:"
        ],
        "note": "Supported because `nav-left` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `nav-left:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "nav-right",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-nav-right",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "nav-right:"
        ],
        "note": "Supported because `nav-right` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `nav-right:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "nav-up",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-nav-up",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "nav-up:"
        ],
        "note": "Supported because `nav-up` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `nav-up:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "pointer-events",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-pointer-events",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "pointer-events:"
        ],
        "note": "Supported because `pointer-events` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `pointer-events:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "user-select",
        "url": "https://www.w3.org/TR/css-ui-4/#propdef-user-select",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "user-select:"
        ],
        "note": "Supported because `user-select` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `user-select:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "window-drag",
        "url": "https://drafts.csswg.org/css-ui-4/#propdef-window-drag",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "window-drag:"
        ],
        "note": "Supported because `window-drag` is a focused user-interface adjustment with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `window-drag:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects input, browser chrome, or interaction affordances directly, so a focused token is clearer than burying the behavior inside a component-specific recipe. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 15,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 16
  },
  {
    "module": "css-values-5",
    "rows": [
      {
        "property": "interpolate-size",
        "url": "https://www.w3.org/TR/css-values-5/#propdef-interpolate-size",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "interpolate-size:"
        ],
        "note": "Supported because `interpolate-size` is a focused layout and positioning control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `interpolate-size:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes box geometry or placement in a way authors routinely combine with other utilities, so a direct TeaCSS entry keeps cascade and layout intent readable. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-variables-1",
    "rows": [
      {
        "property": "--*",
        "url": "https://www.w3.org/TR/css-variables-1/#propdef-",
        "teacss": "supported",
        "w3cStatus": "CR",
        "syntax": [
          "$name:"
        ],
        "note": "Supported because `--*` custom properties are the extension point that lets TeaCSS themes and runtime values stay explicit. The `$name:` / `$name:value` and `property:$name` forms separate variable definition from variable consumption, so a reader can predict whether a class writes a custom property or reads one. This is core syntax, not convenience sugar, which is why the coverage page treats it as a first-class feature."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-view-transitions-1",
    "rows": [
      {
        "property": "view-transition-name",
        "url": "https://www.w3.org/TR/css-view-transitions-1/#propdef-view-transition-name",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "view-transition-name:"
        ],
        "note": "Supported because `view-transition-name` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-transition-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-view-transitions-2",
    "rows": [
      {
        "property": "view-transition-class",
        "url": "https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-class",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-transition-class:"
        ],
        "note": "Supported because `view-transition-class` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-transition-class:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-transition-group",
        "url": "https://www.w3.org/TR/css-view-transitions-2/#propdef-view-transition-group",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-transition-group:"
        ],
        "note": "Supported because `view-transition-group` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-transition-group:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-transition-scope",
        "url": "https://drafts.csswg.org/css-view-transitions-2/#propdef-view-transition-scope",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "view-transition-scope:"
        ],
        "note": "Supported because `view-transition-scope` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-transition-scope:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 3
  },
  {
    "module": "css-viewport",
    "rows": [
      {
        "property": "zoom",
        "url": "https://drafts.csswg.org/css-viewport/#propdef-zoom",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "zoom:"
        ],
        "note": "Supported with caution because `zoom` still appears in compatibility-oriented interfaces and legacy viewport work. TeaCSS documents it as the explicit `zoom:` property token rather than pretending it is a modern sizing primitive, which helps authors choose `transform:` or sizing utilities when those are the better fit. The coverage row keeps that tradeoff visible instead of hiding it in a silent compatibility bucket."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-will-change-1",
    "rows": [
      {
        "property": "will-change",
        "url": "https://www.w3.org/TR/css-will-change-1/#propdef-will-change",
        "teacss": "supported",
        "w3cStatus": "CRD",
        "syntax": [
          "will-change:"
        ],
        "note": "Supported because `will-change` is a focused rendering and value-resolution control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `will-change:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It influences how the browser resolves or prepares rendering, so documenting the exact emitted declaration matters more than providing a decorative abstraction. Its Candidate Recommendation status gives enough stability for default documentation while still leaving room for examples to clarify browser behavior."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 1
  },
  {
    "module": "css-writing-modes-3",
    "rows": [
      {
        "property": "direction",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-direction",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "direction:"
        ],
        "note": "Supported because `direction` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `direction:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "glyph-orientation-vertical",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-glyph-orientation-vertical",
        "teacss": "unsupported",
        "w3cStatus": "REC",
        "syntax": [],
        "note": "Not provided because `glyph-orientation-vertical` is legacy vertical-text vocabulary whose practical role is covered better by `writing-mode:` and `text-orientation:`. TeaCSS supports the modern writing-mode controls so authors can reason about international text layout without relying on an outdated SVG-era hook."
      },
      {
        "property": "text-combine-upright",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-text-combine-upright",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "text-combine-upright:"
        ],
        "note": "Supported because `text-combine-upright` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-combine-upright:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "text-orientation",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-text-orientation",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "text-orientation:"
        ],
        "note": "Supported because `text-orientation` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `text-orientation:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "unicode-bidi",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-unicode-bidi",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "unicode-bidi:"
        ],
        "note": "Supported because `unicode-bidi` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `unicode-bidi:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      },
      {
        "property": "writing-mode",
        "url": "https://www.w3.org/TR/css-writing-modes-3/#propdef-writing-mode",
        "teacss": "supported",
        "w3cStatus": "REC",
        "syntax": [
          "writing-mode:"
        ],
        "note": "Supported because `writing-mode` is a focused typography and writing-system control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `writing-mode:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It affects real text layout, international writing, or typographic polish, so Storybook can explain the CSS behavior with readable examples instead of hiding it behind a generic text helper. Its W3C status is mature, so the coverage note can focus on the TeaCSS authoring contract rather than warning about spec churn."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 6
  },
  {
    "module": "css2",
    "rows": [
      {
        "property": "page-break-after",
        "url": "https://drafts.csswg.org/css2/#propdef-page-break-after",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `page-break-after` is the legacy page-break alias for the modern `break-after:` property. TeaCSS supports the modern break vocabulary instead, which keeps fragmentation examples aligned with current CSS and avoids two names for the same authoring intent."
      },
      {
        "property": "page-break-before",
        "url": "https://drafts.csswg.org/css2/#propdef-page-break-before",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `page-break-before` is the legacy page-break alias for the modern `break-before:` property. TeaCSS supports the modern break vocabulary instead, which keeps fragmentation examples aligned with current CSS and avoids two names for the same authoring intent."
      },
      {
        "property": "page-break-inside",
        "url": "https://drafts.csswg.org/css2/#propdef-page-break-inside",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `page-break-inside` is the legacy page-break alias for the modern `break-inside:` property. TeaCSS supports the modern break vocabulary instead, which keeps fragmentation examples aligned with current CSS and avoids two names for the same authoring intent."
      },
      {
        "property": "property-name",
        "url": "https://drafts.csswg.org/css2/#propdef-property-name",
        "teacss": "unsupported",
        "w3cStatus": "ED",
        "syntax": [],
        "note": "Not provided because `property-name` appears in the CSS2 index data as a grammar artifact, not as a normal author-facing CSS declaration TeaCSS should emit. Including it would make the coverage table look broader while adding no useful class contract."
      },
      {
        "property": "z-index",
        "url": "https://drafts.csswg.org/css2/#propdef-z-index",
        "teacss": "supported",
        "w3cStatus": "ED",
        "syntax": [
          "z:"
        ],
        "note": "Supported because `z-index` is a focused CSS property control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `z:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It has a focused declaration shape that can be documented and tested without requiring TeaCSS to invent extra semantics around it. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 1,
    "planned": 0,
    "unsupported": 4,
    "pending": 0,
    "total": 5
  },
  {
    "module": "css3-exclusions",
    "rows": [
      {
        "property": "wrap-flow",
        "url": "https://www.w3.org/TR/css3-exclusions/#propdef-wrap-flow",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "wrap-flow:"
        ],
        "note": "Supported because `wrap-flow` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `wrap-flow:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "wrap-through",
        "url": "https://www.w3.org/TR/css3-exclusions/#propdef-wrap-through",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "wrap-through:"
        ],
        "note": "Supported because `wrap-through` is a focused wrapping and exclusion-geometry control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `wrap-through:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes how content flows around a shape or boundary, which is visual but still layout-sensitive; a direct token makes that unusual behavior easier to inspect. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 2,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 2
  },
  {
    "module": "fill-stroke-3",
    "rows": [
      {
        "property": "fill",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "fill-color:"
        ],
        "note": "Supported because `fill` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `fill-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "fill-break",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-break",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-break` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "fill-color",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-color",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided from Fill and Stroke 3 because TeaCSS already uses `fill-color:` as the stable public spelling for the SVG `fill` paint utility. Reusing that same token for the draft `fill-color` longhand would make the class ambiguous, so the existing SVG mapping remains the authoritative behavior."
      },
      {
        "property": "fill-image",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-image",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-image` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "fill-opacity",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-opacity",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "fill-opacity:"
        ],
        "note": "Supported because `fill-opacity` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `fill-opacity:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "fill-origin",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-origin",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-origin` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "fill-position",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-position",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-position` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "fill-repeat",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-repeat",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-repeat` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "fill-rule",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-rule",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "fill-rule:"
        ],
        "note": "Supported because `fill-rule` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `fill-rule:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "fill-size",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-fill-size",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `fill-size` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-color:"
        ],
        "note": "Supported because `stroke` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `stroke-color:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-align",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-align",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-align` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-break",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-break",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-break` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-color",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-color",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided from Fill and Stroke 3 because TeaCSS already uses `stroke-color:` as the stable public spelling for the SVG `stroke` paint utility. Treating the draft `stroke-color` longhand as a separate property would collide with established authoring vocabulary and make generated CSS harder to predict."
      },
      {
        "property": "stroke-dash-corner",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dash-corner",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-dash-corner` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-dash-justify",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dash-justify",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-dash-justify` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-dasharray",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dasharray",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-dasharray:"
        ],
        "note": "Supported because `stroke-dasharray` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-dasharray:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-dashoffset",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-dashoffset",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-dashoffset:"
        ],
        "note": "Supported because `stroke-dashoffset` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-dashoffset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-image",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-image",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-image` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-linecap",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-linecap",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-linecap:"
        ],
        "note": "Supported because `stroke-linecap` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-linecap:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-linejoin",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-linejoin",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-linejoin:"
        ],
        "note": "Supported because `stroke-linejoin` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-linejoin:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-miterlimit",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-miterlimit",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-miterlimit:"
        ],
        "note": "Supported because `stroke-miterlimit` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-miterlimit:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-opacity",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-opacity",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-opacity:"
        ],
        "note": "Supported because `stroke-opacity` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-opacity:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "stroke-origin",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-origin",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-origin` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-position",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-position",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-position` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-repeat",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-repeat",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-repeat` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-size",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-size",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-size` is from the early Fill and Stroke 3 paint-layer model, where image, origin, repeat, break, and stroke-geometry behavior still lacks a dependable browser contract. TeaCSS supports the stable SVG fill and stroke properties, but avoids publishing draft paint-layer longhands that cannot yet be taught with reliable examples. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "stroke-width",
        "url": "https://www.w3.org/TR/fill-stroke-3/#propdef-stroke-width",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "stroke-width:"
        ],
        "note": "Supported because `stroke-width` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `stroke-width:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 11,
    "planned": 0,
    "unsupported": 17,
    "pending": 0,
    "total": 28
  },
  {
    "module": "filter-effects-1",
    "rows": [
      {
        "property": "color-interpolation-filters",
        "url": "https://www.w3.org/TR/filter-effects-1/#propdef-color-interpolation-filters",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "color-interpolation-filters:"
        ],
        "note": "Supported because `color-interpolation-filters` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `color-interpolation-filters:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "filter",
        "url": "https://www.w3.org/TR/filter-effects-1/#propdef-filter",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "filter:"
        ],
        "note": "Supported because `filter` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `filter:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "flood-color",
        "url": "https://www.w3.org/TR/filter-effects-1/#propdef-flood-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "flood-color:"
        ],
        "note": "Supported because `flood-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flood-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "flood-opacity",
        "url": "https://www.w3.org/TR/filter-effects-1/#propdef-flood-opacity",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "flood-opacity:"
        ],
        "note": "Supported because `flood-opacity` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `flood-opacity:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "lighting-color",
        "url": "https://www.w3.org/TR/filter-effects-1/#propdef-lighting-color",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "lighting-color:"
        ],
        "note": "Supported because `lighting-color` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `lighting-color:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 5
  },
  {
    "module": "motion-1",
    "rows": [
      {
        "property": "offset",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset",
        "teacss": "unsupported",
        "w3cStatus": "WD",
        "syntax": [],
        "note": "Not provided because `offset` is a shorthand in `motion-1` whose expansion would hide multiple independent choices behind one class. TeaCSS favors atomic declarations that keep cascade order and generated CSS predictable, especially for model-authored code. Use `offset-anchor:`, `offset-distance:`, `offset-path:`, `offset-position:`, and `offset-rotate:` when the individual pieces are needed."
      },
      {
        "property": "offset-anchor",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset-anchor",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "offset-anchor:"
        ],
        "note": "Supported because `offset-anchor` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `offset-anchor:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "offset-distance",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset-distance",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "offset-distance:"
        ],
        "note": "Supported because `offset-distance` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `offset-distance:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "offset-path",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset-path",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "offset-path:"
        ],
        "note": "Supported because `offset-path` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `offset-path:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "offset-position",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset-position",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "offset-position:"
        ],
        "note": "Supported because `offset-position` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `offset-position:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "offset-rotate",
        "url": "https://www.w3.org/TR/motion-1/#propdef-offset-rotate",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "offset-rotate:"
        ],
        "note": "Supported because `offset-rotate` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `offset-rotate:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 5,
    "planned": 0,
    "unsupported": 1,
    "pending": 0,
    "total": 6
  },
  {
    "module": "scroll-animations-1",
    "rows": [
      {
        "property": "animation-range",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-range:"
        ],
        "note": "Supported because `animation-range` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-range:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-range-end",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-end",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-range-end:"
        ],
        "note": "Supported because `animation-range-end` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-range-end:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "animation-range-start",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-animation-range-start",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "animation-range-start:"
        ],
        "note": "Supported because `animation-range-start` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `animation-range-start:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scroll-timeline",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scroll-timeline:"
        ],
        "note": "Supported because `scroll-timeline` is a common CSS shorthand that authors use as one coherent motion and timeline control, not as an accidental bundle of unrelated declarations. TeaCSS exposes it as `scroll-timeline:` only where that authoring intent is clearer than forcing several separate classes; related longhands remain available when order or override control matters. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scroll-timeline-axis",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-axis",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scroll-timeline-axis:"
        ],
        "note": "Supported because `scroll-timeline-axis` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-timeline-axis:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "scroll-timeline-name",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-scroll-timeline-name",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "scroll-timeline-name:"
        ],
        "note": "Supported because `scroll-timeline-name` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `scroll-timeline-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "timeline-scope",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-timeline-scope",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "timeline-scope:"
        ],
        "note": "Supported because `timeline-scope` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `timeline-scope:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-timeline",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-timeline:"
        ],
        "note": "Supported because `view-timeline` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-timeline:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-timeline-axis",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-axis",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-timeline-axis:"
        ],
        "note": "Supported because `view-timeline-axis` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-timeline-axis:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-timeline-inset",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-inset",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-timeline-inset:"
        ],
        "note": "Supported because `view-timeline-inset` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-timeline-inset:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      },
      {
        "property": "view-timeline-name",
        "url": "https://www.w3.org/TR/scroll-animations-1/#propdef-view-timeline-name",
        "teacss": "supported",
        "w3cStatus": "WD",
        "syntax": [
          "view-timeline-name:"
        ],
        "note": "Supported because `view-timeline-name` is a focused motion and timeline control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS keeps the W3C spelling as `view-timeline-name:`, so the class reads like the emitted declaration and remains easy for both users and models to predict. It belongs to the motion vocabulary authors compose deliberately, where a named atomic class is easier to audit than a bundled animation preset. The indexed W3C status is WD; TeaCSS includes it because the rule is already implemented, the emitted declaration is clear, and Storybook can show the project contract directly."
      }
    ],
    "supported": 11,
    "planned": 0,
    "unsupported": 0,
    "pending": 0,
    "total": 11
  },
  {
    "module": "svg-markers",
    "rows": [
      {
        "property": "marker",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `marker` is part of early SVG marker work beyond the stable start, mid, and end marker hooks TeaCSS exposes. The omitted marker features require more SVG-specific rendering behavior than presetStandard should teach as general CSS vocabulary. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "marker-end",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerEndProperty",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "svg-marker-end:"
        ],
        "note": "Supported because `marker-end` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `svg-marker-end:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "marker-knockout-left",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerKnockoutLeftProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `marker-knockout-left` is part of early SVG marker work beyond the stable start, mid, and end marker hooks TeaCSS exposes. The omitted marker features require more SVG-specific rendering behavior than presetStandard should teach as general CSS vocabulary. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "marker-knockout-right",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerKnockoutRightProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `marker-knockout-right` is part of early SVG marker work beyond the stable start, mid, and end marker hooks TeaCSS exposes. The omitted marker features require more SVG-specific rendering behavior than presetStandard should teach as general CSS vocabulary. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "marker-mid",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerMidProperty",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "svg-marker-mid:"
        ],
        "note": "Supported because `marker-mid` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `svg-marker-mid:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      },
      {
        "property": "marker-pattern",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerPatternProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `marker-pattern` is part of early SVG marker work beyond the stable start, mid, and end marker hooks TeaCSS exposes. The omitted marker features require more SVG-specific rendering behavior than presetStandard should teach as general CSS vocabulary. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "marker-segment",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerSegmentProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `marker-segment` is part of early SVG marker work beyond the stable start, mid, and end marker hooks TeaCSS exposes. The omitted marker features require more SVG-specific rendering behavior than presetStandard should teach as general CSS vocabulary. At this early stage, publishing a token would turn a moving design hook into API surface before authors can reliably test it."
      },
      {
        "property": "marker-start",
        "url": "https://www.w3.org/TR/svg-markers/#MarkerStartProperty",
        "teacss": "supported",
        "w3cStatus": "FPWD",
        "syntax": [
          "svg-marker-start:"
        ],
        "note": "Supported because `marker-start` is a focused paint and visual-rendering control with an implemented TeaCSS rule, not just a name copied from the W3C index. TeaCSS exposes it as `svg-marker-start:` because that is the established project vocabulary for this area; the coverage row keeps the W3C property visible so the alias remains auditable. It changes a visible rendering surface, so Storybook can place the token, emitted declaration, and rendered effect next to each other without relying on hidden setup. The indexed W3C status is early; TeaCSS support here is limited to the documented rule and should not be read as a claim that the whole module is finalized."
      }
    ],
    "supported": 3,
    "planned": 0,
    "unsupported": 5,
    "pending": 0,
    "total": 8
  },
  {
    "module": "svg-strokes",
    "rows": [
      {
        "property": "stroke-alignment",
        "url": "https://www.w3.org/TR/svg-strokes/#StrokeAlignmentProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-alignment` is early SVG stroke-geometry work with too little interoperable behavior for a default TeaCSS token. TeaCSS keeps stable stroke paint, width, cap, join, dasharray, and dashoffset utilities, which cover the dependable SVG stroke surface authors can inspect today."
      },
      {
        "property": "stroke-dashadjust",
        "url": "https://www.w3.org/TR/svg-strokes/#StrokeDashadjustProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-dashadjust` is early SVG stroke-geometry work with too little interoperable behavior for a default TeaCSS token. TeaCSS keeps stable stroke paint, width, cap, join, dasharray, and dashoffset utilities, which cover the dependable SVG stroke surface authors can inspect today."
      },
      {
        "property": "stroke-dashcorner",
        "url": "https://www.w3.org/TR/svg-strokes/#StrokeDashcornerProperty",
        "teacss": "unsupported",
        "w3cStatus": "FPWD",
        "syntax": [],
        "note": "Not provided because `stroke-dashcorner` is early SVG stroke-geometry work with too little interoperable behavior for a default TeaCSS token. TeaCSS keeps stable stroke paint, width, cap, join, dasharray, and dashoffset utilities, which cover the dependable SVG stroke surface authors can inspect today."
      }
    ],
    "supported": 0,
    "planned": 0,
    "unsupported": 3,
    "pending": 0,
    "total": 3
  }
] as const satisfies readonly W3cPropertyCoverageGroup[];
