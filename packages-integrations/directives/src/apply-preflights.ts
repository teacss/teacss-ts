import { clone, createGenerator, type Preflight, type StringifiedUtil, type TeacssGenerator, toArray } from "@teacss/core";
import { globalizeModuleContext } from "./css-modules";

// Match Core's extension boundary: custom prototypes are supported, ambient
// Object/Array/Function prototype fields are not configuration.
function preflightValue<Value>(source: object, key: PropertyKey): Value | undefined {
  let owner: object | null = source;
  while (owner !== null && owner !== Object.prototype && owner !== Array.prototype && owner !== Function.prototype) {
    if (Object.hasOwn(owner, key)) return Reflect.get(source, key) as Value;
    owner = Object.getPrototypeOf(owner);
  }
}

/** Carry dependency-sensitive preflights with the stylesheet that inlined the utilities. */
export async function generateApplyPreflights<Theme extends object>(generator: TeacssGenerator<Theme>, generated: readonly StringifiedUtil<Theme>[], filename?: string): Promise<string> {
  if (!generated.length) return "";

  // A Rust-backed generator exposes `config.preflights` only after its TypeScript
  // fallback exists (v02.9 §8.10); the TS generator has no such member.
  await (generator as unknown as { [key: symbol]: (() => Promise<unknown>) | undefined })[Symbol.for("@teacss/engine/materialize")]?.();
  const config = generator.config;
  const preflights: Preflight[] = [];
  const assertCurrent = () => {
    if (generator.config !== config) throw new Error("[@teacss] Configuration changed while generating @apply dependencies; retry the stylesheet transform.");
  };

  for (const preflight of toArray(config.preflights)) {
    const getCSS = preflightValue<Preflight<Theme>["getCSS"]>(preflight, "getCSS");
    if (!getCSS) continue;
    const empty = await Reflect.apply(getCSS, preflight, [{ generator, generated: [], theme: config.theme }]);
    assertCurrent();
    const used = await Reflect.apply(getCSS, preflight, [{ generator, generated: clone(generated), theme: config.theme }]);
    assertCurrent();
    // Static resets and full theme output are already owned by the entry.
    if (used && used !== empty) preflights.push({ layer: preflightValue<string>(preflight, "layer"), getCSS: () => used });
  }
  if (!preflights.length) return "";

  // Reuse Core's layer materialization without matching more utility selectors
  // or changing the live generator's configuration and incremental state.
  const output = await createGenerator(
    {
      layers: config.layers,
      sortLayers: config.sortLayers,
      outputToCssLayers: config.outputToCssLayers,
      preflights,
    },
    { engine: "ts" },
  );
  const result = await output.generate(new Set<string>(), { safelist: false });
  assertCurrent();
  // Dependencies describe document-wide themes, not classes exported by this
  // CSS Module. Do not introduce module syntax into ordinary stylesheets.
  return globalizeModuleContext(result.css, filename, true);
}
