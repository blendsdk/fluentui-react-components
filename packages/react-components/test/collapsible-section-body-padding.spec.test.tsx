import { FluentProvider, webLightTheme } from '@fluentui/react-components';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { CollapsibleSection } from '../src/index';
import type { CollapsibleSectionProps } from '../src/index';

/** Keeps the real Fluent theme on initial render and every rerender. */
function ThemeProvider({ children }: { children: ReactNode }): ReactElement {
  return <FluentProvider theme={webLightTheme}>{children}</FluentProvider>;
}

/** Renders the public component with Fluent's real semantics and lifecycle. */
function renderSection(element: ReactElement) {
  return render(element, { wrapper: ThemeProvider });
}

const acceptedBodyPaddingProps: CollapsibleSectionProps[] = [
  { title: 'Details', children: 'Content' },
  { title: 'Details', children: 'Content', bodyPadding: 'none' },
  { title: 'Details', children: 'Content', bodyPadding: 'medium' },
];

const rejectedLargePadding: CollapsibleSectionProps = {
  title: 'Details',
  children: 'Content',
  // @ts-expect-error unsupported string value
  bodyPadding: 'large',
};
const rejectedBooleanPadding: CollapsibleSectionProps = {
  title: 'Details',
  children: 'Content',
  // @ts-expect-error booleans are not padding values
  bodyPadding: true,
};
const rejectedNumberPadding: CollapsibleSectionProps = {
  title: 'Details',
  children: 'Content',
  // @ts-expect-error numbers are not padding values
  bodyPadding: 1,
};

/** Replaces generated identifiers so two separate sections can be compared structurally. */
function normalizedAttributeValue(name: string, value: string): string {
  const identifierNames = ['id', 'aria-controls', 'aria-labelledby'];
  return identifierNames.includes(name) && value !== '' ? `<${name}>` : value;
}

/** Describes tag names, non-class attributes, text and nesting for structural checks. */
function structure(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    const text = node.textContent?.trim() ?? '';
    return text === '' ? '' : `#text:${text}`;
  }
  if (!(node instanceof Element)) return '';
  const tag = node.tagName.toLowerCase();
  const attributes = Array.from(node.attributes)
    .filter(attribute => attribute.name !== 'class')
    .map(
      attribute => `${attribute.name}=${normalizedAttributeValue(attribute.name, attribute.value)}`
    )
    .sort();
  const children = Array.from(node.childNodes, structure).filter(Boolean).join('');
  const attributeText = attributes.length > 0 ? ` ${attributes.join(' ')}` : '';
  return `<${tag}${attributeText}>${children}</${tag}>`;
}

/** Returns the child-index path from an ancestor to a descendant element. */
function childPath(root: Element, target: Element): string {
  const indices: number[] = [];
  let current: Element | null = target;
  while (current && current !== root) {
    const parent: Element | null = current.parentElement;
    if (!parent) throw new Error('The target element must be inside the section root.');
    indices.unshift(Array.from(parent.children).indexOf(current));
    current = parent;
  }
  if (current !== root) throw new Error('The target element must be inside the section root.');
  return indices.join('.');
}

/** Returns the disclosure button, content and direct body wrapper of a rendered section. */
function sectionParts(root: HTMLElement) {
  const button = within(root).getByRole('button', { name: 'Details' });
  const content = within(root).getByText('Content');
  const bodyWrapper = content.parentElement;
  if (!bodyWrapper) throw new Error('Body content must have a wrapper element.');
  return { button, content, bodyWrapper };
}

/** Returns the header row, heading, button, chevron and actions wrapper of a section. */
function headerParts(root: HTMLElement) {
  const button = within(root).getByRole('button', { name: 'Details' });
  const heading = within(root).getByRole('heading', { name: 'Details' });
  const headerRow = heading.parentElement;
  const chevron = button.querySelector('svg');
  const action = within(root).getByRole('button', { name: 'Edit' });
  const actionsWrapper = action.parentElement;
  if (!headerRow || !chevron || !actionsWrapper) {
    throw new Error('The rendered header must contain its row, chevron and actions wrapper.');
  }
  return { button, heading, headerRow, chevron, actionsWrapper, action };
}

/** Verifies a no-action section has one heading button and a direct body wrapper. */
function expectPlainSection(root: HTMLElement) {
  expect(root).not.toHaveAttribute('bodypadding');
  const { button, content, bodyWrapper } = sectionParts(root);
  const heading = within(root).getByRole('heading', { name: 'Details' });
  expect(within(root).getAllByRole('button')).toHaveLength(1);
  expect(within(heading).getByRole('button', { name: 'Details' })).toBe(button);
  expect(heading.parentElement?.children).toHaveLength(1);
  expect(content.parentElement).toBe(bodyWrapper);
  expect(bodyWrapper.tagName).toBe('DIV');
  expect(bodyWrapper.children).toHaveLength(1);
  const host = document.getElementById(button.getAttribute('aria-controls') ?? '');
  expect(host).toBeInTheDocument();
  expect(bodyWrapper.parentElement).toBe(host?.firstElementChild);
}

describe('CollapsibleSection body padding', () => {
  it('should render omitted and explicit none padding with the same plain structure', () => {
    // Omitting the prop must match explicit none without adding controls or wrappers.
    const omittedRef = createRef<HTMLDivElement>();
    const noneRef = createRef<HTMLDivElement>();
    renderSection(
      <>
        <CollapsibleSection ref={omittedRef} title="Details">
          <span>Content</span>
        </CollapsibleSection>
        <CollapsibleSection ref={noneRef} title="Details" bodyPadding="none">
          <span>Content</span>
        </CollapsibleSection>
      </>
    );
    const omittedRoot = omittedRef.current;
    const noneRoot = noneRef.current;
    if (!omittedRoot || !noneRoot) throw new Error('Both section roots must be mounted.');
    expectPlainSection(omittedRoot);
    expectPlainSection(noneRoot);
    expect(structure(omittedRoot)).toBe(structure(noneRoot));
  });

  it('should keep explicit none off the card root and out of the DOM structure', () => {
    // The owned prop is consumed and leaves the existing single body wrapper intact.
    const rootRef = createRef<HTMLDivElement>();
    renderSection(
      <CollapsibleSection ref={rootRef} title="Details" bodyPadding="none">
        <span>Content</span>
      </CollapsibleSection>
    );
    const root = rootRef.current;
    if (!root) throw new Error('The section root must be mounted.');
    expectPlainSection(root);
  });

  it('should keep header, chevron and actions structure identical for medium padding', () => {
    // Only the body wrapper presentation changes; header structure and order stay put.
    const noneRef = createRef<HTMLDivElement>();
    const mediumRef = createRef<HTMLDivElement>();
    renderSection(
      <>
        <CollapsibleSection ref={noneRef} title="Details" actions={<button>Edit</button>}>
          <span>Content</span>
        </CollapsibleSection>
        <CollapsibleSection
          ref={mediumRef}
          title="Details"
          bodyPadding="medium"
          actions={<button>Edit</button>}
        >
          <span>Content</span>
        </CollapsibleSection>
      </>
    );
    const noneRoot = noneRef.current;
    const mediumRoot = mediumRef.current;
    if (!noneRoot || !mediumRoot) throw new Error('Both section roots must be mounted.');
    const noneParts = sectionParts(noneRoot);
    const mediumParts = sectionParts(mediumRoot);
    expect(noneRoot).not.toHaveAttribute('bodypadding');
    expect(mediumRoot).not.toHaveAttribute('bodypadding');
    expect(childPath(noneRoot, noneParts.bodyWrapper)).toBe(
      childPath(mediumRoot, mediumParts.bodyWrapper)
    );
    expect(noneParts.content.parentElement).toBe(noneParts.bodyWrapper);
    expect(mediumParts.content.parentElement).toBe(mediumParts.bodyWrapper);
    expect(noneParts.bodyWrapper.tagName).toBe('DIV');
    expect(mediumParts.bodyWrapper.tagName).toBe('DIV');
    const noneHeader = headerParts(noneRoot);
    const mediumHeader = headerParts(mediumRoot);
    expect(noneHeader.chevron.tagName.toLowerCase()).toBe('svg');
    expect(mediumHeader.chevron.tagName.toLowerCase()).toBe('svg');
    expect(noneHeader.actionsWrapper.parentElement).toBe(noneHeader.headerRow);
    expect(mediumHeader.actionsWrapper.parentElement).toBe(mediumHeader.headerRow);
    expect(structure(noneHeader.headerRow)).toBe(structure(mediumHeader.headerRow));
    expect(structure(noneHeader.button)).toBe(structure(mediumHeader.button));
    expect(structure(noneHeader.chevron)).toBe(structure(mediumHeader.chevron));
    expect(structure(noneHeader.actionsWrapper)).toBe(structure(mediumHeader.actionsWrapper));
  });

  it('should preserve controlled state, actions and focus when padding changes while expanded', () => {
    // Changing presentation must not move focus, hide actions or notify collapse changes.
    const onCollapsedChange = vi.fn();
    const section = (bodyPadding: 'none' | 'medium') => (
      <CollapsibleSection
        title="Details"
        bodyPadding={bodyPadding}
        collapsed={false}
        actions={<button>Edit</button>}
        onCollapsedChange={onCollapsedChange}
      >
        <input aria-label="Body value" />
      </CollapsibleSection>
    );
    const view = renderSection(section('none'));
    const input = screen.getByRole('textbox', { name: 'Body value' });
    input.focus();
    expect(input).toHaveFocus();
    view.rerender(section('medium'));
    expect(screen.getByRole('button', { name: 'Details' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Body value' })).toHaveFocus();
    view.rerender(section('none'));
    expect(screen.getByRole('button', { name: 'Details' })).toHaveAttribute(
      'aria-expanded',
      'true'
    );
    expect(screen.getByRole('button', { name: 'Edit' })).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Body value' })).toHaveFocus();
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });

  it('should keep medium padding collapse lifecycle and action visibility across two toggles', async () => {
    // Medium padding leaves disclosure state, action removal and body exit unchanged.
    const onCollapsedChange = vi.fn();
    renderSection(
      <CollapsibleSection
        title="Details"
        bodyPadding="medium"
        actions={<button>Edit</button>}
        onCollapsedChange={onCollapsedChange}
      >
        Content
      </CollapsibleSection>
    );
    const disclosure = screen.getByRole('button', { name: 'Details' });
    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.queryByText('Content')).not.toBeInTheDocument());
    fireEvent.click(disclosure);
    expect(disclosure).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Content')).toBeVisible();
    expect(screen.getByText('Edit')).toBeVisible();
    expect(onCollapsedChange.mock.calls).toEqual([[true], [false]]);
  });

  it('should accept only omitted, none and medium body padding at compile time', () => {
    // Runtime consumers see the same accepted and rejected shapes as the type system.
    expect(acceptedBodyPaddingProps).toHaveLength(3);
    expect([rejectedLargePadding, rejectedBooleanPadding, rejectedNumberPadding]).toHaveLength(3);
  });

  it('should recover disclosure focus when medium padding content is removed externally', async () => {
    // External collapse of focused medium body content returns focus to the disclosure.
    const onCollapsedChange = vi.fn();
    const section = (collapsed: boolean) => (
      <CollapsibleSection
        title="Details"
        bodyPadding="medium"
        collapsed={collapsed}
        actions={<button>Edit</button>}
        onCollapsedChange={onCollapsedChange}
      >
        <input aria-label="Details value" />
      </CollapsibleSection>
    );
    const view = renderSection(section(false));
    const input = screen.getByRole('textbox', { name: 'Details value' });
    input.focus();
    expect(input).toHaveFocus();
    view.rerender(section(true));
    const disclosure = screen.getByRole('button', { name: 'Details' });
    expect(disclosure).toHaveAttribute('aria-expanded', 'false');
    expect(disclosure).toHaveFocus();
    expect(screen.queryByText('Edit')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.queryByLabelText('Details value')).not.toBeInTheDocument());
    expect(disclosure).toHaveFocus();
    expect(onCollapsedChange).not.toHaveBeenCalled();
  });
});
