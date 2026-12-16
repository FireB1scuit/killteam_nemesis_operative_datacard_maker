import type { Dispatch } from "react";
import type { NemesisBuild } from "../model/schema";
import type { Action } from "./state";
import { Step } from "./Step";

export function StepCustom({ build, dispatch }: { build: NemesisBuild; dispatch: Dispatch<Action> }) {
  const rules = build.customRules ?? [];
  const actions = build.customActions ?? [];

  return (
    <Step no={7} title="Custom rules & actions" issues={[]} hint="optional">
      <div className="note">
        Add custom rules and actions for unique abilities not covered by standard traits.
        Custom rules appear on card 1 (alongside traits). Custom actions appear on card 2 (alongside behaviour).
      </div>

      {rules.length > 0 && <div className="note"><b>Custom Rules</b></div>}
      {rules.map((rule) => (
        <div key={rule.id} className="custom-entry">
          <div className="custom-head">
            <label className="f">
              Rule name
              <input type="text" value={rule.name} maxLength={60}
                onChange={(e) => dispatch({ type: "updateCustomRule", id: rule.id, patch: { name: e.target.value } })} />
            </label>
            <button type="button" className="icon x" aria-label="Remove rule"
              onClick={() => dispatch({ type: "removeCustomRule", id: rule.id })}>✕</button>
          </div>
          <label className="f">
            Rule text
            <textarea rows={2} value={rule.text} maxLength={500}
              onChange={(e) => dispatch({ type: "updateCustomRule", id: rule.id, patch: { text: e.target.value } })} />
          </label>
        </div>
      ))}

      {actions.length > 0 && <div className="note"><b>Custom Actions</b></div>}
      {actions.map((action) => (
        <div key={action.id} className="custom-entry">
          <div className="custom-head">
            <label className="f">
              Action name
              <input type="text" value={action.name} maxLength={60}
                onChange={(e) => dispatch({ type: "updateCustomAction", id: action.id, patch: { name: e.target.value } })} />
            </label>
            <button type="button" className="icon x" aria-label="Remove action"
              onClick={() => dispatch({ type: "removeCustomAction", id: action.id })}>✕</button>
          </div>
          <label className="f">
            Effect (▶)
            <textarea rows={2} value={action.effect} maxLength={500}
              onChange={(e) => dispatch({ type: "updateCustomAction", id: action.id, patch: { effect: e.target.value } })} />
          </label>
          <label className="f">
            Restriction (◆, optional)
            <input type="text" value={action.restriction ?? ""} maxLength={200}
              onChange={(e) => dispatch({ type: "updateCustomAction", id: action.id, patch: { restriction: e.target.value || undefined } })} />
          </label>
        </div>
      ))}

      <div className="btnrow">
        <button type="button" className="btn small" onClick={() => dispatch({ type: "addCustomRule" })}>+ Add custom rule</button>
        <button type="button" className="btn small" onClick={() => dispatch({ type: "addCustomAction" })}>+ Add custom action</button>
      </div>
    </Step>
  );
}
