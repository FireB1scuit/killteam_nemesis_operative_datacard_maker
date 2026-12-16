import { useState, type ReactNode } from "react";
import { KW } from "../components/KeywordTooltip";
import { WEAPON_BY_ID, type WeaponDef } from "../data/weapons";
import type { CustomWeaponDef } from "../model/schema";
import type { Issue } from "../model/validate";
import { Step } from "./Step";
import type { StepProps } from "./Steps";
import { WeaponPicker } from "./WeaponPicker";

function describe(def: WeaponDef): ReactNode {
  if (def.modifier) return `Modifier: ${def.modifierText}`;
  const kind = def.type === "ranged" ? "Ranged" : "Melee";
  const alt = def.alternatives.length ? ` · alt: ${def.alternatives.join(", ")}` : "";
  const rules = (list: string[]) =>
    list.map((r, i) => (
      <span key={r}>{i > 0 && ", "}<KW>{r}</KW></span>
    ));
  if (def.profiles.length > 1) {
    return (
      <>
        {kind}
        {def.profiles.map((p) => (
          <span key={p.suffix}> · {p.suffix}: {p.atk} / {p.hit}+ / {p.dmg.join("/")}{p.rules.length > 0 && <> · {rules(p.rules)}</>}</span>
        ))}
        {alt}
      </>
    );
  }
  const p = def.profiles[0];
  return <>{kind} · {p.atk} / {p.hit}+ / {p.dmg.join("/")}{p.rules.length > 0 && <> · {rules(p.rules)}</>}{alt}</>;
}

function clampInt(val: string, min: number, max: number): number {
  const n = parseInt(val, 10);
  if (isNaN(n)) return min;
  return Math.max(min, Math.min(max, n));
}

/** Text input that edits as free text but syncs a string[] on blur. */
function RulesInput({ rules, onChange }: { rules: string[]; onChange: (rules: string[]) => void }) {
  const [text, setText] = useState<string | null>(null);
  const display = text ?? rules.join(", ");
  return (
    <input
      type="text"
      value={display}
      placeholder="e.g. Ceaseless, Lethal 5+"
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        if (text !== null) {
          onChange(text.split(",").map((r) => r.trim()).filter(Boolean));
          setText(null);
        }
      }}
    />
  );
}

/** Inline editor for a custom weapon's stats. */
function CustomWeaponEditor({ custom, onChange }: {
  custom: CustomWeaponDef;
  onChange: (patch: Partial<CustomWeaponDef>) => void;
}) {
  return (
    <div className="custom-wpn">
      <div className="custom-wpn-row">
        <label className="f">
          Name
          <input type="text" value={custom.name} maxLength={48} placeholder="Weapon name"
            onChange={(e) => onChange({ name: e.target.value })} />
        </label>
        <label className="f">
          Type
          <select value={custom.type} onChange={(e) => onChange({ type: e.target.value as "ranged" | "melee" })}>
            <option value="ranged">Ranged</option>
            <option value="melee">Melee</option>
          </select>
        </label>
      </div>
      <div className="custom-wpn-row">
        <label className="f">
          Atk
          <input type="number" min={1} max={12} value={custom.atk}
            onChange={(e) => onChange({ atk: clampInt(e.target.value, 1, 12) })} />
        </label>
        <label className="f">
          Hit (x+)
          <input type="number" min={2} max={6} value={custom.hit}
            onChange={(e) => onChange({ hit: clampInt(e.target.value, 2, 6) })} />
        </label>
        <label className="f">
          Dmg (N)
          <input type="number" min={1} max={20} value={custom.dmg[0]}
            onChange={(e) => onChange({ dmg: [clampInt(e.target.value, 1, 20), custom.dmg[1]] })} />
        </label>
        <label className="f">
          Dmg (C)
          <input type="number" min={1} max={20} value={custom.dmg[1]}
            onChange={(e) => onChange({ dmg: [custom.dmg[0], clampInt(e.target.value, 1, 20)] })} />
        </label>
      </div>
      <label className="f">
        Weapon rules <span className="muted">(comma-separated, e.g. Ceaseless, Lethal 5+)</span>
        <RulesInput rules={custom.rules} onChange={(rules) => onChange({ rules })} />
      </label>
      {custom.rules.length > 0 && (
        <div className="sub">
          Rules: {custom.rules.map((r, i) => <span key={i}>{i > 0 && ", "}<KW>{r}</KW></span>)}
        </div>
      )}
    </div>
  );
}

export function StepWeapons({ build, dispatch, issues, card }: StepProps) {
  const { used, allowed } = card.selections;
  const mine = issues.filter((i) => i.step === "weapons");
  const byPick = (id: string): Issue[] => mine.filter((i) => i.pickId === id);
  const over = used > allowed;
  const segments = Math.max(allowed, used);

  return (
    <Step no={5} title="Weapons" issues={mine} badge={`${used} / ${allowed}`}>
      <div className={`meter${over ? " over" : ""}`}>
        Selections
        <div className="bar" style={{ gridTemplateColumns: `repeat(${segments}, 1fr)` }} aria-hidden>
          {Array.from({ length: segments }, (_, i) => <i key={i} className={i < used ? (i >= allowed ? "over" : "on") : undefined} />)}
        </div>
        <span role="status">{used} of {allowed} used</span>
      </div>

      {build.weapons.map((pick, idx) => {
        const isCustom = !!pick.custom;
        const def = isCustom ? undefined : WEAPON_BY_ID[pick.weaponId];
        if (!def && !isCustom) return null;

        const rowIssues = byPick(pick.id);

        // Custom weapon row
        if (isCustom) {
          return (
            <div className={`wpn custom${rowIssues.some((i) => i.level === "error") ? " bad" : ""}`} key={pick.id}>
              <div className="custom-wpn-header">
                <span className="custom-label">⚙ Custom weapon</span>
                <span className="cost" title="Weapon selections used">1</span>
                <span className="tools">
                  <button type="button" className="icon" aria-label="Move up" disabled={idx === 0}
                    onClick={() => dispatch({ type: "moveWeapon", id: pick.id, dir: -1 })}>▲</button>
                  <button type="button" className="icon" aria-label="Move down" disabled={idx === build.weapons.length - 1}
                    onClick={() => dispatch({ type: "moveWeapon", id: pick.id, dir: 1 })}>▼</button>
                  <button type="button" className="icon x" aria-label="Remove custom weapon"
                    onClick={() => dispatch({ type: "removeWeapon", id: pick.id })}>✕</button>
                </span>
              </div>
              <CustomWeaponEditor
                custom={pick.custom!}
                onChange={(patch) => dispatch({ type: "updateCustomWeapon", id: pick.id, patch })}
              />
              {rowIssues.map((i, k) => <div key={k} className="sub err" role="alert">{i.message}</div>)}
            </div>
          );
        }

        // Standard weapon row
        const targets = build.weapons.filter((w) => {
          const d = WEAPON_BY_ID[w.weaponId];
          return w.id !== pick.id && d && !d.modifier && d.type === def!.type;
        });
        return (
          <div className={`wpn${rowIssues.some((i) => i.level === "error") ? " bad" : ""}`} key={pick.id}>
            <WeaponPicker
              label={`Weapon ${idx + 1}`}
              value={pick.weaponId}
              onPick={(weaponId) => dispatch({ type: "updateWeapon", id: pick.id, patch: { weaponId, ...(WEAPON_BY_ID[weaponId]?.modifier ? { alias: undefined } : { targetId: undefined }) } })}
            />
            {def!.modifier ? (
              <select
                aria-label={`${def!.name} target`}
                value={pick.targetId ?? ""}
                onChange={(e) => dispatch({ type: "updateWeapon", id: pick.id, patch: { targetId: e.target.value || undefined } })}
              >
                <option value="">→ choose {def!.type} weapon</option>
                {targets.map((t) => (
                  <option key={t.id} value={t.id}>→ {t.alias || WEAPON_BY_ID[t.weaponId]?.name}</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                aria-label={`Alias for ${def!.name}`}
                placeholder="Alias (optional)"
                maxLength={48}
                value={pick.alias ?? ""}
                onChange={(e) => dispatch({ type: "updateWeapon", id: pick.id, patch: { alias: e.target.value || undefined } })}
              />
            )}
            <span className="cost" title="Weapon selections used">{def!.selection}</span>
            <span className="tools">
              <button type="button" className="icon" aria-label="Move up" disabled={idx === 0}
                onClick={() => dispatch({ type: "moveWeapon", id: pick.id, dir: -1 })}>▲</button>
              <button type="button" className="icon" aria-label="Move down" disabled={idx === build.weapons.length - 1}
                onClick={() => dispatch({ type: "moveWeapon", id: pick.id, dir: 1 })}>▼</button>
              <button type="button" className="icon x" aria-label={`Remove ${def!.name}`}
                onClick={() => dispatch({ type: "removeWeapon", id: pick.id })}>✕</button>
            </span>
            <div className="sub">
              {describe(def!)}
              {def!.modifier && pick.targetId && (() => {
                const t = build.weapons.find((w) => w.id === pick.targetId);
                const tdef = t && WEAPON_BY_ID[t.weaponId];
                if (!t || !tdef) return null;
                const shown = t.alias?.trim() || `${def!.modifier!.labelPrefix} ${tdef.name.toLowerCase()}`;
                return ` Shown as "${shown}"${t.alias ? " (its alias)" : ""}.`;
              })()}
            </div>
            {rowIssues.map((i, k) => <div key={k} className="sub err" role="alert">{i.message}</div>)}
          </div>
        );
      })}

      <div className="addrow">
        <WeaponPicker label="Add weapon" placeholder="+ Add weapon (type to search, e.g. deathspitter)" resetOnPick
          onPick={(weaponId) => dispatch({ type: "addWeapon", weaponId })} />
      </div>
      <div className="addrow">
        <button type="button" className="btn small" onClick={() => dispatch({ type: "addCustomWeapon" })}>
          + Custom weapon
        </button>
      </div>
      <div className="note">
        Selection 2 weapons use two slots and the close combat weapon uses none. Each unused slot adds +1 nemesis trait.
        Pick the closest weapon if yours isn't listed; the alias replaces its name on the card.
        Use <b>Custom weapon</b> for unique weapons with stats not in the standard list.
      </div>
    </Step>
  );
}
