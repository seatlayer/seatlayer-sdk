import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, shallowRef, type App } from 'vue';

const constructed: Array<Record<string, unknown>> = [];
vi.mock('@seatlayer/js', () => ({
  SeasonPicker: class {
    constructor(options: Record<string, unknown>) { constructed.push(options); }
    render() { return Promise.resolve(this); }
    destroy() { /* nothing to take down */ }
  },
}));
const { SeasonPicker } = await import('../src/SeasonPicker');

let app: App | null = null;
let host: HTMLDivElement;
beforeEach(() => {
  constructed.length = 0;
  host = document.createElement('div');
  document.body.append(host);
});
afterEach(() => {
  app?.unmount();
  app = null;
  host.remove();
});

describe('@seatlayer/vue SeasonPicker: who is signed in on the page', () => {
  it('asks the newest customerPass and adSignals, and never rebuilds for them', async () => {
    const props = shallowRef<Record<string, unknown>>({});
    const answers = (said: string) => ({ customerPass: async () => said, adSignals: () => ({ consent: 'granted', fbp: said }) });
    props.value = answers('old');
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1', ...props.value }) }));
    app.mount(host);
    await nextTick();
    props.value = answers('new');
    await nextTick();
    expect(constructed).toHaveLength(1);
    await expect((constructed[0]!.customerPass as () => Promise<unknown>)()).resolves.toBe('new');
    expect((constructed[0]!.adSignals as () => unknown)()).toEqual({ consent: 'granted', fbp: 'new' });
  });

  it('gives the picker none of them when the page has none', async () => {
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1' }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]!.customerPass).toBeUndefined();
    expect(constructed[0]!.adSignals).toBeUndefined();
  });
});
