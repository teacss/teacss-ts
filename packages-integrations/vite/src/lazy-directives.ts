import { cssIdRE, type SourceCodeTransformer } from "@teacss/core";

type LoadDirectivesTransformer = () => Promise<SourceCodeTransformer>;

function hasDirectiveSyntax(code: string): boolean {
  return code.includes("@apply") || code.includes("--at-apply") || code.includes("@screen") || code.includes("theme(") || code.includes("icon(");
}

const loadDirectivesTransformer: LoadDirectivesTransformer = async () => {
  const { default: transformerDirectives } = await import("@teacss/directives");
  return transformerDirectives();
};

/** Keep the optional CSS directives parser off the Vite startup path. */
export function createLazyDirectivesTransformer(load: LoadDirectivesTransformer = loadDirectivesTransformer): SourceCodeTransformer {
  let transformerPromise: Promise<SourceCodeTransformer> | undefined;

  return {
    name: "@teacss/directives",
    idFilter: (id) => cssIdRE.test(id),
    async transform(code, id, context) {
      if (!hasDirectiveSyntax(code.original)) return;
      const transformer = await (transformerPromise ??= load());
      return await transformer.transform?.(code, id, context);
    },
  };
}
