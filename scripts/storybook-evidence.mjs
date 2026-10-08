import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";

function files(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? files(`${directory}/${entry.name}`) : [`${directory}/${entry.name}`]));
}
export function storybookSourceHash() {
  const paths = [...files("stories"), ...files("packages-integrations/storybooks/src"), ...files(".storybook")].filter((path) => /\.(?:tsx?|css|json)$/.test(path) && !path.includes(".test.") && !path.includes("coverage.generated") && !path.includes("acceptance.json")).sort();
  const hash = createHash("sha256");
  for (const path of paths) {
    hash.update(path);
    hash.update(readFileSync(path));
  }
  return hash.digest("hex");
}
