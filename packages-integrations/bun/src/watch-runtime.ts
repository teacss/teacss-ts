import type { BuildConfig, BunPlugin } from "bun";

export function buildConfigForWatch(buildConfig: BuildConfig, plugins: BunPlugin[], bunVersion = Bun.version): BuildConfig {
  const compatibleBuildConfig = { ...buildConfig };
  delete compatibleBuildConfig.metafile;
  if (Bun.semver.satisfies(bunVersion, ">=1.3.6")) compatibleBuildConfig.metafile = true;
  return { ...compatibleBuildConfig, plugins };
}
