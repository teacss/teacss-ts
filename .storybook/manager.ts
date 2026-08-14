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

const managerThemes = {
  light: create({
    base: "light",
    brandTitle: "css.teasim.com",
    colorPrimary: "#0f766e",
    colorSecondary: "#0f766e",
    appBg: "#ffffff",
    appContentBg: "#ffffff",
    appHoverBg: "#f6f6f7",
    appPreviewBg: "#ffffff",
    appBorderColor: "#e4e4e7",
    appBorderRadius: 4,
    fontBase: fonts.base,
    fontCode: fonts.code,
    textColor: "#18181b",
    textInverseColor: "#ffffff",
    textMutedColor: "#71717a",
    barTextColor: "#52525b",
    barHoverColor: "#18181b",
    barSelectedColor: "#0f766e",
    barBg: "#ffffff",
    buttonBg: "#ffffff",
    buttonBorder: "#d4d4d8",
    booleanBg: "#f4f4f5",
    booleanSelectedBg: "#ccfbf1",
    inputBg: "#ffffff",
    inputBorder: "#d4d4d8",
    inputBorderRadius: 4,
    inputTextColor: "#18181b",
  }),
  dark: create({
    base: "dark",
    brandTitle: "css.teasim.com",
    colorPrimary: "#5eead4",
    colorSecondary: "#5eead4",
    appBg: "#0a0a0b",
    appContentBg: "#111113",
    appHoverBg: "#18181b",
    appPreviewBg: "#0a0a0b",
    appBorderColor: "#27272a",
    appBorderRadius: 4,
    fontBase: fonts.base,
    fontCode: fonts.code,
    textColor: "#ededee",
    textInverseColor: "#0a0a0b",
    textMutedColor: "#a1a1aa",
    barTextColor: "#d4d4d8",
    barHoverColor: "#f4f4f5",
    barSelectedColor: "#5eead4",
    barBg: "#0a0a0b",
    buttonBg: "#18181b",
    buttonBorder: "#3f3f46",
    booleanBg: "#18181b",
    booleanSelectedBg: "#134e4a",
    inputBg: "#18181b",
    inputBorder: "#3f3f46",
    inputBorderRadius: 4,
    inputTextColor: "#ededee",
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

const resolveTheme = (globals?: StorybookGlobals): ThemeVars => (globals?.theme === "dark" ? managerThemes.dark : managerThemes.light);

const syncManagerTheme = (globals?: StorybookGlobals) => {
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
    },
    theme: resolveTheme(globals),
  });
};

syncManagerTheme();

addons.register("teacss/manager-theme", (api: API) => {
  syncManagerTheme(api.getUserGlobals());

  api.on(GLOBALS_UPDATED, (payload?: GlobalsUpdatedPayload) => {
    syncManagerTheme(payload?.userGlobals ?? payload?.globals ?? api.getUserGlobals());
  });
});
