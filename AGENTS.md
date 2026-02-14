# AGENTS Guide

## Mission
Build and evolve this frontend into a YouTube-like experience while preserving clean architecture boundaries and TypeScript rigor.

## Confirmed product decisions
- UX target: near-YouTube replica.
- Default theme: light.
- Home in this phase: single feed with responsive grid + horizontal category chips.
- Search ownership: only global search in top app bar (no duplicated search input in feed).
- Top app bar: sticky/fixed with logo (left), search (center), actions (right).
- Sidebar in this phase: persistent rail, collapsable (icon+label / icon-only), no new routes.
- `/watch` layout: primary player + recommended list on right (desktop) and below (mobile).
- Watch information hierarchy: social actions are first-class; technical details are secondary.
- Social actions (`Like`, `Share`, `Subscribe`) are mock-first until backend contracts are ready.

## Open product decisions (ask before implementing)
- Long-term home evolution after current baseline: keep single feed only vs introduce category rails/hybrid modules.
- Long-term nav scope after current baseline: keep current sections vs add channel-driven navigation from backend metadata.

## Low-level decision log (resolved)
### D-001 Search placement
- Option A: keep search in top bar and feed.
  - Pros: extra local discoverability.
  - Cons: duplicated interaction, conflicting focus/URL sync, weaker IA.
- Option B: keep only top bar search.
  - Pros: single source of truth, cleaner hierarchy, simpler query-sync.
  - Cons: one less local affordance inside feed.
- Recommendation: **Option B**.

### D-002 Sidebar collapse state
- Option A: session-only memory state.
  - Pros: zero persistence complexity.
  - Cons: user must re-collapse/re-expand every reload.
- Option B: persist state in `localStorage`.
  - Pros: stable UX per user/device, low implementation cost.
  - Cons: state can be stale if layout changes heavily.
- Option C: encode state in URL query.
  - Pros: shareable exact UI state.
  - Cons: noisy URLs, state not product-relevant.
- Recommendation: **Option B**.

### D-003 Card actions pattern
- Option A: large inline CTA button (`Guardar`).
  - Pros: explicit action.
  - Cons: visual noise and poor density in card grids.
- Option B: compact icon button + action menu (`Guardar`, `Agregar a lista`, `Descargar` if applies).
  - Pros: closer to YouTube pattern, cleaner cards, scalable actions.
  - Cons: one extra click.
- Option C: hover-only quick actions.
  - Pros: minimal visual footprint.
  - Cons: weaker mobile and keyboard accessibility.
- Recommendation: **Option B**.

### D-004 Title display normalization
- Option A: no normalization (raw filename).
  - Pros: exact technical name.
  - Cons: poor readability and weak UX.
- Option B: conservative normalization utility (remove extension, remove known technical suffixes, normalize underscores/spaces).
  - Pros: readable titles without hiding too much source identity.
  - Cons: regex maintenance for edge cases.
- Option C: aggressive cleanup with many heuristics.
  - Pros: visually cleaner outputs.
  - Cons: higher false positives and harder debugging.
- Recommendation: **Option B**.

### D-005 Watch technical metadata placement
- Option A: dominant right-side info card.
  - Pros: all info always visible.
  - Cons: competes with related list and content hierarchy.
- Option B: secondary collapsable block under primary watch content.
  - Pros: better hierarchy, cleaner desktop layout, mobile-friendly.
  - Cons: one extra interaction to inspect details.
- Option C: modal dialog.
  - Pros: isolated focus.
  - Cons: heavier interaction and context switch.
- Recommendation: **Option B**.

## Technical rules
- Respect layering:
  - `src/domain/*` only domain contracts/rules.
  - `src/application/*` only use-cases/ports.
  - `src/infrastructure/*` and `src/services/*` implement IO adapters.
  - `src/features/*` and `src/components/*` handle presentation.
- Never introduce `application -> features` dependencies.
- Keep TypeScript strictness intact; avoid `any`.
- Add tests for behavior changes in domain, application, and stores.

## Delivery protocol
1. Read `docs/todo.md` first.
2. For each task, declare certainty (`Alta`, `Media`, `Baja`).
3. Execute all `Alta` tasks end-to-end.
4. For `Media/Baja`, ask focused questions and apply only safe non-blocked changes.
5. If a task remains blocked for 2 iterations, mark it `Bloqueada` and continue.

## Done criteria
- Typecheck and tests pass.
- Docs (`README.md`, `AGENTS.md`, `docs/todo.md`) are consistent with implemented behavior.
- FE/BE communication doc (`docs/fe-be-communication.md`) is updated when contracts/fallback/error strategy changes.
- Any remaining assumptions are explicitly listed as open questions.
