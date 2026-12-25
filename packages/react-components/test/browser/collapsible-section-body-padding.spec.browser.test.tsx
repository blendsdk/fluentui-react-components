import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleSection } from '../../src/index';

const TOLERANCE = 0.5;
const SECTION_WIDTH = 360;

/** Keeps the real Fluent theme present through initial renders and rerenders. */
function ThemeProvider({ children }: { children: ReactNode }): ReactElement {
  return <FluentProvider theme={webLightTheme}>{children}</FluentProvider>;
}

/** Resolves a theme spacing value to pixels through the browser, not string parsing. */
function resolveThemeSpacing(value: string | number): number {
  if (typeof value === 'number') return value;
  const probe = document.createElement('div');
  probe.style.position = 'absolute';
  probe.style.visibility = 'hidden';
  probe.style.paddingBlockStart = value;
  document.body.append(probe);
  const resolved = Number.parseFloat(getComputedStyle(probe).paddingBlockStart);
  probe.remove();
  return resolved;
}

/** Reads a computed length in pixels from an element. */
function computedPx(element: HTMLElement, property: string): number {
  return Number.parseFloat(getComputedStyle(element).getPropertyValue(property));
}

/** Compares geometry values with sub-pixel tolerance. */
function expectClose(actual: number, expected: number, tolerance = TOLERANCE): void {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
}

/** Reads the logical padding of an element in pixels. */
function computedPadding(element: HTMLElement) {
  return {
    inlineStart: computedPx(element, 'padding-inline-start'),
    inlineEnd: computedPx(element, 'padding-inline-end'),
    blockStart: computedPx(element, 'padding-block-start'),
    blockEnd: computedPx(element, 'padding-block-end'),
  };
}

/** Returns the body wrapper that directly owns the rendered body content. */
function getBodyWrapper(content: Element): HTMLElement {
  const parent = content.parentElement;
  if (!parent) throw new Error('Expected body content to have a wrapper element');
  return parent;
}

interface SectionNodes {
  root: HTMLElement;
  disclosure: HTMLElement;
  action: HTMLElement;
  content: HTMLElement;
  body: HTMLElement;
  chevron: Element;
}

/** Finds the public parts of a rendered section through accessible queries. */
function getSectionNodes(testId: string): SectionNodes {
  const root = screen.getByTestId(testId);
  const disclosure = within(root).getByRole('button', { name: 'Details' });
  const action = within(root).getByRole('button', { name: 'Edit' });
  const content = within(root).getByText('Body content');
  const chevron = disclosure.querySelector('svg');
  if (!chevron) throw new Error('Expected the disclosure to render a chevron');
  return { root, disclosure, action, content, body: getBodyWrapper(content), chevron };
}

interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Measures an element relative to the section card root. */
function relativeBox(element: Element, root: Element): Box {
  const box = element.getBoundingClientRect();
  const rootBox = root.getBoundingClientRect();
  return {
    left: box.left - rootBox.left,
    top: box.top - rootBox.top,
    width: box.width,
    height: box.height,
  };
}

/** Asserts that header controls keep the same position and size. */
function expectSameBox(actual: Box, expected: Box): void {
  expectClose(actual.left, expected.left);
  expectClose(actual.top, expected.top);
  expectClose(actual.width, expected.width);
  expectClose(actual.height, expected.height);
}

/** Renders a none and a medium section with identical width, content and header. */
function renderPair(dir?: 'rtl'): void {
  const sections = (
    <>
      <CollapsibleSection
        data-testid="none"
        title="Details"
        bodyPadding="none"
        actions={<button>Edit</button>}
        style={{ width: SECTION_WIDTH }}
      >
        <p>Body content</p>
      </CollapsibleSection>
      <CollapsibleSection
        data-testid="medium"
        title="Details"
        bodyPadding="medium"
        actions={<button>Edit</button>}
        style={{ width: SECTION_WIDTH }}
      >
        <p>Body content</p>
      </CollapsibleSection>
    </>
  );

  render(
    <FluentProvider theme={webLightTheme}>
      {dir ? <div dir={dir}>{sections}</div> : sections}
    </FluentProvider>
  );
}

/** Checks that medium padding adds the horizontal and bottom insets only. */
function expectMediumInset(
  noneBody: HTMLElement,
  mediumBody: HTMLElement,
  spacing: { horizontal: number; vertical: number }
): void {
  const none = computedPadding(noneBody);
  const medium = computedPadding(mediumBody);
  expectClose(medium.inlineStart - none.inlineStart, spacing.horizontal);
  expectClose(medium.inlineEnd - none.inlineEnd, spacing.horizontal);
  expectClose(medium.blockEnd - none.blockEnd, spacing.vertical);
  expectClose(medium.blockStart, none.blockStart);
}

/** Checks that the disclosure, chevron and action keep their geometry. */
function expectHeaderUnchanged(none: SectionNodes, medium: SectionNodes): void {
  expectSameBox(
    relativeBox(medium.disclosure, medium.root),
    relativeBox(none.disclosure, none.root)
  );
  expectSameBox(relativeBox(medium.chevron, medium.root), relativeBox(none.chevron, none.root));
  expectSameBox(relativeBox(medium.action, medium.root), relativeBox(none.action, none.root));
}

describe('CollapsibleSection body padding in a browser', () => {
  it('should add medium inline and bottom spacing without moving header controls', () => {
    renderPair();
    const none = getSectionNodes('none');
    const medium = getSectionNodes('medium');
    const spacing = {
      horizontal: resolveThemeSpacing(webLightTheme.spacingHorizontalM),
      vertical: resolveThemeSpacing(webLightTheme.spacingVerticalM),
    };

    expectMediumInset(none.body, medium.body, spacing);
    expectHeaderUnchanged(none, medium);
  });

  it('should apply the same logical spacing in a right-to-left layout', () => {
    renderPair('rtl');
    const none = getSectionNodes('none');
    const medium = getSectionNodes('medium');
    const spacing = {
      horizontal: resolveThemeSpacing(webLightTheme.spacingHorizontalM),
      vertical: resolveThemeSpacing(webLightTheme.spacingVerticalM),
    };

    expect(getComputedStyle(none.body).direction).toBe('rtl');
    expect(getComputedStyle(medium.body).direction).toBe('rtl');

    const nonePadding = computedPadding(none.body);
    const mediumPadding = computedPadding(medium.body);
    expectClose(mediumPadding.inlineStart, spacing.horizontal);
    expectClose(mediumPadding.inlineEnd, spacing.horizontal);
    expectClose(mediumPadding.blockEnd, spacing.vertical);
    expect(mediumPadding.inlineStart).toBeGreaterThan(nonePadding.inlineStart);
    expect(mediumPadding.inlineEnd).toBeGreaterThan(nonePadding.inlineEnd);
    expectClose(mediumPadding.blockStart, nonePadding.blockStart);
    expectMediumInset(none.body, medium.body, spacing);
    expectHeaderUnchanged(none, medium);
  });

  it('should keep collapse lifecycle and reopen with medium padding applied', async () => {
    render(
      <FluentProvider theme={webLightTheme}>
        <CollapsibleSection
          title="Details"
          bodyPadding="medium"
          actions={<button>Edit</button>}
          style={{ width: SECTION_WIDTH }}
        >
          <p>Body content</p>
        </CollapsibleSection>
      </FluentProvider>
    );

    const disclosure = screen.getByRole('button', { name: 'Details' });
    const targetId = disclosure.getAttribute('aria-controls');
    const host = targetId ? document.getElementById(targetId) : null;
    if (!host) throw new Error('Expected the disclosure to control a rendered host');
    const horizontal = resolveThemeSpacing(webLightTheme.spacingHorizontalM);
    const vertical = resolveThemeSpacing(webLightTheme.spacingVerticalM);
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Body content')).not.toBeInTheDocument());
    expect(host.isConnected).toBe(true);
    expect(host).toBeEmptyDOMElement();

    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('button', { name: 'Edit' })).toBeVisible();
    await waitFor(() => expect(screen.getByText('Body content')).toBeVisible());
    const content = screen.getByText('Body content');
    const padding = computedPadding(getBodyWrapper(content));
    expectClose(padding.inlineStart, horizontal);
    expectClose(padding.inlineEnd, horizontal);
    expectClose(padding.blockEnd, vertical);
  });

  it('should stay collapsed when padding changes while collapsed', async () => {
    const onCollapsedChange = vi.fn();
    const section = (bodyPadding: 'none' | 'medium') => (
      <CollapsibleSection
        title="Details"
        bodyPadding={bodyPadding}
        onCollapsedChange={onCollapsedChange}
        style={{ width: SECTION_WIDTH }}
      >
        <p>Body content</p>
      </CollapsibleSection>
    );
    const view = render(section('none'), { wrapper: ThemeProvider });

    fireEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByRole('button', { name: 'Details' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    await waitFor(() => expect(screen.queryByText('Body content')).not.toBeInTheDocument());
    expect(onCollapsedChange.mock.calls).toEqual([[true]]);

    view.rerender(section('medium'));
    expect(screen.getByRole('button', { name: 'Details' })).toHaveAttribute(
      'aria-expanded',
      'false'
    );
    expect(screen.queryByText('Body content')).not.toBeInTheDocument();
    expect(onCollapsedChange.mock.calls).toEqual([[true]]);

    fireEvent.click(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByRole('button', { name: 'Details' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    await waitFor(() => expect(screen.getByText('Body content')).toBeVisible());
    const content = screen.getByText('Body content');
    const horizontal = resolveThemeSpacing(webLightTheme.spacingHorizontalM);
    const vertical = resolveThemeSpacing(webLightTheme.spacingVerticalM);
    const padding = computedPadding(getBodyWrapper(content));
    expectClose(padding.inlineStart, horizontal);
    expectClose(padding.inlineEnd, horizontal);
    expectClose(padding.blockEnd, vertical);
    expect(onCollapsedChange.mock.calls).toEqual([[true], [false]]);
  });
});
