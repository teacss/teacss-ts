import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export async function syncGeneratedManifest({ manifest, manifestPath, missingMessage, serialized, staleMessage, write }) {
  if (write) {
    await mkdir(dirname(manifestPath), { recursive: true });
    await writeFile(manifestPath, serialized);
    return { manifest, mode: "write" };
  }

  let current;
  try {
    current = await readFile(manifestPath, "utf8");
  } catch (error) {
    if (error?.code === "ENOENT") throw new Error(missingMessage);
    throw error;
  }
  if (current !== serialized) throw new Error(staleMessage);
  return { manifest, mode: "validate" };
}
