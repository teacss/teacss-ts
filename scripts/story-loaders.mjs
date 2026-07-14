export async function loadedStoryContext(story, args = {}) {
  const context = { args, globals: {}, loaded: {}, parameters: {} };
  for (const loader of story.loaders ?? []) {
    const loaded = await loader(context);
    if (loaded != null) context.loaded = { ...context.loaded, ...loaded };
  }
  return context;
}
