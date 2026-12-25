# Requirements: CollapsibleSection Body Padding

> **Document**: 01-requirements.md
> **Parent**: [Index](00-index.md)

## Issue sources

| Ref  | External | Provenance                                                                                                |
| ---- | -------- | --------------------------------------------------------------------------------------------------------- |
| gh:3 | no       | Owner-authored enhancement request with problem statement, proposal and acceptance criteria; paraphrased. |

## Feature Overview

`CollapsibleSection` currently has only the small Card's horizontal inset and a small top gap on
its body. Full-width content such as a grid looks right, but forms, description lists and plain
text sit too close to the Card edge and do not line up with the section heading. Applications
work around this by wrapping body content in their own padded element.

This change adds an optional `bodyPadding` property that controls padding around the body content
only. The header, chevron and actions must not move. Existing usage without the property renders
exactly as before.

## Functional Requirements

### Must Have

- [ ] **R1 — Optional prop.** `CollapsibleSectionProps` gains
      `bodyPadding?: 'none' | 'medium'`, defaulting to `'none'` (AR-6).
- [ ] **R2 — Unchanged default.** Omitting `bodyPadding` or passing `'none'` renders the current
      DOM and styling exactly; the body wrapper gets no additional padding beyond today's top
      spacing, and no medium class is applied (AR-2).
- [ ] **R3 — Medium inset.** `'medium'` adds `spacingHorizontalM` on both inline sides and
      `spacingVerticalM` at the block end of the body, preserving the existing
      `spacingVerticalS` top spacing; declarations use logical properties so right-to-left layouts
      are correct (AR-2).
- [ ] **R4 — Body only.** Padding applies to the existing body wrapper `div`; the header row,
      heading button, chevron and `actions` keep their structure, classes and geometry. No new
      wrapper element is added, and `bodyPadding` is consumed before native root props are spread
      so no DOM attribute leaks (AR-4).
- [ ] **R5 — Lifecycle unchanged.** Collapse and expand behavior, Fluent's exit animation, body
      unmount/remount and local focus recovery behave identically for both values; changing the
      prop between renders updates only the body class (AR-4).
- [ ] **R6 — Documentation and story.** The package README documents the prop (type, default,
      when to use each value, example), updates the existing DescriptionList example to `'medium'`
      and lists `bodyPadding` as an owned prop that does not pass to the root; the bundled
      `fluentui-components` skill's styling reference carries concise usage guidance for both
      values; Storybook includes a labeled variant showing both values and stating when to use
      each (AR-1, AR-3).
- [ ] **R7 — Tests.** New jsdom specification tests (observable DOM, focus, lifecycle, type pins),
      a real-browser specification test covering theme-resolved layout, explicit RTL direction,
      header geometry and collapsed prop changes using the existing browser config, and
      body-scoped generated-CSS assertions in the implementation test cover the contract without
      changing existing specification oracles (AR-5, AR-7).

### Should Have

- None beyond the confirmed scope.

### Won't Have (Out of Scope)

- Additional padding values, per-side padding props or numeric/rem-based padding.
- Padding on the header, Card, chevron or actions, or a configurable Card inset.
- A new wrapper element, context, style system or dependency.
- Runtime validation or warnings for invalid values; TypeScript pins the accepted union (AR-6).
- Changing existing default spacing, anatomy or the package export surface.

## Technical Requirements

### Compatibility

- Additive optional prop only; existing consumers and all existing CollapsibleSection
  specification tests remain valid unchanged (AR-6, AR-7).
- No new public exports beyond the added property on `CollapsibleSectionProps`.

### Accessibility and Localization

- Heading semantics, disclosure button context, action placement and focus recovery must not
  change (R4, R5).
- Padding uses logical properties (`paddingInline`, `paddingBlockEnd`) so it follows direction
  automatically; no new user-facing strings are introduced, and all copy remains application-owned.

### Performance and Security

- The variant is a static Griffel class; no per-instance CSS injection or JavaScript measurement.
- No user input, HTML parsing, network, persistence, authentication or secret boundary is added.
  Input validation is the TypeScript prop union only (AR-6); server-side controls are not
  applicable to this presentational library change.

## Scope Decisions

| Decision                      | Options Considered                                                        | Chosen                                                                                                      | Rationale                                                                            | AR Ref     |
| ----------------------------- | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------- |
| Public prop name and type     | `bodyPadding?: 'none' \| 'medium'`; other name; boolean                   | `bodyPadding?: 'none' \| 'medium'`, default `'none'`                                                        | Matches the issue proposal and named variants; additive and clear                    | AR-6       |
| Medium token mapping          | Keep top S + inline M + bottom M; M on all sides; S on all sides          | Keep top `spacingVerticalS`; add `paddingInline: spacingHorizontalM`, `paddingBlockEnd: spacingVerticalM`   | Matches the issue text and preserves the existing default top rhythm                 | AR-2       |
| Use-case guidance             | Self-padded content vs forms/text; density-based; geometry only           | `'none'` for full-width/self-padded content such as grids; `'medium'` for forms, description lists and text | Matches the issue examples and gives consumers an actionable rule                    | AR-3       |
| Prop ownership and DOM target | Hook/default + class on existing body div; render filter; wrapper element | Destructure/default in hook, pass to styles hook, merge conditional body class on existing div              | Avoids DOM attribute leakage and preserves focus/panel DOM structure                 | AR-4       |
| Bundled skill documentation   | Note in `references/styling.md`; new reference file; README only          | Concise note in `skills/fluentui-components/references/styling.md`                                          | Satisfies the requirement in the existing layout/styling owner without a new surface | AR-1       |
| Verification surface          | Browser spec + jsdom; manual only; jsdom CSS only                         | New browser spec for computed layout/RTL/header geometry plus jsdom spec and impl CSS assertions            | Proves the geometric acceptance criteria with the existing browser harness           | AR-5, AR-7 |

> **Traceability:** Every scope decision references the Ambiguity Register entry that resolved it.
> See [00-ambiguity-register.md](00-ambiguity-register.md).

## Acceptance Criteria

1. [ ] Existing usage without `bodyPadding` renders exactly as before (R2, AR-2).
2. [ ] With `bodyPadding="medium"`, body content is inset on both sides and at the bottom using
       Fluent tokens (R3, AR-2).
3. [ ] The header, chevron and `actions` do not move when the property changes (R4).
4. [ ] Padding uses logical properties and is correct in right-to-left layouts (R3, AR-5).
5. [ ] Collapse and expand behavior, including animation and focus recovery, is unchanged (R5).
6. [ ] The property is covered by tests and documented in the README and bundled skill,
       including when to use each value; existing README examples and owned-props wording remain
       consistent (R6, R7).
7. [ ] Full verification, browser tests, packaged skill and pack checks, and Storybook build pass
       (or the cross-browser matrix is explicitly recorded as CI-owned) (R7).
