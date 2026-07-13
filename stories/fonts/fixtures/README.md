# Storybook font fixtures

These small fonts make the advanced `standard/fonts` stories reproducible instead of depending on locally installed faces.

- `NotoSans-Synthesis-subset.ttf` is a static 400-weight subset of Google Fonts' Noto Sans variable font. It intentionally has no bold, italic, or small-cap face.
- `NotoSans-Italic-SRB-subset.ttf` is a static 400-weight italic subset of Google Fonts' Noto Sans. It retains the Russian and Serbian `locl` forms for `бгдпт`.
- `NotoEmoji-Regular_subset.ttf` is the monochrome variation-sequence subset used by Web Platform Tests. `NotoColorEmoji-Regular_subset.ttf` is reduced further to the two code points used here while retaining its COLR data.
- `COLR-palettes-test-font.ttf` is reduced from the Web Platform Tests palette font to `A`–`H` while retaining its COLR/CPAL palettes.

The Noto Sans subsets were produced with HarfBuzz `hb-subset` and are redistributed under `licenses/NotoSans-OFL.txt`. The emoji subsets are redistributed under `licenses/NotoEmoji-OFL.txt`. The Web Platform Tests source and COLR fixture are covered by `licenses/WPT-LICENSE.md`. Storybook publishes those notices at `/font-fixture-licenses/` with every static docs build.

Pinned upstream sources:

- Noto Sans regular and italic: Google Fonts commit `ec0464b978de222073645d6d3366f3fdf03376d8`, directory `ofl/notosans`.
- Emoji subsets: WPT commit `294c2a7be4dcccd13a998042b97c5acbc4e8e95b`, directory `css/css-fonts/resources/vs`.
- COLR palette fixture: WPT commit `24717347c73c19da4a8d3b21804fdc359529d122`, file `css/css-fonts/resources/COLR-palettes-test-font.ttf`.

The checked-in binary SHA-256 values are `8833957bbf7c2589c0f71ee8e2a406dd29db90a959e1a6460695a5158dbf9852` (synthesis), `ef11881d87fef3273613fc82ff9009986e0448bbec8e747638f46721bddbe598` (SRB), `d8c1ad0afd04a5a5534b87bb8baca4ac26483ed1e211b67b218836e9a6c9cade` (monochrome emoji), `d3c037b39b84f3eca7c838651c9a7e49aef6a6dc45d1b08f91d702723ec2bd82` (color emoji), and `63dc8fca1f664708c7385aa37a75a2f6f405b1ed760fb393f6d67737b27d8d4b` (COLR palette).
