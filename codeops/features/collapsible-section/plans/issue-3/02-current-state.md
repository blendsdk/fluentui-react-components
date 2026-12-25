# Current State: CollapsibleSection Body Padding

> **Document**: 02-current-state.md
> **Parent**: [Index](00-index.md)

## Existing Implementation

### What Exists

`CollapsibleSection` is a presentation-only disclosure built from Fluent UI v9 `Card`, `Accordion`,
`AccordionItem`, `AccordionHeader` and `AccordionPanel`. It has the full house anatomy under
`packages/react-components/src/components/CollapsibleSection/`: a `forwardRef` shell, a documented
props type, a state hook, a pure renderer, Griffel styles, a story file and a barrel that exports
the component and props type.

The props contract owns `title`, `children`, `actions`, controlled/uncontrolled collapse state,
`headingLevel` and `size`, while native `div` props pass through. The state hook resolves defaults,
private IDs, focus ownership and style classes; the renderer composes the Card/Accordion tree; the
styles hook owns token-based layout only.

### Relevant Files

| File                                                                                                 | Purpose                                               | Changes Needed                                                |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------- |
| `packages/react-components/src/components/CollapsibleSection/CollapsibleSection.types.ts`            | Public props contract and JSDoc                       | Add documented optional `bodyPadding` prop                    |
| `packages/react-components/src/components/CollapsibleSection/useCollapsibleSection.ts`               | State adapter, prop ownership, defaults, classes      | Destructure/default `bodyPadding`; pass it to the styles hook |
| `packages/react-components/src/components/CollapsibleSection/useCollapsibleSectionStyles.styles.ts`  | Griffel layout styles and typed class map             | Add medium body class; merge conditional body class           |
| `packages/react-components/src/components/CollapsibleSection/renderCollapsibleSection.tsx`           | Pure composition of Card/Accordion and body wrapper   | No structural change; keeps using `state.classes.body`        |
| `packages/react-components/src/components/CollapsibleSection/stories/CollapsibleSection.stories.tsx` | Storybook variants and manual checklist               | Add a story showing both padding values                       |
| `packages/react-components/test/collapsible-section.impl.test.tsx`                                   | Internal structure and generated-CSS tests            | Add token/variant and logical-property assertions             |
| `packages/react-components/test/collapsible-section-body-padding.spec.test.tsx`                      | New jsdom specification oracle (does not exist yet)   | Create with ST-1–ST-6 and ST-12 cases                         |
| `packages/react-components/test/browser/collapsible-section-body-padding.spec.browser.test.tsx`      | New browser layout/RTL oracle (does not exist yet)    | Create with ST-8–ST-11 cases                                  |
| `packages/react-components/README.md`                                                                | Consumer props table and composition guidance         | Add prop row, when-to-use guidance and example                |
| `skills/fluentui-components/references/styling.md`                                                   | Distributable authoring skill styling/layout guidance | Add concise body-padding usage note                           |

### Code Analysis

Current body/panel styles (`useCollapsibleSectionStyles.styles.ts:41-45`):

```ts
panel: {
  // Card already supplies the horizontal inset; do not add AccordionPanel's extra margin.
  marginInline: 0,
},
body: { paddingBlockStart: tokens.spacingVerticalS },
```

The renderer places `bodyRef` on the body `div` inside `AccordionPanel`
(`renderCollapsibleSection.tsx:53-61`), and the hook uses that ref for local focus recovery
(`useCollapsibleSection.ts:103,127`). The hook destructures owned props and spreads the rest into
`rootProps` (`useCollapsibleSection.ts:70-80,153`), so a new prop must be destructured there or it
would leak onto the Card root as an unknown DOM attribute.

Existing tests split contract and internals:

- `test/collapsible-section.spec.test.tsx` (299 lines) and
  `test/collapsible-section-accessibility.spec.test.tsx` (294 lines) are frozen behavioral oracles.
- `test/collapsible-section.impl.test.tsx` (170 lines) inspects private structure and generated
  CSS text; it notes that jsdom assertions do not prove browser layout.
- `test/package-exports.spec.test.ts` pins the public export surface and the existing
  `CollapsibleSectionProps` contract; an additive optional prop does not invalidate those pins.
- `test/browser/` already runs real Chromium/Firefox/WebKit tests through
  `vitest.browser.config.ts` (`include: ['test/browser/**/*.browser.test.tsx']`).

## File-size verdicts

None — no touched existing file is over the size signal.

Measurements on 2026-12-25 with `codeops_file_size.py measure`:

- `CollapsibleSection.types.ts` 36 lines, `useCollapsibleSection.ts` 157,
  `renderCollapsibleSection.tsx` 68, `useCollapsibleSectionStyles.styles.ts` 73,
  `stories/CollapsibleSection.stories.tsx` 159 (`under-threshold`, source threshold 700).
- `test/collapsible-section.impl.test.tsx` 170 lines (`under-threshold`, test threshold 300).
- Existing spec files are 299 and 294 lines and are not modified.
- `packages/react-components/README.md` and `skills/fluentui-components/references/styling.md` are
  `excluded` (`docs-config`).

## Gaps Identified

### Gap 1: Body has no configurable inset

**Current Behavior:** The Panel removes Fluent's horizontal margin and the body has only a top
`spacingVerticalS` padding, leaving content with only the small Card's horizontal padding.
`className`/`style` reach the Card root, so padding there moves the header too.

**Required Behavior:** An optional `bodyPadding` prop applies `'none'` (current layout) or
`'medium'` (inline `spacingHorizontalM`, block-end `spacingVerticalM`) to the body only, using
logical properties and preserving header, actions, collapse and focus behavior.

**Fix Required:** Add the props entry, consume/default it in the hook, merge a conditional body
class in the styles hook, and verify layout/RTL/lifecycle.

### Gap 2: No guidance, story or tests for the new value

**Current Behavior:** README lists existing props; Storybook has no body-padding variant; tests
only assert current generated CSS tokens for typography and reduced motion; the bundled skill has
no body-padding guidance.

**Required Behavior:** README, story and bundled skill styling reference explain both values and
when to choose each; jsdom spec, browser spec and impl CSS tests cover the acceptance criteria.

**Fix Required:** Add the documented tests, story variant and documentation noted in the related
files table.

## Dependencies

### Internal Dependencies

- Existing `CollapsibleSection` state hook, renderer and Griffel style hook.
- Existing Fluent UI v9 `Card`/`Accordion` composition and `tokens` exports.
- Existing jsdom and browser test configurations and Storybook setup.

### External Dependencies

- None added or upgraded; Fluent UI, React and Vitest remain the existing peer/dev dependencies.

## Risks and Concerns

| Risk                                                 | Likelihood | Impact | Mitigation                                                                                                        |
| ---------------------------------------------------- | ---------- | ------ | ----------------------------------------------------------------------------------------------------------------- |
| Medium class changes default or top spacing          | Low        | Medium | Variant class applies only for `'medium'`; base body rule unchanged; CSS and browser tests compare both values.   |
| Prop leaks as unknown DOM attribute                  | Low        | Medium | Destructure `bodyPadding` before `...rootProps`; spec test asserts root has no `bodypadding` attribute.           |
| Header, chevron or actions move                      | Low        | High   | Apply class only to existing body `div`, no wrapper; browser test compares header/action geometry between values. |
| RTL spacing wrong for physical properties            | Low        | High   | Use logical `paddingInline` and `paddingBlockEnd`; browser RTL test checks computed sides.                        |
| Collapse/focus regression from DOM change            | Low        | High   | No new element/ref; existing spec/accessibility tests unchanged; medium-mode toggle spec case.                    |
| New test file or browser test adds maintenance noise | Low        | Low    | Reuse existing Vitest browser config; add focused cases only, no new harness or dependencies.                     |
