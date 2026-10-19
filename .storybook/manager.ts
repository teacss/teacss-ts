import { House, Moon, Sun } from "lucide-react";
import { createElement } from "react";
import { Button } from "storybook/internal/components";
import { GLOBALS_UPDATED } from "storybook/internal/core-events";
import { type API, addons, type HashEntry, types, useGlobals, useStorybookApi } from "storybook/manager-api";
import { create, type ThemeVars } from "storybook/theming";
import { colors } from "../packages-presets/preset-standard/src/themes/colors";
import { modes } from "../packages-presets/preset-standard/src/themes/modes";
import { fontFamily } from "../packages-presets/preset-standard/src/themes/typography";

type StorybookGlobals = {
  theme?: unknown;
};

type GlobalsUpdatedPayload = {
  globals?: StorybookGlobals;
  userGlobals?: StorybookGlobals;
};

const renderSidebarLabel = (item: HashEntry) => (item.type === "root" ? createElement("span", { style: { fontSize: 12, fontWeight: 600, letterSpacing: 0, textTransform: "none" } }, item.name) : item.name);

const IntroductionLink = () => {
  const api = useStorybookApi();

  return createElement(
    Button,
    {
      ariaLabel: "Go to TeaCSS introduction",
      tooltip: "TeaCSS introduction",
      variant: "ghost",
      padding: "small",
      onClick: () => api.selectStory("concepts-introduce--introduce-story"),
    },
    createElement(House, { size: 14, "aria-hidden": true }),
  );
};

const AppearanceToggle = () => {
  const [{ theme }, updateGlobals] = useGlobals();
  const isDark = theme === "dark";
  const nextAppearance = isDark ? "light" : "dark";

  return createElement(
    Button,
    {
      ariaLabel: `Switch to ${nextAppearance} appearance`,
      variant: "ghost",
      padding: "small",
      onClick: () => updateGlobals({ theme: nextAppearance }),
    },
    createElement(isDark ? Moon : Sun, { size: 14, "aria-hidden": true }),
  );
};

// The manager has its own document; mirror TeaCSS's ink/gray palettes here.
const managerThemes = {
  light: create({
    base: "light",
    brandTitle: "TeaCSS",
    brandImage: "https://css-buckets.teasim.com/logos/teacss-logo-color-light.webp",
    colorPrimary: "#202020",
    colorSecondary: "#202020",
    appBg: "#f9f9f9",
    appContentBg: "#fcfcfc",
    appHoverBg: "#f0f0f0",
    appPreviewBg: "#fcfcfc",
    appBorderColor: "#d9d9d9",
    appBorderRadius: 0,
    fontBase: fontFamily.sans,
    fontCode: fontFamily.mono,
    textColor: "#202020",
    textInverseColor: "#fcfcfc",
    textMutedColor: "#646464",
    barTextColor: "#646464",
    barHoverColor: "#202020",
    barSelectedColor: "#202020",
    barBg: "#f9f9f9",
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
    brandTitle: "TeaCSS",
    brandImage: "https://css-buckets.teasim.com/logos/teacss-logo-color-dark.webp",
    colorPrimary: "#eeeeee",
    colorSecondary: "#eeeeee",
    appBg: "#191919",
    appContentBg: "#111111",
    appHoverBg: "#2a2a2a",
    appPreviewBg: "#111111",
    appBorderColor: "#3a3a3a",
    appBorderRadius: 0,
    fontBase: fontFamily.sans,
    fontCode: fontFamily.mono,
    textColor: "#eeeeee",
    textInverseColor: "#111111",
    textMutedColor: "#b4b4b4",
    barTextColor: "#b4b4b4",
    barHoverColor: "#eeeeee",
    barSelectedColor: "#eeeeee",
    barBg: "#191919",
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

let managerApi: API | undefined;

const syncManagerTheme = (globals?: StorybookGlobals) => {
  const appearance = globals?.theme === "dark" ? "dark" : "light";
  const theme = managerThemes[appearance];
  document.documentElement.setAttribute("data-css-appearance", appearance);
  document.documentElement.style.setProperty("--teacss-manager-hover-bg", theme.appHoverBg);
  document.documentElement.style.setProperty("--teacss-manager-pressed-bg", appearance === "dark" ? "#313131" : "#e8e8e8");
  document.documentElement.style.setProperty("--teacss-manager-focus", appearance === "dark" ? "#b4b4b4" : "#646464");
  document.documentElement.style.setProperty("--teacss-manager-sunken", theme.barBg);
  const neutral = appearance === "dark" ? modes.dark.colors.gray : colors.gray;
  document.documentElement.style.setProperty("--teacss-manager-menu-fill", neutral["100"]);
  document.documentElement.style.setProperty("--teacss-manager-menu-border", neutral["500"]);
  document.documentElement.style.setProperty("--teacss-manager-menu-text", neutral["950"]);
  // setConfig re-emits the initial layout, including showPanel: false.
  if (managerApi) managerApi.setOptions({ theme });
  else addons.setConfig({ theme });
};

addons.setConfig({
  layout: {
    navSize: 220,
    showPanel: false,
  },
  layoutCustomisations: {
    showPanel: (state, defaultValue) => {
      const capability = managerApi?.getParameters(state.storyId ?? "", "teacssLearning");
      return capability?.controls || capability?.code || capability?.interactions ? defaultValue : false;
    },
  },
  toolbar: {
    addons: { hidden: false },
    "storybook/themes/theme-switcher": { hidden: true },
  },
  sidebar: {
    showRoots: true,
    collapsedRoots: [],
    renderLabel: renderSidebarLabel,
  },
});
syncManagerTheme();

addons.register("teacss/manager-theme", (api: API) => {
  managerApi = api;
  addons.add("teacss/introduction", {
    title: "Introduction",
    type: types.TOOL,
    match: ({ viewMode, tabId }) => (viewMode === "story" || viewMode === "docs") && !tabId,
    render: IntroductionLink,
  });

  addons.add("teacss/appearance-toggle", {
    title: "Appearance",
    type: types.TOOL,
    match: ({ viewMode, tabId }) => (viewMode === "story" || viewMode === "docs") && !tabId,
    render: AppearanceToggle,
  });

  syncManagerTheme(api.getUserGlobals());

  api.on(GLOBALS_UPDATED, (payload?: GlobalsUpdatedPayload) => {
    syncManagerTheme(payload?.userGlobals ?? payload?.globals ?? api.getUserGlobals());
  });
});
