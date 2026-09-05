// picomatch patterns, used with rollup's createFilter
export const defaultPipelineExclude = [/\.(css|postcss|sass|scss|less|stylus|styl)($|\?)/];
export const defaultPipelineInclude = [/\.(vue|svelte|[jt]sx|vine\.ts|mdx?|astro|elm|php|phtml|marko|html)($|\?)/];

// micromatch patterns, used in postcss plugin
export const defaultFilesystemGlobs = ["**/*.{html,js,ts,jsx,tsx,vue,svelte,astro,elm,php,phtml,mdx,md,marko}"];
