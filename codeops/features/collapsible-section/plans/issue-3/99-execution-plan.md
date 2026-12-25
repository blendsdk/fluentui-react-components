# Execution Plan: CollapsibleSection Body Padding

> **Document**: 99-execution-plan.md
> **Parent**: [Index](00-index.md)
> **Last Updated**: 2026-12-25 02:03
> **Progress**: 8/8 tasks (100%)
> **CodeOps Artifact Schema**: 1

## Overview

Implement the confirmed issue `gh:3` enhancement only: an optional `bodyPadding` prop on
`CollapsibleSection`, its styles and documentation, without changing default layout, header
geometry, collapse behavior or public exports. Paths below are relative to the repository root
unless noted.

**Update this document after EACH completed task.** The task checkboxes are the single source of
truth for progress. On implementation mark `[~]`; on verify pass promote to `[x]`; on a blocker
mark `[!]` with a short reason. Timestamps come from `date '+%Y-%m-%d %H:%M'`, never invented.

## Implementation Phases

| Phase | Title                        | Tasks | Sessions                                         |
| ----- | ---------------------------- | ----- | ------------------------------------------------ |
| 1     | Body padding option and docs | 8     | Specification tests → implementation → hardening |

**Total: 8 tasks across one phase and three ordered sessions.** No fabricated hour estimates.

> **⚠️ EXECUTION RULE — APPLIES TO EVERY AGENT EXECUTING THIS PLAN:**
>
> The task checkboxes in the phase section below are the **single source of truth** for progress.
> Every task line appears exactly once in this document. The executing agent MUST:
>
> 1. **Record every transition with one call** —
>    `python3 "${CODEOPS_PLUGIN_ROOT}/scripts/codeops_plan.py" mark --plan <this plan's folder>
--task <id> --state implemented` on implementation (`[~]`), `--state done` on verify pass
>    (`[x]`), `--state blocked --note "<short reason>"` on a blocker (`[!]`). `mark` writes the
>    timestamped status suffix, refreshes the Progress header and Last Updated stamp (only `[x]`
>    counts as complete), and prints the progress bar — never batch or hand-edit updates.
> 2. **Resume** by scanning the phase section top-to-bottom: the first `[~]` task is resumed first,
>    else the first `[ ]` task.

---

## Phase 1: Body Padding Option and Documentation

> **Phase baseline tree**: e1ecf0d2928554fdcf8a476472b73d28a4f99f8a
> **Scope mode**: strict — one optional prop, its tests, story and docs (AR-1–AR-7).
> **Expected modification set**: `packages/react-components/src/components/CollapsibleSection/`, the
> new and extended `packages/react-components/test/` files below, `packages/react-components/README.md`,
> `skills/fluentui-components/references/styling.md`, `codeops/file-size-decisions.md`, and
> plan/evidence/roadmap records.
> **Reasoning**: medium — bounded presentational prop using existing styles and test harness.

### Session 1.1: Specification Tests

**Reference**: [07 testing strategy](07-testing-strategy.md#-specification-test-cases-mandatory--non-negotiable),
R1–R7, AR-2, AR-4–AR-7. The spec author receives the ST rows and public contract, not
implementation logic.

- [x] 1.1.1 [spec-author] Write ST-1–ST-6 and ST-12 jsdom specification tests (observable DOM, focus, lifecycle and type pins) — `packages/react-components/test/collapsible-section-body-padding.spec.test.tsx` ✅ (completed: 2026-12-25 01:18; spec file written and mapped to ST cases)
- [x] 1.1.2 [spec-author] Write ST-8–ST-11 real-browser specification tests (theme-resolved padding, header geometry, explicit RTL direction, collapse and collapsed prop change) — `packages/react-components/test/browser/collapsible-section-body-padding.spec.browser.test.tsx` ✅ (completed: 2026-12-25 01:18; spec file written and mapped to ST cases)
- [x] 1.1.3 [red-phase] Run the red verify and record expected failures from the missing prop/variant in this document without writing implementation ✅ (completed: 2026-12-25 01:18; red: browser 4/4 fail, type-check 13 missing-prop errors, jsdom 7/7 pass (structure only))

**Red verify**: run the targeted jsdom and browser spec commands from
[07 Verification Commands](07-testing-strategy.md#verification-commands) and
`pnpm --filter @blendsdk/fluentui-react-components type-check`; spec tests must fail for the
expected missing property/behaviour and any unrelated environment failure is reported rather than
hidden.

### Session 1.2: Implementation

**Reference**: [03-01 component specification](03-01-collapsible-section-body-padding.md); AR-2,
AR-4, AR-6. This is the slice's green task: it implements the change, runs the targeted checks to
green, and commits the specification tests and implementation together.

- [x] 1.2.1 Implement the documented `bodyPadding?: 'none' | 'medium'` prop, hook ownership/default and medium body variant, then run targeted jsdom and browser specs and type-check to green; fix implementation only, preserving the oracles — `packages/react-components/src/components/CollapsibleSection/CollapsibleSection.types.ts`, `packages/react-components/src/components/CollapsibleSection/useCollapsibleSection.ts`, `packages/react-components/src/components/CollapsibleSection/useCollapsibleSectionStyles.styles.ts` ✅ (completed: 2026-12-25 01:19; targeted jsdom 56/56, browser 4/4, type-check pass)

**Verify**: the targeted jsdom check and targeted browser check from
[07 Verification Commands](07-testing-strategy.md#verification-commands) pass, and
`pnpm --filter @blendsdk/fluentui-react-components type-check` passes.

### Session 1.3: Implementation Tests and Hardening

**Reference**: [07 testing strategy](07-testing-strategy.md#test-categories), AR-1, AR-3, AR-5,
AR-7.

- [x] 1.3.1 Add ST-7 body-scoped generated-CSS token, logical-property and class-isolation assertions — `packages/react-components/test/collapsible-section.impl.test.tsx` ✅ (completed: 2026-12-25 01:30; impl test 17/17; pnpm verify 89 files / 971 tests)
- [x] 1.3.2 Add a `BodyPadding` Storybook variant showing both values with labels/description stating when to use each — `packages/react-components/src/components/CollapsibleSection/stories/CollapsibleSection.stories.tsx` ✅ (completed: 2026-12-25 01:35; story added with use-case labels; type-check and pnpm verify pass)
- [x] 1.3.3 Document the prop and when-to-use guidance in the README and bundled skill styling reference; update the existing DescriptionList example to `bodyPadding="medium"` and the native-props row to list `bodyPadding` as owned — `packages/react-components/README.md`, `skills/fluentui-components/references/styling.md` ✅ (completed: 2026-12-25 01:36; README + bundled skill styling reference updated; skill check and pnpm verify pass)
- [x] 1.3.4 Format intended changes (including plan/roadmap markdown) and run the full project verify, browser suite, skills/pack checks and Storybook build; record actual results and any CI-owned matrix deferral here ✅ (completed: 2026-12-25 02:03; verify/storybook/skills/pack pass; new browser specs pass; unchanged TileGrid perf test fails under host load (user accepted as environmental))

**Verify (gate)**: `pnpm verify`, `pnpm storybook:build`, `pnpm skills:check`, `pnpm pack:check`,
`pnpm test:browser`, and `pnpm test:browser:all` when Firefox/WebKit are locally installed (otherwise
record it as CI-owned).

**Execution evidence**: _(recorded during execution)_.

## Dependencies

Session 1.1 must finish before 1.2; 1.2 must be green before 1.3. Within a session, follow the
listed order. Spec tests encode the contract; implementation changes make them green; impl tests,
story and docs follow.

No sibling feature, application migration, new dependency or infrastructure change is a
prerequisite. Existing installed peers and test/build tools are the entire external dependency
surface.

## Success Criteria

**Feature is complete when:**

1. All 8 tasks are verified and marked `[x]`.
2. `pnpm verify`, `pnpm storybook:build`, `pnpm skills:check`, `pnpm pack:check` and
   `pnpm test:browser` pass; the cross-browser matrix `pnpm test:browser:all` runs when the local
   environment has Firefox/WebKit, or its CI-owned deferral is recorded.
3. The new prop is documented in the README and bundled skill reference with when-to-use guidance,
   consistent examples and the owned-props note.
4. Existing CollapsibleSection oracles, package exports and collapse/focus behavior are unchanged.
5. No dead code, new dependency, new wrapper element or unapproved support surface is added.
6. The execution checklist and findings ledger record the final verification evidence.
