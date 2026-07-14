export function createBuildLevels(packages, targets = []) {
  const selected = new Set();

  const selectWithDependencies = (name) => {
    const pkg = packages.get(name);
    if (!pkg) throw new Error(`unknown build target: ${name}`);
    if (selected.has(name)) return;

    selected.add(name);
    for (const dependency of pkg.teacssDeps) {
      if (packages.has(dependency)) selectWithDependencies(dependency);
    }
  };

  if (targets.length === 0) {
    for (const name of packages.keys()) selected.add(name);
  } else {
    for (const target of targets) selectWithDependencies(target);
  }

  const remaining = new Map([...selected].map((name) => [name, new Set([...packages.get(name).teacssDeps].filter((dependency) => selected.has(dependency)))]));
  const levels = [];

  while (remaining.size > 0) {
    const ready = [...remaining].filter(([, dependencies]) => dependencies.size === 0).map(([name]) => name);
    if (ready.length === 0) throw new Error(`dependency cycle among: ${[...remaining.keys()].sort().join(", ")}`);

    ready.sort();
    levels.push(ready);
    for (const name of ready) remaining.delete(name);
    for (const dependencies of remaining.values()) {
      for (const name of ready) dependencies.delete(name);
    }
  }

  return levels;
}
