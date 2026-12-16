/**
 * Central keyword glossary: every game term → its definition.
 * Sources: weapon rule glossary, nemesis traits, allegiance traits,
 * behaviours, core rules, and common Kill Team actions/orders.
 * Lookup is case-insensitive and handles parameterized rules
 * like "Lethal 5+", "Heavy (Reposition only)", "Blast 2\"", etc.
 */
import { RULES, type GlossaryEntry } from "./rules";

const entries: [string, string][] = [];

// Weapon rules (from weaponRuleGlossary) — store both the display term and the match regexes
for (const e of RULES.weaponRuleGlossary.entries) {
  entries.push([e.term.toLowerCase(), e.text]);
}

// Nemesis traits
for (const t of RULES.traits) {
  entries.push([t.name.toLowerCase(), t.text]);
}

// Allegiance traits
for (const a of RULES.allegiances) {
  entries.push([a.trait.toLowerCase(), a.cardText.replace(/\n\n/g, " ")]);
}

// Behaviours
for (const b of RULES.behaviours) {
  const prios = b.priority.map((p) => p.replace(/\*\*/g, "")).join(", ");
  entries.push([b.name.toLowerCase(), `${b.text.split(". When activated")[0]}. Priorities: ${prios}.`]);
}

// Core nemesis rules
for (const r of RULES.coreRules) {
  const text = r.text ?? (r.bullets ? r.bullets.join("; ") : "");
  if (text) entries.push([r.name.toLowerCase(), text]);
}

// Common KT actions and orders
const ACTIONS: [string, string][] = [
  ["engage", "An order. While an operative has an Engage order, it can perform any actions."],
  ["conceal", "An order. While an operative has a Conceal order, it cannot perform Shoot or Fight actions, but can be hidden by terrain with Conceal lines."],
  ["fight", "A combat action (1 AP). Select a valid target in Engagement Range and resolve a combat."],
  ["charge", "A movement action (1 AP). Move the operative following the same rules as a Normal Move, but it must finish closer to the nearest enemy and can move into Engagement Range."],
  ["shoot", "A combat action (1 AP). Select a valid target and resolve a shooting attack using a ranged weapon."],
  ["fall back", "A movement action (1 AP). Move up to your Move stat. This is the only move action that lets you leave Engagement Range."],
  ["reposition", "A movement action (1 AP). Move the operative up to 3″ following Normal Move rules."],
  ["dash", "A movement action (1 AP). Move the operative up to 3″ following Normal Move rules."],
  ["normal move", "A movement action (1 AP). Move the operative up to its full Move stat."],
  ["overwatch", "A free action (0 AP). Can be used during the opponent's activation to perform a free Shoot action with one less attack dice."],
];
for (const [k, v] of ACTIONS) entries.push([k, v]);

/** Case-insensitive glossary map. */
const GLOSSARY = new Map(entries);

/** Compiled regex matchers from the weapon rule glossary, for fuzzy matching. */
const REGEX_ENTRIES: { regexes: RegExp[]; entry: GlossaryEntry }[] =
  RULES.weaponRuleGlossary.entries.map((e) => ({
    regexes: e.match.map((m) => new RegExp(m, "i")),
    entry: e,
  }));

/**
 * Look up a game term's definition.
 * Tries in order:
 * 1. Exact match (case-insensitive)
 * 2. Regex match against the weapon rule glossary patterns
 *    (handles "Lethal 5+", "Heavy (Reposition only)", "Blast 2\"", etc.)
 * 3. Strip parenthetical / trailing params and try the base word
 */
export function glossaryLookup(term: string): string | undefined {
  const key = term.trim().toLowerCase();
  if (!key) return undefined;

  // 1. Direct exact match
  const direct = GLOSSARY.get(key);
  if (direct) return direct;

  // 2. Regex match against weapon rule glossary patterns
  for (const { regexes, entry } of REGEX_ENTRIES) {
    if (regexes.some((r) => r.test(term.trim()))) return entry.text;
  }

  // 3. Try the first word (e.g. "Heavy" from "Heavy (Reposition only)")
  const firstWord = key.replace(/[\s(].*$/, "");
  if (firstWord !== key) {
    const fw = GLOSSARY.get(firstWord);
    if (fw) return fw;
  }

  return undefined;
}

/** All glossary terms (lowercase keys). */
export function glossaryTerms(): string[] {
  return [...GLOSSARY.keys()];
}
