# Testing Strategy: CollapsibleSection Body Padding

> **Document**: 07-testing-strategy.md
> **Parent**: [Index](00-index.md)

## Testing Overview

### Coverage Goals

| Code type                       | Target                      |
| ------------------------------- | --------------------------- |
| Component contract and behavior | 90%                         |
| Styles and generated CSS        | 80%                         |
| Documentation and story         | Covered by review and build |

- Test names state behavior: `should [expected behavior] when [condition]`.
- Browser tests cover the geometric and RTL acceptance criteria; jsdom tests cover contract,
  lifecycle, focus recovery and prop ownership; implementation tests inspect the generated CSS
  rules applied to the body element.
- No new test harness or dependency is added; the browser spec uses the existing
  `test/browser/` configuration.

## Test Slices & Groups (optional)

N/A — full verify only. The repository has no test map. Targeted commands below are used during
execution red/green checks; the phase gate runs the full project verify, browser suite, packaged
skill check, pack check and Storybook build.

## 🚨 Specification Test Cases (MANDATORY — NON-NEGOTIABLE)

> These test cases are derived EXCLUSIVELY from requirements (`01-requirements.md`), the component
> spec (`03-01-collapsible-section-body-padding.md`), the issue baseline `gh:3` and the Ambiguity
> Register (`00-ambiguity-register.md`). They define expected behavior BEFORE implementation.
>
> **IMMUTABLE ORACLE RULE:** Do NOT modify these expectations to match the implementation. If the
> implementation does not match a spec case, the implementation is wrong — not the test.
>
> **Observable-boundary rule:** Jsdom specification tests assert consumer-observable DOM,
> attributes, events, focus and lifecycle only. Griffel class composition and generated rules are
> asserted in the implementation test (ST-7), scoped to the body element's applied classes; real
> computed geometry is asserted in the browser spec (ST-8–ST-11).

### CollapsibleSection Body Padding

| #     | Input / Scenario                                                                                                                                                                                                                                                                                                                       | Expected Output / Behavior                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Source                 |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| ST-1  | Render `<CollapsibleSection title="Details">Content</CollapsibleSection>` and a second section with `bodyPadding="none"` (no actions in either).                                                                                                                                                                                       | Both render the same consumer-observable DOM: one heading button and body wrapper with the content, no actions wrapper, no extra wrapper element and no `bodypadding` attribute on the card root; the omitted prop behaves as `'none'` (styling equality is proven by ST-7 and ST-8).                                                                                                                                                                                                                                                         | R2, AR-2, AR-4         |
| ST-2  | Render `<CollapsibleSection title="Details" bodyPadding="none">Content</CollapsibleSection>`.                                                                                                                                                                                                                                          | The prop is consumed as an owned prop: the card root has no `bodypadding` attribute, DOM structure is unchanged and no extra wrapper is inserted.                                                                                                                                                                                                                                                                                                                                                                                             | R2, AR-4               |
| ST-3  | Render two sections with identical title, actions and content; one omits `bodyPadding` (or uses `'none'`), the other uses `bodyPadding="medium"`.                                                                                                                                                                                      | The body wrapper holds the content in the same DOM position in both; the header row, heading button, chevron SVG and actions wrapper have identical tag names, attributes and DOM structure; the card root never has a `bodypadding` attribute; any styling change is confined to the body wrapper (asserted by ST-7 and ST-8).                                                                                                                                                                                                               | R3, R4, AR-2, AR-4     |
| ST-4  | Render a controlled section with a focused body input and a header action; rerender from `bodyPadding="none"` to `'medium'` and back while expanded.                                                                                                                                                                                   | `aria-expanded`, the header action's visibility, the input's focus, the collapse state and the `onCollapsedChange` call log are unchanged by the prop change.                                                                                                                                                                                                                                                                                                                                                                                 | R4, R5, AR-4           |
| ST-5  | Render `<CollapsibleSection title="Details" bodyPadding="medium" actions={<button>Edit</button>} onCollapsedChange={fn}>Content</CollapsibleSection>`; click the disclosure twice.                                                                                                                                                     | After the first click `aria-expanded` is `false`, the action disappears immediately, body content unmounts after the exit; after the second click `aria-expanded` is `true`, content and the action are visible again; `fn` was called with `[[true], [false]]`.                                                                                                                                                                                                                                                                              | R5, AR-4               |
| ST-6  | Compile-time type pins: `CollapsibleSectionProps` accepts an omitted `bodyPadding`, `'none'` and `'medium'`; `@ts-expect-error` cases pass `'large'`, `true` and `1`.                                                                                                                                                                  | Type-check accepts the two documented string values and omission, and rejects every unsupported value at compile time.                                                                                                                                                                                                                                                                                                                                                                                                                        | R1, AR-6               |
| ST-7  | Implementation test: render default/none and medium sections; collect generated CSS rules referenced by each body wrapper's applied classes (ignore Griffel `___` debug sequence classes and unrelated Fluent/page rules).                                                                                                             | Default/none body applied rules include `padding-block-start: var(--spacingVerticalS)` and do not include `padding-inline: var(--spacingHorizontalM)` or `padding-block-end: var(--spacingVerticalM)`; medium body applied rules include both medium logical declarations; neither body's applied rules introduce physical `padding-left`, `padding-right` or `padding-bottom`; header row, heading button, chevron and actions class sets (excluding `___` classes) are equal between values, while only the body wrapper class set differs. | R3, R4, AR-2, AR-4     |
| ST-8  | Browser: render two real-theme sections with identical width and content, one `'none'` and one `'medium'`, with an action button and a chevron. Resolve expected spacing from `webLightTheme.spacingHorizontalM` and `webLightTheme.spacingVerticalM` (or a computed-style probe), not from parsed token strings or hard-coded pixels. | Medium computed `paddingInlineStart`, `paddingInlineEnd` and `paddingBlockEnd` exceed none's by the resolved horizontal/vertical theme values; `paddingBlockStart` is equal; header button, chevron and action geometry relative to the card root are unchanged between values. Exact `var(--spacingHorizontalM)`/`var(--spacingVerticalM)` identity is owned by ST-7.                                                                                                                                                                        | R2, R3, R4, AR-2, AR-5 |
| ST-9  | Browser: repeat ST-8 inside `<FluentProvider theme={webLightTheme} dir="rtl">` (or a `dir="rtl"` wrapper inside the provider); first assert the body's computed `direction` is `rtl`.                                                                                                                                                  | The RTL direction assertion passes; medium's computed inline-start and inline-end padding both match the resolved `spacingHorizontalM` and exceed none's; block-end matches `spacingVerticalM` with top unchanged; header button, chevron and action geometry relative to the card root is unchanged between values.                                                                                                                                                                                                                          | R3, R4, AR-2, AR-5     |
| ST-10 | Browser: render a medium section with actions, click the disclosure, wait for exit, click again.                                                                                                                                                                                                                                       | `aria-expanded` follows the toggle; body content is absent after exit and the element referenced by the disclosure button's `aria-controls` stays connected and empty; actions disappear on collapse and reappear on expansion; the reopened body is visible with medium computed padding.                                                                                                                                                                                                                                                    | R5, AR-4, AR-5         |
| ST-11 | Browser: render a section with `bodyPadding="none"` and content; collapse it and wait for body exit; rerender it with `bodyPadding="medium"` while collapsed; then expand it.                                                                                                                                                          | While collapsed, `aria-expanded` remains `false` and the body content stays absent; expanding shows the content with medium computed padding applied; `onCollapsedChange` was not called by the prop change.                                                                                                                                                                                                                                                                                                                                  | R4, R5, AR-4           |
| ST-12 | Jsdom focus recovery: render a controlled `bodyPadding="medium"` section with a focused body input and an action; collapse externally while the body input has focus.                                                                                                                                                                  | Focus returns to the section's disclosure button, the action is removed and the body content unmounts after the exit; focus recovery is unchanged with medium padding.                                                                                                                                                                                                                                                                                                                                                                        | R5, AR-4               |

> **⚠️ AUTHORING RULE:** Derive expectations from the specification documents above. Do NOT
> imagine or infer what the implementation will produce. If the expected output cannot be
> determined from the spec, add it to the Ambiguity Register before defining the case.

## Test Categories

### Specification Tests (from ST-cases above)

| Test File                                                             | ST Cases Covered | Component          |
| --------------------------------------------------------------------- | ---------------- | ------------------ |
| `test/collapsible-section-body-padding.spec.test.tsx`                 | ST-1–ST-6, ST-12 | CollapsibleSection |
| `test/browser/collapsible-section-body-padding.spec.browser.test.tsx` | ST-8–ST-11       | CollapsibleSection |

### Implementation Tests (edge cases, internals)

| Test File                                | Description                                                                                            | Priority |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------- |
| `test/collapsible-section.impl.test.tsx` | Extend body-scoped generated-CSS assertions for ST-7 variant rules, logical tokens and class isolation | High     |

### Integration Tests

| Test                       | Components                            | Description                                                                                    |
| -------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Browser body-padding suite | Card + Accordion + CollapsibleSection | Real layout, RTL and header-invariance checks using the existing browser harness (ST-8–ST-11). |

### End-to-End Tests

N/A — this is a library component with no application shell, routing or backend flow; the
component browser suite covers the user-visible behavior directly, as other non-TileGrid
components do.

## Test Data

### Fixtures Needed

- Real `FluentProvider` with `webLightTheme` for jsdom and browser tests; the RTL browser case
  passes `dir="rtl"` to `FluentProvider` (or an inner wrapper) and asserts computed direction.
- Simple text/input body content, an action button and a heading title; no mocks of Fluent
  primitives.
- Expected browser spacing values resolved from the theme object (`webLightTheme`) or a
  computed-style probe element, never a hard-coded pixel value.

### Mock Requirements

- None; all Fluent Card/Accordion primitives, themes and the real browser engine are used.
- Browser geometry assertions compare elements relative to their own card root and allow a small
  tolerance for sub-pixel layout.

## Verification Commands

- Red/green jsdom check: `pnpm --filter @blendsdk/fluentui-react-components exec vitest run test/collapsible-section-body-padding.spec.test.tsx test/collapsible-section.spec.test.tsx test/collapsible-section-accessibility.spec.test.tsx`
- Targeted browser check: `pnpm --filter @blendsdk/fluentui-react-components exec vitest run --config vitest.browser.config.ts test/browser/collapsible-section-body-padding.spec.browser.test.tsx`
- Phase gate: `pnpm verify`, `pnpm storybook:build`, `pnpm skills:check`, `pnpm pack:check`, `pnpm test:browser`
- Cross-browser matrix: run `pnpm test:browser:all` when the local environment has Firefox and
  WebKit installed; when unavailable, record it as CI-owned (CI runs `browser-matrix`) and do not
  claim local matrix evidence.

## Verification Checklist

- [ ] All specification test cases (ST-*) defined with concrete input/output pairs
- [ ] Every ST case traces to a requirement, spec doc, or AR entry
- [ ] Specification tests written BEFORE implementation
- [ ] Specification tests verified to FAIL before implementation (red phase)
- [ ] All specification tests pass after implementation (green phase)
- [ ] Implementation tests cover body-scoped generated-CSS token and logical-property assertions
- [ ] All jsdom, browser and existing tests pass
- [ ] No regressions in existing tests or package exports
- [ ] README (including updated DescriptionList example and owned-props note) and bundled skill
      styling reference include when-to-use guidance
- [ ] Storybook build succeeds with the new story variant and labels
- [ ] Packaged skill and pack checks pass; the cross-browser matrix is explicitly recorded as
      CI-owned when unavailable locally
