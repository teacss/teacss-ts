import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import { type API, addons } from "storybook/manager-api";
import { create, type ThemeVars } from "storybook/theming";

type StorybookGlobals = {
  theme?: unknown;
};

type GlobalsUpdatedPayload = {
  globals?: StorybookGlobals;
  userGlobals?: StorybookGlobals;
};

const fonts = {
  base: '-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  code: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
};

// The manager has its own document; mirror TeaCSS's ink/gray palettes here.
const managerThemes = {
  light: create({
    base: "light",
    brandTitle: "css.teasim.com",
    brandImage: "https://css-buckets.teasim.com/logos/teacss-logo-color-light.webp",
    colorPrimary: "#202020",
    colorSecondary: "#202020",
    appBg: "#fcfcfc",
    appContentBg: "#fcfcfc",
    appHoverBg: "#efefef",
    appPreviewBg: "#fcfcfc",
    appBorderColor: "#d9d9d9",
    appBorderRadius: 4,
    fontBase: fonts.base,
    fontCode: fonts.code,
    textColor: "#202020",
    textInverseColor: "#fcfcfc",
    textMutedColor: "#646464",
    barTextColor: "#646464",
    barHoverColor: "#202020",
    barSelectedColor: "#202020",
    barBg: "#fcfcfc",
    buttonBg: "#fcfcfc",
    buttonBorder: "#cecece",
    booleanBg: "#f9f9f9",
    booleanSelectedBg: "#efefef",
    inputBg: "#fcfcfc",
    inputBorder: "#cecece",
    inputBorderRadius: 4,
    inputTextColor: "#202020",
  }),
  dark: create({
    base: "dark",
    brandTitle: "css.teasim.com",
    brandImage: "https://css-buckets.teasim.com/logos/teacss-logo-color-dark.webp",
    colorPrimary: "#eeeeee",
    colorSecondary: "#eeeeee",
    appBg: "#111111",
    appContentBg: "#191919",
    appHoverBg: "#222222",
    appPreviewBg: "#111111",
    appBorderColor: "#3a3a3a",
    appBorderRadius: 4,
    fontBase: fonts.base,
    fontCode: fonts.code,
    textColor: "#eeeeee",
    textInverseColor: "#111111",
    textMutedColor: "#b4b4b4",
    barTextColor: "#b4b4b4",
    barHoverColor: "#eeeeee",
    barSelectedColor: "#eeeeee",
    barBg: "#111111",
    buttonBg: "#191919",
    buttonBorder: "#606060",
    booleanBg: "#191919",
    booleanSelectedBg: "#2a2a2a",
    inputBg: "#191919",
    inputBorder: "#606060",
    inputBorderRadius: 4,
    inputTextColor: "#eeeeee",
  }),
} satisfies Record<"light" | "dark", ThemeVars>;

const updateDocumentTitle = () => {
  const title = document.title;
  const nextTitle = title === "Storybook" || title === "css.teasim.com - Storybook" ? "css.teasim.com" : title.replace(/ ⋅ Storybook$/, " · css.teasim.com");

  if (title !== nextTitle) document.title = nextTitle;
};

new MutationObserver(updateDocumentTitle).observe(document.head, {
  childList: true,
  characterData: true,
  subtree: true,
});
updateDocumentTitle();

const syncManagerTheme = (globals?: StorybookGlobals) => {
  const appearance = globals?.theme === "dark" ? "dark" : "light";
  const theme = managerThemes[appearance];
  document.documentElement.setAttribute("data-css-appearance", appearance);
  document.documentElement.style.setProperty("--teacss-manager-hover-bg", theme.appHoverBg);
  addons.setConfig({
    layout: {
      navSize: 220,
      showPanel: false,
    },
    layoutCustomisations: {
      showPanel: () => false,
    },
    toolbar: {
      addons: { hidden: true },
      "storybook/themes/theme-switcher": { hidden: true },
    },
    theme,
  });
};

syncManagerTheme();

addons.register("teacss/manager-theme", (api: API) => {
  syncManagerTheme(api.getUserGlobals());

  api.on(GLOBALS_UPDATED, (payload?: GlobalsUpdatedPayload) => {
    syncManagerTheme(payload?.userGlobals ?? payload?.globals ?? api.getUserGlobals());
  });
});
