export async function loadedStoryContext(story, args = {}) {
  const context = { args, globals: {}, loaded: {}, parameters: {} };
  for (const loader of story.loaders ?? []) {
    const loaded = await loader(context);
    if (loaded != null) context.loaded = { ...context.loaded, ...loaded };
  }
  return context;
}

export function htmlBeforeGeneratedTokenReference(html) {
  const marker = html.indexOf('data-token-reference="collapsed"');
  if (marker === -1) return html;

  const referenceStart = html.lastIndexOf("<details", marker);
  return referenceStart === -1 ? html : html.slice(0, referenceStart);
}
