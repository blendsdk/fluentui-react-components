## Preflight Report: CollapsibleSection Body Padding — Iteration 2

> **Status**: ✅ PREFLIGHT PASSED — all 17 findings resolved
> **Iteration**: 2 (re-scan after fixes)
> **Previous Iteration**: 15 findings — all resolved
> **This Iteration**: 2 new findings — both fixed and directly verified
> **Carried Forward**: none
> **Artifact**: Implementation plan at `codeops/features/collapsible-section/plans/issue-3/`
> **Codebase Grounded**: 18 source/test/config files examined, 31 references verified against the repository
> **Independence**: uniform-effort
> Effort: high→unavailable (fail-open)
> **Plan digest**: 5f46a06dbdc1e31d2a68eef519b2f58cf9f5d95d390d454e9c9fb28a45f6ce80
> **Last Updated**: 2026-12-25

Post-iteration-2 targeted re-check: the execution plan was aligned with the deliver spec-first
execution rule (explicit `Red verify`, `[red-phase]` task, one green task, 8 tasks). An independent
targeted re-check found no new findings and confirmed the task count, ordering, ST mapping and
deliver rule alignment.

SAME-SESSION REVIEW: This artifact was created in the current session. Same-agent bias risk is
elevated. The audit was split across six independent `general` subagent clusters with dynamic
`preflight-auditor` packets because the named agent was unavailable; their findings were merged,
fixed, and verified by an independent iteration 2 re-scan.

### Codebase Context Summary

**Tech Stack:** TypeScript, React 19, Fluent UI v9, Griffel, pnpm + Turborepo, Vitest (jsdom and
Playwright browser configs), Storybook.

**Architecture:** Presentation-only component library. `CollapsibleSection` composes Fluent `Card`
and `Accordion` through a `forwardRef` shell, props contract, state hook, pure renderer and Griffel
styles hook. Tests split frozen behavioral/accessibility spec oracles, implementation style tests
and the existing Playwright browser project under `test/browser/`.

**Key Files Examined:**
`packages/react-components/src/components/CollapsibleSection/{CollapsibleSection.types.ts,useCollapsibleSection.ts,renderCollapsibleSection.tsx,useCollapsibleSectionStyles.styles.ts,stories/CollapsibleSection.stories.tsx}`,
`packages/react-components/test/{collapsible-section.spec.test.tsx,collapsible-section-accessibility.spec.test.tsx,collapsible-section.impl.test.tsx,package-exports.spec.test.ts}`,
`packages/react-components/vitest.browser.config.ts`, `packages/react-components/README.md`,
`skills/fluentui-components/{SKILL.md,references/styling.md}`, `scripts/sync-skills.mjs`,
`AGENTS.md`, `.github/workflows/ci.yml`, and the installed Fluent/Griffel runtime sources referenced
by the audit clusters.

### Summary by Dimension

| #   | Dimension              | Findings | Highest Severity |
| --- | ---------------------- | -------- | ---------------- |
| 1   | Ambiguities            | 1        | 🟡 MINOR         |
| 2   | Implicit Assumptions   | 0        | —                |
| 3   | Logical Contradictions | 1        | 🟠 MAJOR         |
| 4   | Completeness Gaps      | 3        | 🟡 MINOR         |
| 5   | Dependency Issues      | 0        | —                |
| 6   | Feasibility Concerns   | 1        | 🟠 MAJOR         |
| 7   | Testability            | 3        | 🟠 MAJOR         |
| 8   | Security Blind Spots   | 0        | —                |
| 9   | Edge Cases             | 0        | —                |
| 10  | Scope Creep Indicators | 0        | —                |
| 11  | Ordering & Sequencing  | 0        | —                |
| 12  | Consistency            | 6        | 🟡 MINOR         |
| 13  | Codebase Alignment     | 2        | 🟡 MINOR         |

### Summary by Severity

| Severity    | Count  | Status           |
| ----------- | ------ | ---------------- |
| CRITICAL    | 0      | —                |
| MAJOR       | 3      | all resolved     |
| MINOR       | 12     | all resolved     |
| OBSERVATION | 2      | all resolved     |
| **Total**   | **17** | **all resolved** |

---

### PF-001: ST-5 expected actions without supplying `actions` 🟠 MAJOR

**Dimension:** 3 — Logical Contradictions (also Testability)
**Location:** `07-testing-strategy.md` ST-5 and ST-1
**Codebase Evidence:** `useCollapsibleSection.ts:141-142` hides actions only when supplied;
existing oracle `test/collapsible-section.spec.test.tsx:240-254` supplies `actions={<button>Edit</button>}`.
**The Problem:** ST-5 expected "actions disappear immediately" from a scenario with no `actions`;
ST-1 asserted header/actions DOM invariance without a baseline.
**Options:** A) Add the action button to ST-5 and make ST-1 self-contained (Recommended); B) remove
the action clauses.
**Recommendation:** Option A.
**User Decision:** Resolved — Authority: AI — delegated by `--auto-design`; Eligibility: in-scope
plan-document test-oracle correction; Objective: make the immutable ST-5 scenario internally
consistent; Decision: Option A; Evidence: code and existing oracle above; Rejected alternatives: B
would drop action lifecycle coverage; Strongest counterargument: ST-5 could focus only on the body,
but the acceptance requires unchanged action behavior; Confidence: High; Hardening: not required
(low-stakes oracle correction); Policy version: 1; Root invocation ID:
deliver-collapsible-section-issue-3-20261225; Reopen triggers: spec tests reveal another missing
fixture input. **Applied** and verified in iteration 2.

### PF-002: Quick Reference and existing README example contradicted AR-3 🟡 MINOR

**Dimension:** 12 — Consistency
**Location:** `00-index.md` Quick Reference; `03-01-collapsible-section-body-padding.md` docs;
`99-execution-plan.md` task 1.3.3; existing `packages/react-components/README.md:221-242`
**Codebase Evidence:** `DescriptionList/useDescriptionListStyles.styles.ts:20-23` resets padding to
0; AR-3 assigns description lists to `'medium'`.
**The Problem:** The default `'none'` example used a `DescriptionList`, and the existing README
example also rendered a description list without `bodyPadding`.
**Options:** A) Remove the conflicting default example, keep DescriptionList under `'medium'`, and
update the existing README example (Recommended); B) leave examples unchanged.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document note (root ID
deliver-collapsible-section-issue-3-20261225; eligibility: in-scope plan-document consistency
fix); applied and verified in iteration 2.

### PF-003: Story task did not carry AR-3's when-to-use requirement 🟡 MINOR

**Dimension:** 12 — Consistency
**Location:** `03-01-collapsible-section-body-padding.md` Story requirements; `99-execution-plan.md` task 1.3.2
**Codebase Evidence:** AR-3 states "The README, story and skill note state both cases"; the spec and
task only required showing both values.
**The Problem:** An executor could satisfy the task without labels or guidance for choosing values.
**Options:** A) Require story labels/description mapping each value to its use case (Recommended);
B) narrow AR-3.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document note (root ID
deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-004: Session 1.2 verification omitted the red browser spec 🟡 MINOR

**Dimension:** 12 — Consistency
**Location:** `99-execution-plan.md` task 1.2.3 / Session 1.2 Verify
**Codebase Evidence:** `07-testing-strategy.md` targeted browser command exists; Session 1.1 makes
ST-8–ST-11 red and Session 1.2 claims to restore green.
**The Problem:** ST-8–ST-11 were not verified green until the final gate.
**Options:** A) Add the targeted browser check to Session 1.2 (Recommended); B) defer explicitly.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document note (root ID
deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-005: ST-10 used undefined "permanent content host" 🔵/🟡 MINOR

**Dimension:** 1 — Ambiguities
**Location:** `07-testing-strategy.md` ST-10
**Codebase Evidence:** `renderCollapsibleSection.tsx:53-63` renders the stable `aria-controls`
host; `test/collapsible-section.impl.test.tsx:87-93` calls it the generic host.
**The Problem:** The spec author received no definition of the host expectation.
**Options:** A) Rephrase ST-10 around the disclosure's `aria-controls` target host (Recommended);
B) drop the host clause.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document note (root ID
deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-006: Coverage map provenance did not mention AR-6 and AR-7 🔵 OBSERVATION

**Dimension:** 12 — Consistency
**Location:** `00-ambiguity-register.md` and `00-index.md` coverage source notes
**Codebase Evidence:** Not applicable; plan traceability.
**The Problem:** The source note mapped only AR-1–AR-5; AR-6/AR-7 origins were implicit.
**Options:** A) Clarify AR-6/AR-7 as direct planning decisions outside the hunt (Recommended);
B) leave as is.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated plan-document clarification (root ID
deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-007: Class-list and global stylesheet assertions were false or brittle 🟠 MAJOR

**Dimension:** 6 — Feasibility Concerns (also Testability and Codebase Alignment)
**Location:** `07-testing-strategy.md` ST-1–ST-4 and ST-7; `03-01-collapsible-section-body-padding.md` Styling and Testing Requirements
**Codebase Evidence:** Griffel `mergeClasses` combines sequence hashes and atomic classes;
`makeStyles` inserts all slot rules on first use so medium rules exist even for a `'none'` render;
the existing helper concatenates every stylesheet rule including Fluent's own physical padding
declarations (`test/collapsible-section.impl.test.tsx:14-19`); repository testing guidance
assigns class/style assertions to implementation tests (`skills/fluentui-components/references/testing.md:51-67`).
**The Problem:** ST-3 assumed one additional class and base class preservation; ST-7 and the spec
asserted whole-stylesheet absence of medium/physical padding; ST-1–ST-4 made class lists part of
the immutable jsdom oracle.
**Options:** A) Keep jsdom spec cases at the consumer-observable DOM/focus/lifecycle boundary and
move class/style assertions to ST-7 scoped to body-applied classes/rules, ignoring `___` debug
classes (Recommended); B) keep class assertions in the spec with normalized class filtering.
**Recommendation:** Option A.
**User Decision:** Resolved — Authority: AI — delegated by `--auto-design`; Eligibility:
in-scope testing-strategy and plan-document correction preserving the immutable oracle;
Objective: make every spec assertion true against Griffel's actual output and the repository's
testing convention; Decision: Option A; Evidence: Griffel runtime and repo testing guidance
above; Rejected alternatives: B keeps brittle class composition in an immutable spec oracle;
Strongest counterargument: the spec oracle loses direct class visibility, but ST-7 and browser
ST-8–ST-11 prove styling and geometry; Confidence: High; Hardening: not required (in-scope plan
testability correction); Policy version: 1; Root invocation ID:
deliver-collapsible-section-issue-3-20261225; Reopen triggers: ST-7 implementation cannot isolate
body-applied rules or a spec assertion needs class details. **Applied** and verified in
iteration 2.

### PF-008: Two skill-document line references were imprecise 🟡 MINOR

**Dimension:** 13 — Codebase Alignment
**Location:** `00-ambiguity-register.md` AR-1 Evidence; `00-index.md` Specialist Agents evidence
**Codebase Evidence:** `skills/fluentui-components/references/styling.md:130-142` is layout
negotiation; `SKILL.md:47-59` is the house pattern table.
**The Problem:** Cited ranges overlapped but did not identify the intended sections.
**Options:** A) Correct the ranges (Recommended); B) leave.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-009: Gate omitted packaged-skill/pack checks and matrix deferral 🟡 MINOR

**Dimension:** 4 — Completeness Gaps
**Location:** `07-testing-strategy.md` Verification Commands; `99-execution-plan.md` task 1.3.4 and Success Criteria
**Codebase Evidence:** `.github/workflows/ci.yml` runs `verify`, `skills:check`, `pack:check`,
`test:browser:all` matrix and Storybook; root scripts expose all commands.
**The Problem:** Plan changed `skills/` but did not name `skills:check`/`pack:check`, and only
named Chromium browser testing without saying how the matrix is covered.
**Options:** A) Add local `skills:check`/`pack:check` and specify matrix is run when available
else recorded CI-owned (Recommended); B) add all commands unconditionally; C) leave.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-010: Plan and roadmap markdown failed format:check 🟡 MINOR

**Dimension:** 4 — Completeness Gaps
**Location:** plan folder markdown and `codeops/features/collapsible-section/00-roadmap.md`
**Codebase Evidence:** `package.json:26,31` runs Prettier check in `pnpm verify`; files failed on the audit tree.
**The Problem:** The declared full gate would fail on unformatted planning artifacts.
**Options:** A) Format plan/roadmap artifacts before execution (Recommended); B) add formatting to task 1.3.4.
**Recommendation:** Option A (and task 1.3.4 now also says format intended changes).
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); formatting applied and checked.

### PF-011: No ST case for changing bodyPadding while collapsed 🔵 OBSERVATION

**Dimension:** 4 — Completeness Gaps
**Location:** `07-testing-strategy.md` ST-4–ST-5/ST-10; `03-01-collapsible-section-body-padding.md` State table
**Codebase Evidence:** `03-01` specifies the collapsed prop-change behavior; body unmounts after
exit (`renderCollapsibleSection.tsx:53-61`); ST-4 only rerendered while expanded.
**The Problem:** A specified edge case had no oracle.
**Options:** A) Add a collapsed prop-change case (Recommended); B) remove the state claim.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated plan-document correction (root ID
deliver-collapsible-section-issue-3-20261225); ST-11 added and verified in iteration 2.

### PF-012: Browser token checks could not distinguish equal 12px tokens 🟡 MINOR

**Dimension:** 7 — Testability
**Location:** `07-testing-strategy.md` ST-8/ST-9 and Test Data
**Codebase Evidence:** In `webLightTheme`, `spacingHorizontalM` and `spacingVerticalM` both
resolve to 12px; token strings are `var(--spacing*)`.
**The Problem:** Comparing computed pixels alone could pass with swapped tokens or hard-coded values.
**Options:** A) Resolve expected values from the theme object/probe and assign exact token identity
to body-scoped ST-7 (Recommended); B) add a custom theme with distinct values.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-013: RTL browser test could pass while rendering LTR 🟠 MAJOR

**Dimension:** 7 — Testability (also Web application lens)
**Location:** `07-testing-strategy.md` ST-9 and Test Data
**Codebase Evidence:** `FluentProvider` defaults `dir` to `ltr` and renders it on its root
(`@fluentui/react-provider`); a `dir="rtl"` wrapper outside the provider is overridden; symmetric
inline padding cannot detect LTR.
**The Problem:** ST-9 did not state where the RTL container sits and did not assert computed
`direction`.
**Options:** A) Set `dir="rtl"` on FluentProvider (or an inner wrapper) and assert computed
`direction === 'rtl'` before checking padding (Recommended); B) leave placement to the spec author.
**Recommendation:** Option A.
**User Decision:** Resolved — Authority: AI — delegated by `--auto-design`; Eligibility:
in-scope test-strategy correction for the accepted RTL acceptance criterion; Objective: make RTL
evidence non-vacuous; Decision: Option A; Evidence: installed FluentProvider source and
`FluentProviderProps`; Rejected alternatives: B can silently render LTR; Strongest
counterargument: the padding is symmetric so direction does not change its value, but the
acceptance explicitly requires RTL correctness; Confidence: High; Hardening: not required
(plan test correction); Policy version: 1; Root invocation ID:
deliver-collapsible-section-issue-3-20261225; Reopen triggers: fixture changes provider placement
or a browser engine reports different `direction`. **Applied** and verified in iteration 2.

### PF-014: Medium-mode focus recovery was not directly tested 🟡 MINOR

**Dimension:** 7 — Testability
**Location:** `07-testing-strategy.md` ST-4/ST-5/ST-10
**Codebase Evidence:** Existing focus-recovery oracle runs only with default padding
(`test/collapsible-section-accessibility.spec.test.tsx`); recovery effect depends on `bodyRef`.
**The Problem:** AC5 requires unchanged focus recovery for both values; no medium case proved it.
**Options:** A) Add a medium-mode focus-recovery case (Recommended); B) rely on shared code path.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document note (root ID
deliver-collapsible-section-issue-3-20261225); ST-12 added and verified in iteration 2.

### PF-015: README native-props row would omit bodyPadding from owned props 🟡 MINOR

**Dimension:** 13 — Codebase Alignment
**Location:** `03-01-collapsible-section-body-padding.md` Documentation requirements; README row at `packages/react-components/README.md:219`
**Codebase Evidence:** README currently lists owned exceptions `title`, `children`,
`dangerouslySetInnerHTML`; `bodyPadding` is destructured and consumed by the hook.
**The Problem:** The row would be inaccurate after adding the owned prop.
**Options:** A) Update the row to list `bodyPadding` as owned (Recommended); B) leave row.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and verified in iteration 2.

### PF-016: 02-current-state test-case ranges were stale 🟡 MINOR (iteration 2)

**Dimension:** 12 — Consistency
**Location:** `02-current-state.md:31-32`
**Codebase Evidence:** `07-testing-strategy.md` maps the jsdom spec to ST-1–ST-6 and ST-12 and the
browser spec to ST-8–ST-11; `02-current-state.md` still said ST-1–ST-6 and ST-8–ST-10.
**The Problem:** An executor could miss ST-12 and ST-11 from the file mapping.
**Options:** A) Update the ranges to match 07 (Recommended); B) point to 07.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and directly verified.

### PF-017: Verification checklist "or" weakened mandatory checks 🟡 MINOR (iteration 2)

**Dimension:** 12 — Consistency
**Location:** `07-testing-strategy.md` Verification Checklist
**Codebase Evidence:** The gate requires `skills:check` and `pack:check` always; only the
cross-browser matrix is conditional on local browser availability.
**The Problem:** The "pass, or matrix recorded CI-owned" wording could be read as letting a
matrix deferral replace mandatory packaged-skill and pack checks.
**Options:** A) Reword so skill/pack checks are mandatory and only the matrix is conditionally
CI-owned (Recommended); B) split into two checklist items.
**Recommendation:** Option A.
**User Decision:** Resolved — deliver+auto-design delegated minor plan-document correction
(root ID deliver-collapsible-section-issue-3-20261225); applied and directly verified.

---

## Resolution Ledger

| Finding | Severity       | Ruling                                              | Verification                     |
| ------- | -------------- | --------------------------------------------------- | -------------------------------- |
| PF-001  | 🟠 MAJOR       | Resolved — AI delegated by `--auto-design`; applied | Iteration 2 verified fixed       |
| PF-002  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-003  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-004  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-005  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-006  | 🔵 OBSERVATION | Resolved — deliver+auto-design note; applied        | Iteration 2 verified fixed       |
| PF-007  | 🟠 MAJOR       | Resolved — AI delegated by `--auto-design`; applied | Iteration 2 verified fixed       |
| PF-008  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-009  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-010  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Formatted; Prettier check passed |
| PF-011  | 🔵 OBSERVATION | Resolved — deliver+auto-design note; applied        | Iteration 2 verified fixed       |
| PF-012  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-013  | 🟠 MAJOR       | Resolved — AI delegated by `--auto-design`; applied | Iteration 2 verified fixed       |
| PF-014  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-015  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Iteration 2 verified fixed       |
| PF-016  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Direct edit verified             |
| PF-017  | 🟡 MINOR       | Resolved — deliver+auto-design minor note; applied  | Direct edit verified             |

## Issue candidates

| ID  | Kind | Severity | Fingerprint | Path | State |
| --- | ---- | -------- | ----------- | ---- | ----- |
| —   | —    | —        | —           | —    | none  |

No Deferred findings; no candidates.

## Issue candidate drafts

None.
