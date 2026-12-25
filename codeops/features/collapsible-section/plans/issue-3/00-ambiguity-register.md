# Ambiguity Register: issue-3

> **Status**: ✅ GATE PASSED — all 7 items resolved
> **Last Updated**: 2026-12-25 01:04

| #    | Category             | Ambiguity / Gap                                                                                                                | Options Presented                                                                                                                                                                                                                                                      | User Decision                                                                                                           | Status      |
| ---- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----------- |
| AR-1 | Integration points   | Which bundled skill artifact carries the required "when to use each value" guidance?                                           | A) Add a concise body-padding usage note to `skills/fluentui-components/references/styling.md` (recommended); B) add a new reference file; C) keep usage guidance in README only                                                                                       | A — Authority: AI — delegated by `--auto-design` (full provenance in Resolution Notes)                                  | ✅ Resolved |
| AR-2 | Behavioral gaps      | Which exact tokens define `bodyPadding="medium"`, and does the existing top spacing remain?                                    | A) Keep `paddingBlockStart: spacingVerticalS`; add `paddingInline: spacingHorizontalM` and `paddingBlockEnd: spacingVerticalM` (recommended); B) medium on all four edges; C) small on all edges                                                                       | A — confirmed by the issue baseline gh:3 and delegated as an eligible technical detail (provenance in Resolution Notes) | ✅ Resolved |
| AR-3 | UX & presentation    | What concrete content decides between `bodyPadding="none"` and `bodyPadding="medium"`?                                         | A) `'none'` (default) for full-width content that supplies its own padding (DataGrid) or must sit flush; `'medium'` for forms, description lists and plain text (recommended); B) density-based guidance; C) geometry only                                             | A — confirmed by the issue baseline gh:3 (provenance in Resolution Notes)                                               | ✅ Resolved |
| AR-4 | Technical unknowns   | How is `bodyPadding` owned and applied without leaking a DOM attribute, moving the header or changing collapse/focus behavior? | A) Destructure `bodyPadding = 'none'` in the hook, pass it to the styles hook, and merge a conditional body class on the existing body `div` (recommended); B) filter in render; C) add a wrapper element                                                              | A — Authority: AI — delegated by `--auto-design` (full provenance in Resolution Notes)                                  | ✅ Resolved |
| AR-5 | Non-functional gaps  | How is the geometric and RTL acceptance evidence produced?                                                                     | A) Add a focused browser spec under `test/browser/` using the existing browser config, plus jsdom contract and internal CSS assertions (recommended); B) manual Storybook checklist only; C) jsdom CSS text assertions only                                            | A — Authority: AI — delegated by `--auto-design` (full provenance in Resolution Notes)                                  | ✅ Resolved |
| AR-6 | Naming & terminology | What is the public prop's name, type and default?                                                                              | A) `bodyPadding?: 'none' \| 'medium'`, default `'none'` (recommended; matches the issue proposal); B) another name; C) boolean prop                                                                                                                                    | A — Authority: AI — delegated by `--auto-design`, within the confirmed issue scope (provenance in Resolution Notes)     | ✅ Resolved |
| AR-7 | Technical (testing)  | Where are the new tests placed without modifying the existing immutable specification oracle?                                  | A) New `test/collapsible-section-body-padding.spec.test.tsx` and browser spec; add internal CSS coverage to the existing impl test; leave existing spec files and `package-exports.spec.test.ts` unchanged (recommended); B) append to the existing 299-line spec file | A — Authority: AI — delegated by `--auto-design` (full provenance in Resolution Notes)                                  | ✅ Resolved |

## Coverage Map

> **Coverage**: 4/4 clusters · 12/12 categories · 5 merged candidates · 3 residual limits · Effort: high→unavailable · Independence: uniform-effort
> **Freshness**: Coverage as of 2026-12-25; artifacts gh:3 baseline, `packages/react-components/src/components/CollapsibleSection/`, `test/collapsible-section*.test.tsx`, `packages/react-components/README.md`, `skills/fluentui-components/`

| Cluster | Area                  | Examined                                                                                         | Not examined / limit                                                            | Candidates                 | Notes / limit                                                                                             | Confidence |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- |
| C1      | Product and scope     | Component files, tests, stories, README, bundled skill layout                                    | No runtime/browser rendering; no RD exists; generated skill mirror not reopened | CV-001, CV-002, CV-003 (3) | Merged to AR-1, AR-2, AR-3; no optional scope proposed                                                    | high       |
| C2      | Behavior and edges    | Types, hook, renderer, styles, tests, story, README, skill docs                                  | No tests, browser suite or Storybook run during hunt                            | CV-001–CV-004 (4)          | Merged: tokens → AR-2, prop ownership → AR-4, browser evidence → AR-5, skill target → AR-1                | high       |
| C3      | Technical and data    | Props/state, styles/render, existing test/pin structure, Fluent primitive style sources          | No tests or browser run; no prior plan text for this change                     | CV-001, CV-002, CV-003 (3) | Merged: skill target → AR-1, prop ownership/no wrapper → AR-4, class composition → AR-4; prop name → AR-6 | high       |
| C4      | Risk and stakeholders | Component impact surface, test/pin scope, README, skill packaging and sync script, risk boundary | Read-only audit; no browser layout/motion run; no separate RD                   | CV-001, CV-002 (2)         | Security/compliance: no material gap; merged to AR-1 and AR-5                                             | medium     |

**Source note:** C1 CV-001 + C2 CV-004 + C3 CV-001 + C4 CV-001 → AR-1; C1 CV-002 + C2 CV-001 → AR-2 (issue baseline); C1 CV-003 → AR-3 (issue baseline); C2 CV-002 + C3 CV-002 + C3 CV-003 → AR-4; C2 CV-003 + C4 CV-002 → AR-5. AR-6 (prop name, from the issue proposal) and AR-7 (test placement preserving the existing oracle) are direct planning decisions recorded outside the four-cluster hunt. All 12 categories were checked; the remaining categories produced no material gaps.

**Fallback disclosure:** The named `preflight-auditor` agent was unavailable in this host, so the four clusters ran as `general` subagents with complete dynamic packets. All four reported `Applied: unavailable` for the effort marker; the run records `Effort: high→unavailable`.

## Resolution Notes

**AR-1**
Authority: AI — delegated by `--auto-design`
Eligibility: Documentation placement within the confirmed scope; does not change product behavior or the public contract.
Objective: Satisfy gh:3's acceptance requirement for README and bundled-skill documentation that says when to use each value.
Decision: Keep the full consumer contract in the package README (prop row, guidance and example). Add one concise usage note under the existing layout-negotiation section of `skills/fluentui-components/references/styling.md`, which is linked from `SKILL.md`; do not add a new skill or reference file.
Evidence: `skills/fluentui-components/SKILL.md:21-26` scopes the skill to authoring components; `skills/fluentui-components/references/styling.md:130-142` already owns container/child layout guidance; `AGENTS.md` says `packages/react-components/skills/` is generated from the top-level `skills/`; `scripts/sync-skills.mjs` mirrors that source.
Rejected alternatives: A new reference file adds a link surface and maintenance; README-only fails the stated acceptance criterion; duplicating the full API contract in the skill would drift from README/JSDoc.
Strongest counterargument: The skill is authoring-focused and component consumption belongs in README; adding consumer guidance could blur its scope. The note is deliberately limited to the layout choice and points to the README for the full contract.
Confidence: High — all four clusters independently identified the skill placement gap.
Hardening: Not required (documentation placement; low impact); in-context review only.
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: The skill's scope or packaged-skill ownership changes; review finds duplicated or misplaced guidance.

**AR-2**
Authority: AI — delegated by `--auto-design`, confirming the issue baseline gh:3
Eligibility: Concrete styling tokens within the confirmed scope; no behavior or scope change.
Objective: Implement `'medium'` as the issue specifies without altering existing `'none'` or top spacing.
Decision: Keep the existing `body` rule's `paddingBlockStart: tokens.spacingVerticalS`; add a medium variant with `paddingInline: tokens.spacingHorizontalM` and `paddingBlockEnd: tokens.spacingVerticalM`.
Evidence: `packages/react-components/src/components/CollapsibleSection/useCollapsibleSectionStyles.styles.ts:41-45`; gh:3 proposal names `spacingHorizontalM` on both sides and `spacingVerticalM` at the bottom; acceptance says existing usage is unchanged.
Rejected alternatives: Medium on all four edges changes the existing top gap; small on all edges contradicts the issue's token names.
Strongest counterargument: A complete medium preset could be expected for consistency; the issue wording says "adds" the horizontal and bottom spacing, so retaining the top S rule matches both the issue and unchanged default behavior.
Confidence: High — issue text is explicit.
Hardening: Not required (low-stakes token mapping fixed by the scope baseline).
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: Design review adopts a different spacing scale or issue guidance changes.

**AR-3**
Authority: User scope baseline from gh:3 (owner-authored), confirmed for this plan
Decision: `'none'` stays the default for grids and full-width content that provides its own cells/padding; `'medium'` is for forms, description lists and plain text that need separation from the Card edge. The README, story and skill note state both cases.
Evidence: gh:3 proposal and workaround examples; `packages/react-components/README.md:202-219` currently documents the props table.
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: New consumer use cases show the two-value guidance is insufficient.

**AR-4**
Authority: AI — delegated by `--auto-design`
Eligibility: Implementation mechanism; internal state/style wiring with no public compatibility break.
Objective: Apply the selected body inset to the body content only, without wrapper DOM or native-prop leakage, while preserving focus recovery and collapse animation.
Decision: Destructure `bodyPadding = 'none'` in `useCollapsibleSection` (so it never reaches `rootProps`), pass it to `useCollapsibleSectionStyles(bodyPadding)`, and return a merged `classes.body` that adds a `bodyMedium` class only for `'medium'`. The renderer continues to place the class on the existing body `div` with `bodyRef`; no new element or ref.
Evidence: `useCollapsibleSection.ts:70-80,153` currently spreads unknown props into `rootProps`; `renderCollapsibleSection.tsx:53-61` places `bodyRef` on the body div; `useCollapsibleSectionStyles.styles.ts:41-45` owns body/panel layout; `useCollapsibleSection.ts:103,127` depends on `bodyRef`.
Rejected alternatives: Filtering in render or leaving the prop in pass-through leaks an invalid DOM attribute; a wrapper changes the body DOM/focus boundary and may affect the panel lifecycle.
Strongest counterargument: Computing a variant class in the renderer is otherwise conventional; the styles hook already resolves classes and receives layout inputs in the house pattern (`skills/fluentui-components/references/styling.md:24-47`), so resolving it in the hook keeps the renderer pure.
Confidence: High
Hardening: Not required (small presentational prop; in-context review).
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: A future requirement adds a third padding value or per-side control; browser evidence shows a layout/focus regression.

**AR-5**
Authority: AI — delegated by `--auto-design`
Eligibility: Testing strategy using the existing browser harness and Vitest setup; no new dependencies or infrastructure.
Objective: Prove computed body inset, header/chevron/action invariance, RTL logical padding and unchanged collapse behavior with real layout, not only CSS text.
Decision: Add `test/browser/collapsible-section-body-padding.spec.browser.test.tsx` using the existing `vitest.browser.config.ts` (Chromium, and the CI matrix) for computed padding, explicit RTL provider direction, collapsed prop change and header geometry; keep jsdom specification tests (observable DOM/focus/lifecycle) and body-scoped generated-CSS impl assertions as fast checks.
Evidence: `packages/react-components/vitest.browser.config.ts:24` includes `test/browser/**/*.browser.test.tsx`; `packages/react-components/test/browser/` already runs Chromium/Firefox/WebKit in CI; `test/collapsible-section.impl.test.tsx:14-19,154-169` proves CSS text only; `stories/CollapsibleSection.stories.tsx:25-32` notes jsdom/build is not browser evidence.
Rejected alternatives: Manual checklist only is not reproducible in the deliver run; jsdom CSS assertions cannot prove computed/RTL layout.
Strongest counterargument: Adds a browser test to a component that previously relied on manual checks. The acceptance criteria are geometric and RTL-sensitive, and the harness already exists, so the small added test is the direct way to prove them without building infrastructure.
Confidence: High
Hardening: Not required (existing test harness; in-context review).
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: Browser suite cannot run in the target environment; CI matrix availability changes.

**AR-6**
Authority: AI — delegated by `--auto-design`, matching the issue proposal gh:3
Eligibility: Additive public prop naming within the confirmed scope; no breaking change.
Decision: `bodyPadding?: 'none' | 'medium'`, default `'none'`, exported through the existing `CollapsibleSectionProps` type; no new exported type alias.
Evidence: gh:3 proposal shows this exact signature; `CollapsibleSection.types.ts` owns the props; `test/package-exports.spec.test.ts:99-138` style for additive props.
Rejected alternatives: A differently named prop would deviate from the issue; a boolean would lose the named variant and default contract.
Strongest counterargument: The issue left the name open for discussion; the proposed name is clear and was the recommended choice before delivery.
Confidence: High
Hardening: Not required (low-risk additive optional prop).
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: Public API review requests a different name or value set before release.

**AR-7**
Authority: AI — delegated by `--auto-design`
Eligibility: Testing structure preserving the existing immutable specification oracle.
Decision: Create a new jsdom spec `test/collapsible-section-body-padding.spec.test.tsx` and a new browser spec; extend `test/collapsible-section.impl.test.tsx` with generated-CSS token/variant assertions. Do not edit existing spec files or `test/package-exports.spec.test.ts`; no existing expectation changes.
Evidence: existing spec files are 299 and 294 lines against the 300-line test signal; `collapsible-section.impl.test.tsx` is 170 lines; package tests split by concern.
Rejected alternatives: Appending to the 299-line spec would breach the test file-size signal and alter a frozen oracle file.
Strongest counterargument: Keeping new behavior in the same spec file can aid discovery; a new file matches the repository's test-per-concern naming and keeps the existing oracle untouched.
Confidence: High
Hardening: Not required (testing structure; no new harness).
Policy version: 1
Root invocation ID: deliver-collapsible-section-issue-3-20261225
Reopen triggers: The repository adopts a different test organization or the browser spec cannot run.

## Deliver questions

<!-- codeops:deliver-plan v1 issue=3 -->

Base: main

| Q   | AR  | Question | Options | Status | Answer | Comment |
| --- | --- | -------- | ------- | ------ | ------ | ------- |
