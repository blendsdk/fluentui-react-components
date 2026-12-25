# CollapsibleSection Body Padding Implementation Plan

> **Feature**: `collapsible-section` — optional body padding for the disclosure card
> **Status**: Planning Complete
> **Created**: 2026-12-25
> **Implements**: gh:3
> **CodeOps Artifact Schema**: 1

## Overview

Add an optional `bodyPadding` property to `CollapsibleSection` so applications can inset body
content without moving the header, chevron or actions. The default `'none'` keeps the current
layout for full-width content; `'medium'` insets the body on both sides and at the bottom with
Fluent tokens for forms, description lists and plain text. This is an additive change to one
presentational component plus its tests, story and documentation.

The plan is derived from issue `gh:3`, whose owner-authored scope and acceptance criteria are the
confirmed baseline. The Zero-Ambiguity Gate passed with seven recorded decisions; this document
and the other plan files are the planning output, not implementation evidence.

## Minimum-Sufficient Baseline

**Original goal:** Let `CollapsibleSection` optionally pad its body so content without its own
inset lines up inside the Card, without changing existing usage or moving the header.

**Smallest viable design:** Add one optional prop `bodyPadding?: 'none' | 'medium'` resolved in the
existing state/styles hooks into a conditional class on the existing body `div`; document it in
the package README, bundled skill styling reference and one story variant; prove layout and RTL
with the existing browser test harness and jsdom tests.

**Excluded machinery:** No new wrapper element, dependency, context, style system, test runner,
story generator or generalized padding API. The existing Griffel, Vitest and browser configs are
reused.

**Approved complexity:** None.

## Planning Coverage

> **Coverage**: 4/4 clusters · 12/12 categories · 5 merged candidates · 3 residual limits · Effort: high→unavailable · Independence: uniform-effort
> **Freshness**: Coverage as of 2026-12-25; artifacts gh:3 baseline, `packages/react-components/src/components/CollapsibleSection/`, `test/collapsible-section*.test.tsx`, `packages/react-components/README.md`, `skills/fluentui-components/`

| Cluster | Area                  | Examined                                                                                         | Not examined / limit                                                            | Candidates                 | Notes / limit                                                                                             | Confidence |
| ------- | --------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- |
| C1      | Product and scope     | Component files, tests, stories, README, bundled skill layout                                    | No runtime/browser rendering; no RD exists; generated skill mirror not reopened | CV-001, CV-002, CV-003 (3) | Merged to AR-1, AR-2, AR-3; no optional scope proposed                                                    | high       |
| C2      | Behavior and edges    | Types, hook, renderer, styles, tests, story, README, skill docs                                  | No tests, browser suite or Storybook run during hunt                            | CV-001–CV-004 (4)          | Merged: tokens → AR-2, prop ownership → AR-4, browser evidence → AR-5, skill target → AR-1                | high       |
| C3      | Technical and data    | Props/state, styles/render, existing test/pin structure, Fluent primitive style sources          | No tests or browser run; no prior plan text for this change                     | CV-001, CV-002, CV-003 (3) | Merged: skill target → AR-1, prop ownership/no wrapper → AR-4, class composition → AR-4; prop name → AR-6 | high       |
| C4      | Risk and stakeholders | Component impact surface, test/pin scope, README, skill packaging and sync script, risk boundary | Read-only audit; no browser layout/motion run; no separate RD                   | CV-001, CV-002 (2)         | Security/compliance: no material gap; merged to AR-1 and AR-5                                             | medium     |

**Source note:** C1 CV-001 + C2 CV-004 + C3 CV-001 + C4 CV-001 → AR-1; C1 CV-002 + C2 CV-001 → AR-2 (issue baseline); C1 CV-003 → AR-3 (issue baseline); C2 CV-002 + C3 CV-002 + C3 CV-003 → AR-4; C2 CV-003 + C4 CV-002 → AR-5. AR-6 (prop name, from the issue proposal) and AR-7 (test placement preserving the existing oracle) are direct planning decisions recorded outside the four-cluster hunt. All 12 categories were checked; the remaining categories produced no material gaps.

**Fallback disclosure:** The named `preflight-auditor` agent was unavailable, so the four clusters
ran as `general` subagents with complete dynamic packets. All four reported `Applied: unavailable`
for the effort marker; the run records `Effort: high→unavailable`.

## Document Index

| #   | Document                                                             | Description                                      |
| --- | -------------------------------------------------------------------- | ------------------------------------------------ |
| AR  | [Ambiguity Register](00-ambiguity-register.md)                       | Zero-Ambiguity Gate decisions and coverage map   |
| 00  | [Index](00-index.md)                                                 | This document — overview and navigation          |
| 01  | [Requirements](01-requirements.md)                                   | Requirements, scope and acceptance criteria      |
| 02  | [Current State](02-current-state.md)                                 | Existing component analysis and gaps             |
| 03  | [Component Specification](03-01-collapsible-section-body-padding.md) | Public contract, styles, state and documentation |
| 07  | [Testing Strategy](07-testing-strategy.md)                           | Specification cases and verification             |
| 99  | [Execution Plan](99-execution-plan.md)                               | Phases, sessions and task checklist              |

## Quick Reference

### Usage Examples

```tsx
import { CollapsibleSection } from '@blendsdk/fluentui-react-components';
import { DescriptionList, DescriptionListItem } from '@blendsdk/fluentui-react-components';

{
  /* Padded body for forms, description lists and plain text. */
}
<CollapsibleSection title="General" bodyPadding="medium">
  <DescriptionList layout="columns">
    <DescriptionListItem label="Name">Alex Morgan</DescriptionListItem>
    <DescriptionListItem label="Plan">Pro</DescriptionListItem>
  </DescriptionList>
</CollapsibleSection>;
```

Omit `bodyPadding` (or pass `'none'`) for full-width content such as a grid that already supplies
its own cell padding; see AR-3.

### Key Decisions

| Decision                       | Outcome                                                                                    | AR         |
| ------------------------------ | ------------------------------------------------------------------------------------------ | ---------- |
| Public prop                    | `bodyPadding?: 'none' \| 'medium'`, default `'none'`                                       | AR-6       |
| Medium token mapping           | Keep top `spacingVerticalS`; add `spacingHorizontalM` inline and `spacingVerticalM` bottom | AR-2       |
| Use-case guidance              | `'none'` for self-padded/full-width content; `'medium'` for forms, description lists, text | AR-3       |
| Prop ownership and application | Destructure in hook, style the existing body `div` with a conditional class; no wrapper    | AR-4       |
| Verification surface           | New jsdom spec plus browser spec using existing config; extend impl CSS assertions         | AR-5, AR-7 |
| Bundled skill documentation    | Concise usage note in `skills/fluentui-components/references/styling.md`                   | AR-1       |

## Domain Lenses

Re-selected before decomposition using `.opencode/references/domains/selection.md`:

| Lens            | Application to this plan                                                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web application | Browser UI component: layout geometry, RTL logical properties, focus recovery, disclosure state, accessibility and CSS tokens. No network, authentication or server behavior is introduced. |
| Other lenses    | Not selected: no parser/compiler, financial calculation, persistent data/migration or distributed/concurrent concern is introduced.                                                         |

## Specialist Agents

**None** — the capability-gap check found no gap a standing specialist would close.

_Detection evidence:_ `skills/fluentui-components/SKILL.md:47-59` already owns the house component
pattern; the change is one additive presentational prop with existing tests and Storybook guidance.
The quality-profile reviewer and auditor roles receive the complete plan and code excerpts; no
recurring domain-specific checklist or unique evidence source justifies a new specialist.

## Related Files

Paths are relative to the repository root.

| Path                                                                                                 | Planned change                            |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| `packages/react-components/src/components/CollapsibleSection/CollapsibleSection.types.ts`            | Documented optional `bodyPadding` prop    |
| `packages/react-components/src/components/CollapsibleSection/useCollapsibleSection.ts`               | Consume/default prop; pass to styles hook |
| `packages/react-components/src/components/CollapsibleSection/useCollapsibleSectionStyles.styles.ts`  | Add medium body variant and merge classes |
| `packages/react-components/src/components/CollapsibleSection/stories/CollapsibleSection.stories.tsx` | Add body-padding story variant            |
| `packages/react-components/test/collapsible-section-body-padding.spec.test.tsx`                      | New jsdom contract oracle                 |
| `packages/react-components/test/browser/collapsible-section-body-padding.spec.browser.test.tsx`      | New browser layout/RTL evidence           |
| `packages/react-components/test/collapsible-section.impl.test.tsx`                                   | Extended generated-CSS assertions         |
| `packages/react-components/README.md`                                                                | Props row, usage guidance and example     |
| `skills/fluentui-components/references/styling.md`                                                   | Concise body-padding usage note           |

## Readiness

All required plan documents exist, the register has no open material decisions, and specification
tests are ordered before implementation. `Implements: gh:3` links the issue baseline. Preflight
remains the independent readiness audit; execution owns the task checkboxes and final gates.
