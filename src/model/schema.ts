import { z } from "zod";
import { ALLEGIANCE_IDS } from "../data/allegiances";
import { BEHAVIOUR_IDS } from "../data/behaviours";
import { TRAIT_IDS } from "../data/traits";
import { WEAPON_BY_ID } from "../data/weapons";

export const SCHEMA_MAGIC = "nemesis-datacard" as const;
export const SCHEMA_VERSION = 1 as const;

export const CUSTOM_WEAPON_ID = "__custom" as const;

export const CustomWeaponSchema = z.object({
  name: z.string().min(1),
  type: z.enum(["ranged", "melee"]),
  atk: z.number().int().min(1).max(12),
  hit: z.number().int().min(2).max(6),
  dmg: z.tuple([z.number().int().min(1).max(20), z.number().int().min(1).max(20)]),
  rules: z.array(z.string()).default([]),
});

export type CustomWeaponDef = z.infer<typeof CustomWeaponSchema>;

export const WeaponPickSchema = z.object({
  id: z.string().min(1),
  weaponId: z.string().refine((id) => id === CUSTOM_WEAPON_ID || id in WEAPON_BY_ID, { message: "Unknown weapon" }),
  alias: z.string().optional(),
  /** For Twinned/Paired picks: the `id` of the pick they modify. */
  targetId: z.string().optional(),
  /** User-defined weapon stats; present only when weaponId is "__custom". */
  custom: CustomWeaponSchema.optional(),
});

export const ImageSchema = z.object({
  dataUrl: z.string().startsWith("data:image/"),
  /** Focal point in % of the image (0–100), like CSS object-position. */
  x: z.number().min(0).max(100),
  y: z.number().min(0).max(100),
  /** 1 = image just covers the frame; >1 zooms in. */
  zoom: z.number().min(1).max(5),
});

export const CustomRuleSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  text: z.string(),
});

export const CustomActionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  effect: z.string(),
  restriction: z.string().optional(),
});

export const OptionsSchema = z.object({
  /** Print the weapon rules reference below the cards on the PDF. Default true. */
  weaponRulesOnPdf: z.boolean(),
  /** Bypass weapon-selection and trait-count limits for narrative play. Default false. */
  ignoreLimits: z.boolean().optional(),
});

export const NemesisBuildSchema = z.object({
  schema: z.literal(SCHEMA_MAGIC),
  version: z.literal(SCHEMA_VERSION),
  operativeType: z.enum(["player", "npo"]),
  name: z.string(),
  moniker: z.string().optional(),
  nameKeyword: z.string(),
  /** Optional only while a new build is being filled in; validation requires it. */
  allegiance: z.enum(ALLEGIANCE_IDS).optional(),
  theme: z.string().optional(),
  size: z.enum(["S", "M", "L"]),
  base: z.object({ kind: z.enum(["round", "oval", "custom"]), label: z.string() }),
  behaviour: z.enum(BEHAVIOUR_IDS).optional(),
  weapons: z.array(WeaponPickSchema),
  traits: z.array(z.enum(TRAIT_IDS)),
  /** Export options saved with the build (plan.md §4.1). Missing → defaults (weapon rules on). */
  options: OptionsSchema.optional(),
  image: ImageSchema.optional(),
  customRules: z.array(CustomRuleSchema).optional(),
  customActions: z.array(CustomActionSchema).optional(),
  createdWith: z.string(),
});

export type WeaponPick = z.infer<typeof WeaponPickSchema>;
export type BuildImage = z.infer<typeof ImageSchema>;
export type CustomRule = z.infer<typeof CustomRuleSchema>;
export type CustomAction = z.infer<typeof CustomActionSchema>;
export type NemesisBuild = z.infer<typeof NemesisBuildSchema>;
export type BuildOptions = z.infer<typeof OptionsSchema>;

/** options.weaponRulesOnPdf with its default (true). */
export function weaponRulesOnPdf(build: NemesisBuild): boolean {
  return build.options?.weaponRulesOnPdf ?? true;
}

/** options.ignoreLimits with its default (false). */
export function ignoreLimits(build: NemesisBuild): boolean {
  return build.options?.ignoreLimits ?? false;
}

let counter = 0;
export function newPickId(): string {
  counter += 1;
  return `w${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function newCustomId(): string {
  counter += 1;
  return `c${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function emptyBuild(): NemesisBuild {
  return {
    schema: SCHEMA_MAGIC,
    version: SCHEMA_VERSION,
    operativeType: "npo",
    name: "",
    nameKeyword: "",
    size: "M",
    base: { kind: "round", label: "80" },
    weapons: [],
    traits: [],
    options: { weaponRulesOnPdf: true },
    createdWith: typeof __APP_VERSION__ === "string" ? __APP_VERSION__ : "dev",
  };
}

/** "Screamer-Killer" → "SCREAMER-KILLER". */
export function keywordFromName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toUpperCase();
}
