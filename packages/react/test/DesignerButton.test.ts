import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement, createRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import type { DesignerButtonHandle, DesignerButtonProps } from '../src/DesignerButton';

const instances: MockButton[] = [];

class MockButton {
  options: Record<string, unknown>;
  mount = vi.fn();
  destroy = vi.fn();
  update = vi.fn((options: Record<string, unknown>) => { this.options = { ...this.options, ...options }; });
  open = vi.fn();
  close = vi.fn();
  getButton = vi.fn(() => null);

  constructor(options: Record<string, unknown>) {
    this.options = options;
    instances.push(this);
  }
}

vi.mock('@seatlayer/js/designer', () => ({ DesignerButton: MockButton, openDesigner: vi.fn() }));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  instances.length = 0;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

async function render(props: DesignerButtonProps & { ref?: React.Ref<DesignerButtonHandle> }) {
  const { DesignerButton } = await import('../src/designer');
  await act(async () => { root.render(createElement(DesignerButton, props)); });
}

describe('DesignerButton in React', () => {
  it('stays one button through re-renders, with the newest props and callbacks', async () => {
    const [first, second] = [vi.fn(), vi.fn()];
    await render({ session: '/a', label: 'Build', onClose: first, buttonClassName: 'wide' });
    await render({ session: '/b', onClose: second });
    expect(instances).toHaveLength(1);
    const button = instances[0]!;
    expect(button.destroy).not.toHaveBeenCalled();
    expect(button.options).toMatchObject({ session: '/b', onClose: second });
    // A prop taken away is said to be gone, so the button goes back to its default.
    expect(button.options.label).toBeUndefined();
    expect(button.options.className).toBeUndefined();
    expect(button.options.container).toBe(container.firstElementChild);
  });

  it('opens and closes through its ref, and goes away with the component', async () => {
    const ref = createRef<DesignerButtonHandle>();
    await render({ session: '/a', ref });
    ref.current!.open();
    ref.current!.close();
    const button = instances[0]!;
    expect([button.open.mock.calls.length, button.close.mock.calls.length]).toEqual([1, 1]);
    await act(async () => { root.render(null); });
    expect(button.destroy).toHaveBeenCalledTimes(1);
  });
});
