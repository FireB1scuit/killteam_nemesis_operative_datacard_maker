import { normaliseBaseLabel } from "../data/bases";
import { RULES, type RawExample } from "../data/rules";
import { emptyBuild, type BuildImage, type NemesisBuild } from "./schema";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const EXAMPLE_IMAGES: Record<string, { path: string; x: number; y: number; zoom: number }> = {
  "armoured-sentinel": { path: "examples/armoured-sentinel.jpg", x: 60, y: 40, zoom: 1.6 },
  "xv8-crisis-battlesuit": { path: "examples/xv8-crisis-battlesuit.jpg", x: 55, y: 55, zoom: 1.5 },
  "screamer-killer": { path: "examples/screamer-killer.jpg", x: 60, y: 45, zoom: 1.4 },
  "redemptor-dreadnought": { path: "examples/redemptor-dreadnought.jpg", x: 55, y: 50, zoom: 1.5 },
};

/** A Dossier example (rules-data.json → examples[]) as an editor build. Twinned/Paired targetIndex → targetId. */
export function buildFromExample(ex: RawExample): NemesisBuild {
  const prefix = slug(ex.name).slice(0, 12);
  const ids = ex.weapons.map((_, i) => `${prefix}-${i + 1}`);
  const base = normaliseBaseLabel(ex.base);
  return {
    ...emptyBuild(),
    operativeType: ex.operativeType,
    name: ex.name,
    ...(ex.moniker ? { moniker: ex.moniker } : {}),
    nameKeyword: ex.nameKeyword,
    allegiance: ex.allegiance,
    size: ex.size,
    base: { kind: base.kind, label: base.label },
    ...(ex.behaviour ? { behaviour: ex.behaviour } : {}),
    weapons: ex.weapons.map((w, i) => ({
      id: ids[i],
      weaponId: w.weaponId,
      ...(w.alias ? { alias: w.alias } : {}),
      ...(w.targetIndex !== undefined ? { targetId: ids[w.targetIndex] } : {}),
    })),
    traits: [...ex.traits],
  };
}

/** The four worked examples from the Nemesis Operatives Dossier (pp.24-31). */
export const EXAMPLES: { id: string; label: string; build: NemesisBuild; source: RawExample }[] = RULES.examples.map((ex) => ({
  id: slug(ex.name),
  label: ex.moniker ? `${ex.name} ‘${ex.moniker}’` : ex.name,
  build: buildFromExample(ex),
  source: ex,
}));

export function exampleBuild(id: string): NemesisBuild {
  const ex = EXAMPLES.find((e) => e.id === id);
  if (!ex) throw new Error(`Unknown example ${id}`);
  return structuredClone(ex.build);
}

export async function fetchExampleImage(id: string): Promise<BuildImage | undefined> {
  const meta = EXAMPLE_IMAGES[id];
  if (!meta) return undefined;
  try {
    const base = import.meta.env.BASE_URL ?? "/";
    const res = await fetch(`${base}${meta.path}`);
    if (!res.ok) return undefined;
    const blob = await res.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    return { dataUrl, x: meta.x, y: meta.y, zoom: meta.zoom };
  } catch {
    return undefined;
  }
}
