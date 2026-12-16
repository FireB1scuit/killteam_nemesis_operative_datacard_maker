# Nemesis Operative Datacard Maker — TODO

## Completed (v1.0)

- [x] Vite/React/TS scaffold, lint, vitest, GitHub Pages workflow
- [x] Rules data engine (`deriveCard`, golden tests, edge cases, migration)
- [x] Weapon rule reference + tests
- [x] Datacard rendering (card 1 + card 2, fitText, ability flow)
- [x] Editor (all steps, validation, autosave, picture upload with pan/zoom)
- [x] "Weapon rules on PDF" toggle (remembered preference)
- [x] Export: PNG (card 1 / card 2 / both), PDF (A4/Letter, double-sided, weapon rules columns)
- [x] Import: round-trip PNG, PDF, JSON (drag-and-drop, zod-validated)
- [x] Phone layout (390px, no horizontal scroll)
- [x] Load example builds, fan-made disclaimer
- [x] README with usage, dev, deploy, disclaimer
- [x] Deployed to GitHub Pages

---

## Upcoming Features

### 1. Site-wide keyword glossary tooltips
**Priority: High** — promised as the main missing feature

Every keyword/game term that appears anywhere on the site (editor steps, weapon picker, card preview, rules card, trait list, etc.) should show its definition on interaction:
- **Desktop:** hover to reveal tooltip
- **Mobile:** long-press to reveal; release to dismiss

Scope:
- [ ] Build a central glossary data file mapping every keyword → definition (weapon rules, traits, allegiance terms, operative keywords, action names, universal rules)
- [ ] Create a `<KeywordTerm>` wrapper component that detects glossary terms and makes them interactive
- [ ] Desktop: tooltip on hover (delay ~200ms, positioned to stay in viewport)
- [ ] Mobile: long-press (~400ms hold) to show; dismiss on release/tap-away
- [ ] Style: visually subtle (dotted underline or similar) so users know terms are interactive without cluttering the UI
- [ ] Apply site-wide: replace current bare `<abbr title=...>` usage in `Datacard.tsx` and `StepWeapons.tsx`, and add to all other components that display game terms

### 2. Custom weapons (user-defined stats)
**Priority: High** — promised to VapingVito69 and ABuag

Allow users to create weapons with fully editable stats for NPOs that don't fit standard weapon profiles (e.g. Red Gobbo's unique weapons).

- [ ] Custom weapon creation UI in the weapon picker (name, type, attacks, skill, damage, rules — all editable)
- [ ] Custom weapons saved as part of the build JSON (export/import round-trip)
- [ ] Validation: custom weapons still need valid stat ranges
- [ ] Custom weapons display identically to standard weapons on the datacard

### 3. Ignore limits mode (narrative play)
**Priority: Medium** — promised to VapingVito69

A toggle that bypasses trait and weapon count restrictions so users can build whatever they want for narrative/casual play.

- [ ] "Ignore limits" toggle in the editor (remembered preference like weapon-rules-on-PDF)
- [ ] When on: skip validation for trait count, weapon budget, and selection limits
- [ ] Validation warnings still shown but demoted to info/grey (not blocking)
- [ ] The toggle state saved in build JSON so imported builds respect it

### 4. Custom rules & actions
**Priority: Medium** — promised to VapingVito69

Let users add free-text custom rules and actions to their datacard for NPOs with unique abilities not covered by the standard trait/rule list.

- [ ] "Add custom rule" and "Add custom action" buttons in the editor
- [ ] Free-text name + description fields
- [ ] Custom rules/actions appear on the datacard in the ability block alongside standard ones
- [ ] Saved in build JSON (export/import round-trip)
- [ ] fitText and card-2 overflow still work correctly with custom content added

---

## Known Issues / Minor

- Physical print size not measured against a real card (needs a printer); 120×70mm is from the Core Rules ratio
