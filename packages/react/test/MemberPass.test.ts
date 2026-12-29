import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, createElement, type FunctionComponent } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const constructed: Array<Record<string, unknown>> = [];
vi.mock('@seatlayer/js', () => {
  class Picker {
    constructor(options: Record<string, unknown>) { constructed.push(options); }
    render() { return Promise.resolve(this); }
    close() { /* nothing to close */ }
    destroy() { /* nothing to take down */ }
  }
  return { SeatPicker: Picker, SeasonPicker: Picker };
});

let host: HTMLDivElement;
let root: Root;
beforeEach(() => {
  constructed.length = 0;
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

const options = ['customerPass', 'onMemberLogin', 'adSignals'] as const;
const answering = (word: string, names: readonly string[]) => Object.fromEntries(names.map((name) => [
  name, name === 'customerPass' ? async () => word : () => word,
]));

describe.each([
  ['SeatPicker', { event: 'ev_1' }, options],
  ['SeasonPicker', { season: 'sea_1' }, ['customerPass', 'adSignals'] as const],
])('@seatlayer/react %s: who is signed in on the page', (name, base, asked) => {
  const show = async (props: Record<string, unknown>) => {
    const component = name === 'SeatPicker'
      ? (await import('../src/SeatPicker')).SeatPicker : (await import('../src/SeasonPicker')).SeasonPicker;
    await act(async () => root.render(createElement(component as unknown as FunctionComponent, { ...base, ...props } as object)));
  };

  it('asks the newest answer and never rebuilds for it', async () => {
    await show(answering('old', asked));
    await show(answering('new', asked));
    expect(constructed).toHaveLength(1);
    for (const option of asked) expect(await (constructed[0]![option] as () => unknown)()).toBe('new');
    await show({});
    for (const option of asked) expect(await (constructed[0]![option] as () => unknown)()).toBeUndefined();
  });

  it('gives the picker none of them when the page has none', async () => {
    await show({});
    for (const option of options) expect(constructed[0]).not.toHaveProperty(option);
  });
});
