import { Card, FluentProvider, webLightTheme } from '@fluentui/react-components';
import { fireEvent, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { createRef, type RefObject } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleSection } from '../src/index';
import { useCollapsibleSection } from '../src/components/CollapsibleSection/useCollapsibleSection';

/** Supplies the real Fluent renderer/theme to both component and hook tests. */
function ThemeProvider({ children }: { children: ReactNode }): ReactElement {
  return <FluentProvider theme={webLightTheme}>{children}</FluentProvider>;
}

/** Reads generated rules as static styling evidence, not browser-computed appearance. */
function generatedCss(): string {
  return Array.from(document.styleSheets)
    .flatMap(sheet => Array.from(sheet.cssRules, rule => rule.cssText))
    .join('\n');
}

/** Narrows a stylesheet rule to a style rule without casting. */
function isStyleRule(rule: CSSRule): rule is CSSStyleRule {
  return rule.type === CSSRule.STYLE_RULE;
}

/** Returns non-debug class names applied to an element. */
function appliedClassNames(element: Element): string[] {
  return Array.from(element.classList)
    .filter(name => !name.startsWith('___'))
    .sort();
}

/** Returns generated style rules whose selector references an element's applied classes. */
function appliedRules(element: Element): CSSStyleRule[] {
  const classes = appliedClassNames(element);
  return Array.from(document.styleSheets).flatMap(sheet =>
    Array.from(sheet.cssRules).filter(
      (rule): rule is CSSStyleRule =>
        isStyleRule(rule) && classes.some(name => rule.selectorText.includes(`.${name}`))
    )
  );
}

/** Joins the declarations of an element's applied rules as static text. */
function appliedDeclarations(element: Element): string {
  return appliedRules(element)
    .map(rule => rule.style.cssText)
    .join('\n');
}

describe('CollapsibleSection internals', () => {
  it.each(['small', 'medium', 'large', 'extra-large'] as const)(
    'should retain the filled small Card treatment with a %s header',
    size => {
      const root = createRef<HTMLDivElement>();
      const reference = createRef<HTMLDivElement>();
      render(
        <>
          <Card appearance="filled" size="small" focusMode="off" ref={reference} />
          <CollapsibleSection title="Details" size={size} ref={root} onClick={() => {}}>
            Content
          </CollapsibleSection>
        </>,
        { wrapper: ThemeProvider }
      );
      // Shared primitive classes pin Card treatment without claiming jsdom renders CSS.
      for (const className of reference.current?.classList ?? []) {
        if (!className.startsWith('___')) expect(root.current).toHaveClass(className);
      }
      expect(root.current).not.toHaveAttribute('tabindex');
      expect(root.current).not.toHaveAttribute('data-tabster');
      expect(root.current?.querySelectorAll('.fui-Accordion')).toHaveLength(1);
      expect(root.current?.querySelectorAll('.fui-AccordionItem')).toHaveLength(1);
    }
  );

  it('should resolve defaults, visual size and semantic headings in the hook', () => {
    const root = createRef<HTMLDivElement>();
    const { result } = renderHook(
      () => useCollapsibleSection({ title: 'Details', children: 'Content' }, root),
      { wrapper: ThemeProvider }
    );
    expect(result.current.headingTag).toBe('h2');
    expect(result.current.size).toBe('large');
    expect(result.current.openItems).toEqual([result.current.itemValue]);
    expect(result.current.rootRef).toBe(root);
    expect(result.current.showActions).toBe(false);
  });

  it.each([2, 3, 4, 5, 6] as const)('should map heading %s independently of header size', level => {
    const { result } = renderHook(
      () =>
        useCollapsibleSection(
          { title: 'Details', children: null, headingLevel: level, size: 'small', collapsed: true },
          null
        ),
      { wrapper: ThemeProvider }
    );
    expect(result.current.headingTag).toBe(`h${level}`);
    expect(result.current.size).toBe('small');
    expect(result.current.openItems).toEqual([]);
  });

  it('should keep actions outside the heading and preserve the generic host after exit', async () => {
    const root = createRef<HTMLDivElement>();
    render(
      <CollapsibleSection title="Details" actions={<button>Edit</button>} ref={root}>
        Content
      </CollapsibleSection>,
      { wrapper: ThemeProvider }
    );
    const disclosure = screen.getByRole('button', { name: 'Details' });
    const action = screen.getByRole('button', { name: 'Edit' });
    const heading = screen.getByRole('heading', { name: 'Details' });
    expect(heading.parentElement).toBe(action.parentElement?.parentElement);
    expect(heading).not.toContainElement(action);
    const host = document.getElementById(disclosure.getAttribute('aria-controls') ?? '');
    expect(host?.firstElementChild).toHaveClass('fui-AccordionPanel');
    fireEvent.click(disclosure);
    expect(action).not.toBeInTheDocument();
    await waitFor(() => expect(host).toBeEmptyDOMElement());
    expect(host).toBeInTheDocument();
    expect(host).not.toHaveAttribute('role');
  });

  it.each([null, undefined])('should omit the action wrapper for %s actions', actions => {
    const { result } = renderHook(
      () => useCollapsibleSection({ title: 'Details', children: null, actions }, null),
      { wrapper: ThemeProvider }
    );
    expect(result.current.showActions).toBe(false);
  });

  it('should merge root classes and preserve style, supplied tabIndex and focus handlers', () => {
    const ref = createRef<HTMLDivElement>();
    const onFocus = vi.fn();
    const onFocusCapture = vi.fn();
    const onBlur = vi.fn();
    const onBlurCapture = vi.fn();
    render(
      <CollapsibleSection
        title="Details"
        ref={ref}
        className="caller-class"
        style={{ maxWidth: '420px' }}
        tabIndex={-1}
        onFocus={onFocus}
        onFocusCapture={onFocusCapture}
        onBlur={onBlur}
        onBlurCapture={onBlurCapture}
      >
        <input aria-label="Body input" />
      </CollapsibleSection>,
      { wrapper: ThemeProvider }
    );
    expect(ref.current).toHaveClass('fui-Card', 'caller-class');
    expect(ref.current?.classList.length).toBeGreaterThan(2);
    expect(ref.current).toHaveAttribute('tabindex', '-1');
    expect(ref.current).toHaveStyle({ maxWidth: '420px' });
    screen.getByRole('textbox', { name: 'Body input' }).focus();
    expect(onFocus).toHaveBeenCalledTimes(1);
    expect(onFocusCapture).toHaveBeenCalledTimes(1);
    screen.getByRole('button', { name: 'Details' }).focus();
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(onBlurCapture).toHaveBeenCalledTimes(1);
  });

  it('should not try to repair focus to a disconnected disclosure on whole-component unmount', () => {
    const view = render(
      <CollapsibleSection title="Details">
        <input aria-label="Body input" />
      </CollapsibleSection>,
      { wrapper: ThemeProvider }
    );
    const disclosure = screen.getByRole('button', { name: 'Details' });
    const focus = vi.spyOn(disclosure, 'focus');
    screen.getByRole('textbox', { name: 'Body input' }).focus();
    view.unmount();
    expect(disclosure.isConnected).toBe(false);
    expect(focus).not.toHaveBeenCalled();
    focus.mockRestore();
  });

  it('should generate guarded token typography and a reduced-motion direct-SVG override', () => {
    render(<CollapsibleSection title="Details">Content</CollapsibleSection>, {
      wrapper: ThemeProvider,
    });
    const css = generatedCss();
    // This checks generated declarations only. Motion, focus rings and layout need a browser.
    expect(css).toMatch(
      /:enabled:not\(\[aria-disabled="true"\]\).*font-weight:\s*var\(--fontWeightSemibold\)/
    );
    expect(css).toMatch(
      /@media\s*\(prefers-reduced-motion:\s*reduce\).*?>\s*svg\s*\{\s*transition:\s*none\s*!important/s
    );
    expect(
      screen.getByRole('button', { name: 'Details' }).querySelector('svg')
    ).toBeInTheDocument();
  });

  it('should scope medium body padding tokens to the body wrapper without moving headers', () => {
    const noneRef = createRef<HTMLDivElement>();
    const mediumRef = createRef<HTMLDivElement>();
    const renderSection = (
      bodyPadding: 'none' | 'medium',
      content: string,
      ref: RefObject<HTMLDivElement | null>
    ) => (
      <CollapsibleSection
        ref={ref}
        title="Details"
        bodyPadding={bodyPadding}
        actions={<button>Edit</button>}
      >
        <span>{content}</span>
      </CollapsibleSection>
    );
    render(
      <>
        {renderSection('none', 'None content', noneRef)}
        {renderSection('medium', 'Medium content', mediumRef)}
      </>,
      { wrapper: ThemeProvider }
    );
    const noneBody = screen.getByText('None content').parentElement;
    const mediumBody = screen.getByText('Medium content').parentElement;
    const noneRoot = noneRef.current;
    const mediumRoot = mediumRef.current;
    if (!noneBody || !mediumBody || !noneRoot || !mediumRoot) {
      throw new Error('Both rendered sections must be mounted.');
    }
    const roots: [HTMLDivElement, HTMLDivElement] = [noneRoot, mediumRoot];
    const noneDeclarations = appliedDeclarations(noneBody);
    const mediumDeclarations = appliedDeclarations(mediumBody);

    // Generated rules are checked only for the classes each body element applies.
    expect(noneDeclarations).toMatch(/padding-block-start:\s*var\(--spacingVerticalS\)/);
    expect(noneDeclarations).not.toMatch(/padding-inline:\s*var\(--spacingHorizontalM\)/);
    expect(noneDeclarations).not.toMatch(/padding-block-end:\s*var\(--spacingVerticalM\)/);
    expect(mediumDeclarations).toMatch(/padding-block-start:\s*var\(--spacingVerticalS\)/);
    expect(mediumDeclarations).toMatch(/padding-inline:\s*var\(--spacingHorizontalM\)/);
    expect(mediumDeclarations).toMatch(/padding-block-end:\s*var\(--spacingVerticalM\)/);
    for (const declarations of [noneDeclarations, mediumDeclarations]) {
      expect(declarations).not.toMatch(/padding-(?:left|right|bottom)\s*:/);
    }

    const normalize = (element: Element) => appliedClassNames(element).join(' ');
    expect(normalize(roots[0])).toBe(normalize(roots[1]));
    const headerParts = roots.map(root => {
      const disclosure = within(root).getByRole('button', { name: 'Details' });
      const heading = within(root).getByRole('heading', { name: 'Details' });
      const actionWrapper = within(root).getByRole('button', { name: 'Edit' }).parentElement;
      const chevron = disclosure.querySelector('svg');
      if (!chevron || !actionWrapper) throw new Error('Header parts must exist.');
      return { heading, disclosure, chevron, actionWrapper };
    });
    for (const part of ['heading', 'disclosure', 'chevron', 'actionWrapper'] as const) {
      expect(normalize(headerParts[0][part])).toBe(normalize(headerParts[1][part]));
    }
    expect(normalize(noneBody)).not.toBe(normalize(mediumBody));
  });
});
