import { createContext, useContext } from "react";

export type SiteGlobals = {
  theme?: unknown;
  primary?: unknown;
  neutral?: unknown;
};

export type SiteContextValue = {
  name: string;
  navigate?: (storyId: string) => void;
  globals?: SiteGlobals;
};

export const SiteContext = createContext<SiteContextValue | null>(null);

export function useSiteContext() {
  return useContext(SiteContext);
}
