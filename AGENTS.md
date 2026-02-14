# AGENTS Guide

## Mission
Build and evolve this frontend into a YouTube-like experience while preserving clean architecture boundaries and TypeScript rigor.

## Confirmed product decisions
- UX target: near-YouTube replica.
- Default theme: light.
- `/watch` layout: primary player + recommended list on right (desktop) and below (mobile).
- Social actions (`Like`, `Share`, `Subscribe`) are mock-first until backend contracts are ready.

## Open product decisions (ask before implementing)
- Home page model: vertical feed or category rails.
- Sidebar scope: full YouTube-style navigation or minimal local nav.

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
- Any remaining assumptions are explicitly listed as open questions.
