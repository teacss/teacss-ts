import { loadIcon } from "@iconify/utils";
import { createCDNLoader } from "./cdn";
import { combineLoaders, createCDNFetchLoader, createPresetIcons } from "./core";

export * from "./core";

export const presetIcons = createPresetIcons(async (options) => {
  const loaders = [loadIcon];
  const fetcher = options?.customFetch;
  const cdn = options?.cdn;
  if (fetcher && cdn) loaders.push(createCDNFetchLoader(fetcher, cdn));
  else if (cdn) loaders.push(await createCDNLoader(cdn));
  return combineLoaders(loaders);
});

export default presetIcons;
