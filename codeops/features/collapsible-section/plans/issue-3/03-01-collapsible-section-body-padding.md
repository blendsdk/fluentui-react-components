# Component Specification: CollapsibleSection Body Padding

> **Document**: 03-01-collapsible-section-body-padding.md
> **Parent**: [Index](00-index.md)

## Overview

Add one optional presentational prop, `bodyPadding`, to `CollapsibleSection`. It affects only the
existing body wrapper's inline and block-end padding; the public anatomy, state, focus recovery
and default styling stay intact. The owning requirements are in
[01-requirements.md](01-requirements.md); decisions cite AR entries in
[00-ambiguity-register.md](00-ambiguity-register.md).

## Architecture

### Current Architecture

`useCollapsibleSection` destructures owned props and spreads the remainder onto the Card root via
`rootProps`; it resolves classes with `useCollapsibleSectionStyles()` (no arguments). The renderer
places `classes.body` on the body `div` inside `AccordionPanel` together with `bodyRef`; the hook
uses `bodyRef` for focus recovery. The styles hook exposes the typed `CollapsibleSectionClasses`
map and token-based `makeStyles` rules.

### Proposed Changes

- Add `bodyPadding?: 'none' | 'medium'` to `CollapsibleSectionProps` (AR-6).
- Destructure it with default `'none'` in `useCollapsibleSection`, so it never enters `rootProps`,
  and pass it to `useCollapsibleSectionStyles(bodyPadding)` (AR-4).
- Extend the styles hook to resolve `classes.body` as the base class plus a `bodyMedium` variant
  only for `'medium'` (AR-2, AR-4).
- Keep the renderer structure unchanged: the existing body `div` receives the merged class.
- Update README, story, bundled skill styling reference and tests (AR-1, AR-3, AR-5, AR-7).

No context file, provider, state field or export beyond the property is added.

## Public Contract

In `CollapsibleSection.types.ts`, the props type gains:

```ts
/** Padding around the body content only; the header is not affected. Defaults to 'none'. */
bodyPadding?: 'none' | 'medium';
```

JSDoc must also explain when to choose each value (AR-3): `'none'` keeps the current layout for
full-width content that owns its padding, such as grids; `'medium'` adds Fluent horizontal and
bottom spacing for forms, description lists and plain text.

- Default is `'none'`; omitting the prop behaves identically to `'none'`.
- The value is presentation-only; it does not affect collapse state, `onCollapsedChange`, body
  mount/unmount, IDs, `actions` visibility or focus recovery.
- TypeScript validates the union; invalid strings or booleans are compile-time errors and there
  is no runtime fallback or warning (AR-6).
- The prop is consumed by the hook and never forwarded to the root `div` as a native attribute.
- No new public type alias or package export is introduced; `CollapsibleSectionProps` remains the
  single exported props type.

## Styling

`useCollapsibleSectionStyles` accepts the resolved value
(`NonNullable<CollapsibleSectionProps['bodyPadding']>`). The styles file keeps:

- the existing `body` base rule with `paddingBlockStart: tokens.spacingVerticalS` (do not remove
  or change it; AR-2), and
- a `bodyMedium` variant rule with `paddingInline: tokens.spacingHorizontalM` and
  `paddingBlockEnd: tokens.spacingVerticalM` (AR-2).

`useCollapsibleSectionStyles` merges `styles.body` with `styles.bodyMedium` using `mergeClasses`
only when the value is `'medium'`; `'none'` returns the base body class unchanged (AR-2, AR-4).
The classes type documents the body class as the body wrapper's token-based separation plus the
optional medium inset. All spacing comes from Fluent `tokens`; no literal spacing values are
added. Griffel inserts every slot's rules when the styles hook first runs, so `'none'` renders
still have medium rules in the stylesheet; the contract is that the default body element's applied
class set does not reference them, which ST-7 asserts against the body's applied rules rather than
whole-stylesheet absence. `mergeClasses` may replace Griffel sequence-hash and add atomic classes,
so tests compare body-scoped applied rules and class sets ignoring `___` debug classes, never an
exact class count.

Logical property requirement: use `paddingInline` (both inline sides) and `paddingBlockEnd`
(bottom in horizontal writing modes). Do not use `paddingLeft`, `paddingRight`, `paddingBottom`
or `margin` on the body; Griffel flips logical properties for RTL (AR-2, AR-5).

The panel rule (`marginInline: 0`) and header/action rules stay as they are. The body wrapper
remains the element with `bodyRef`; adding padding must not add or move any DOM node (AR-4).

## State Transitions

| Situation                                      | Resolution                                                                                                                                                                                                                      |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| First render, `bodyPadding` omitted            | Resolve `'none'`; body uses base class only; header/actions/lifecycle unchanged (AR-2, AR-4).                                                                                                                                   |
| First render, `bodyPadding="none"`             | Same as omitted; no medium class, no additional padding (AR-2).                                                                                                                                                                 |
| First render, `bodyPadding="medium"`           | Body uses base class merged with `bodyMedium`; header, chevron and actions keep their classes (AR-2, AR-4).                                                                                                                     |
| Prop changes between `'none'` and `'medium'`   | Rerender updates only the body class; internal collapse state, focus ownership, IDs and actions stay put; changing the prop while collapsed keeps the section collapsed and applies the class on expansion (AR-4, ST-4, ST-11). |
| Collapse or expand with either value           | Fluent's toggle, exit animation, body unmount/remount and local focus recovery behave as before (R5, ST-5, ST-10, ST-12).                                                                                                       |
| Caller supplies `className`, `style` or events | Native root props still pass through; only owned `bodyPadding` is removed from pass-through (AR-4).                                                                                                                             |

## Error Handling

| Error Case                                      | Handling Strategy                                                                    | AR Ref |
| ----------------------------------------------- | ------------------------------------------------------------------------------------ | ------ |
| Unsupported `bodyPadding` value at compile time | Rejected by the `'none' \| 'medium'` union; no runtime warning or fallback is added. | AR-6   |
| `bodyPadding` omitted                           | Defaults to `'none'`; no medium class is applied.                                    | AR-2   |
| `bodyPadding` changed while collapsed           | Resolves the class on rerender without touching collapse state or focus.             | AR-4   |

> **Traceability:** Every error-handling strategy and design choice references the Ambiguity
> Register entry that resolved it. See [00-ambiguity-register.md](00-ambiguity-register.md).

## Documentation and Story Requirements

- **README (`packages/react-components/README.md`)**: add a `bodyPadding` row to the
  CollapsibleSection props table with type, default `'none'` and when-to-use description; add a
  short composition note/example showing `bodyPadding="medium"` with a description list and
  explain that the default `'none'` is for full-width content that supplies its own padding; update
  the existing DescriptionList composition example to `bodyPadding="medium"`; update the native
  props pass-through row to include `bodyPadding` among the owned props that do not reach the root
  (AR-1, AR-3).
- **Bundled skill (`skills/fluentui-components/references/styling.md`)**: add a concise note under
  layout negotiation that maps `'none'` to full-width/self-padded content and `'medium'` to forms,
  description lists and plain text, without duplicating the full README contract (AR-1, AR-3).
  Do not edit the generated `packages/react-components/skills/` copy.
- **Story (`stories/CollapsibleSection.stories.tsx`)**: add a `BodyPadding` variant that renders
  both `'none'` and `'medium'` side by side with typical content and visible labels/description
  mapping `'none'` to self-padded/full-width content and `'medium'` to forms, description lists and
  plain text, so the difference and the when-to-use rule are visible in Storybook (AR-1, AR-3).
  Keep the existing stories and manual checklist valid.

## Testing Requirements

- New jsdom specification tests for default/explicit none, medium body-only application, prop
  ownership/DOM stability, type limits, collapse behavior and medium focus recovery (ST-1–ST-6 and
  ST-12 in [07-testing-strategy.md](07-testing-strategy.md)).
- New browser specification tests using `test/browser/` and the existing browser config for
  computed padding with theme-resolved values, header/chevron/action geometry invariance, explicit
  RTL direction, collapse/expand and prop changes while collapsed (ST-8–ST-11).
- Extended body-scoped generated-CSS assertions in `test/collapsible-section.impl.test.tsx` for
  applied logical declarations, token variables and class isolation, without whole-stylesheet
  negative matches (ST-7).
- Existing specification oracles and package export pins remain unchanged; all existing tests
  continue to pass.
