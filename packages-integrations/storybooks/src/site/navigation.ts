export const siteSections = [
  { id: "concepts", title: "Concepts", purpose: "Learn the language", storyId: "concepts-introduce--introduce-story", description: "Understand the syntax, set up a project, and make TeaCSS part of your workflow." },
  { id: "standard", title: "Standard", purpose: "Find the right utility", storyId: "standard-sizing--width", description: "Explore CSS properties through working examples and the complete token reference." },
  { id: "official", title: "Official", purpose: "Compose an interface", storyId: "official-components--card", description: "Inspect reusable structures, compare their variations, and copy the markup." },
  { id: "icons", title: "Icons", purpose: "Find a visual language", storyId: "icons-lucide--lucide", description: "Search the bundled collections and copy an icon class directly into your project." },
] as const;

export function sectionForTitle(title: string) {
  return siteSections.find((section) => section.id === title.split("/")[0]);
}

export const conceptReadingOrder = [
  { id: "concepts-introduce--introduce-story", title: "introduce" },
  { id: "concepts-syntax--syntax", title: "syntax" },
  { id: "concepts-palette--palette", title: "palette" },
  { id: "concepts-density--density", title: "density" },
  { id: "concepts-report--report", title: "report" },
  { id: "concepts-coverage--coverage", title: "coverage" },
  { id: "concepts-installation--installation", title: "installation" },
  { id: "concepts-editors--editors", title: "editors" },
  { id: "concepts-classes--classes-story", title: "classes" },
] as const;
