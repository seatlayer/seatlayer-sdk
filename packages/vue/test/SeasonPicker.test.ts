import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, defineComponent, h, nextTick, ref, shallowRef, type App } from 'vue';
import type { SeasonPickerExposed } from '../src/SeasonPicker';

const constructed: Array<Record<string, unknown>> = [];
const calls: Array<{ method: string; args: unknown[] }> = [];

vi.mock('@seatlayer/js', () => ({
  SeasonPicker: class {
    constructor(options: Record<string, unknown>) { constructed.push(options); }
    render() { calls.push({ method: 'render', args: [] }); return Promise.resolve(this); }
    destroy() { calls.push({ method: 'destroy', args: [] }); }
    holdSameSeat(...args: unknown[]) {
      calls.push({ method: 'holdSameSeat', args });
      return Promise.resolve({ operationId: args[1] });
    }
    holdBestAvailable(...args: unknown[]) {
      calls.push({ method: 'holdBestAvailable', args });
      return Promise.resolve({ operationId: args[1] });
    }
    restoreOperation() { return Promise.resolve(null); }
    markBooked() { return Promise.resolve(true); }
    release() { return Promise.resolve(); }
    createRenewalIntent(...args: unknown[]) { return Promise.resolve({ offerId: args[0] }); }
    getDescriptor() { return { key: 'sea_1' }; }
    getAvailability() { return { freeCount: 4 }; }
    getHandoff() { return { operationId: 'sop_1' }; }
    getHeldOrder() { return { operationId: 'sop_1', expiresAt: 1, currency: 'USD', seats: [], totalMinor: 0 }; }
    startDatesCheckout(...args: unknown[]) {
      calls.push({ method: 'startDatesCheckout', args });
      return Promise.resolve({ sessionId: 'cs_1' });
    }
  },
}));

const { SeasonPicker } = await import('../src/SeasonPicker');
let app: App | null = null;
let host: HTMLDivElement;

beforeEach(() => {
  constructed.length = 0;
  calls.length = 0;
  host = document.createElement('div');
  document.body.appendChild(host);
});

afterEach(() => {
  app?.unmount();
  app = null;
  host.remove();
});

describe('@seatlayer/vue SeasonPicker', () => {
  it('maps events and handle methods while rebuilding only on identity changes', async () => {
    const seasonKey = ref('sea_1');
    const exposed = ref<SeasonPickerExposed | null>(null);
    const onHoldChange = vi.fn();
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, {
        ref: exposed,
        season: seasonKey.value,
        buyerAccessToken: 'bss_secret',
        onHoldChange,
      }),
    }));
    app.mount(host);
    await nextTick();

    expect(constructed).toHaveLength(1);
    expect(constructed[0]).toMatchObject({ season: 'sea_1', buyerAccessToken: 'bss_secret' });
    (constructed[0]?.onHoldChange as (value: unknown) => void)({ operationId: 'sop_1' });
    expect(onHoldChange).toHaveBeenCalledWith({ operationId: 'sop_1' });
    await expect(exposed.value?.holdSameSeat(['A-1'], 'sop_1'))
      .resolves.toEqual({ operationId: 'sop_1' });
    const bestAvailable = { categoryKey: 'stalls', zoneId: 'zone_lower', accessibility: ['wheelchair'] as const, requireContiguous: true };
    await expect(exposed.value!.holdBestAvailable(2, 'sop_2', bestAvailable))
      .resolves.toEqual({ operationId: 'sop_2' });
    await exposed.value!.holdBestAvailable(1, 'sop_3');
    expect(calls.filter((call) => call.method === 'holdBestAvailable').map((call) => call.args))
      .toEqual([[2, 'sop_2', bestAvailable], [1, 'sop_3', undefined]]);
    await expect(exposed.value!.markBooked()).resolves.toBe(true);
    expect(exposed.value?.getAvailability()).toEqual({ freeCount: 4 });
    expect(exposed.value?.getHeldOrder()).toEqual({ operationId: 'sop_1', expiresAt: 1, currency: 'USD', seats: [], totalMinor: 0 });

    seasonKey.value = 'sea_2';
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(calls.filter((call) => call.method === 'destroy')).toHaveLength(1);
  });

  it('forwards priceTypes, rebuilds only when they change, and passes a type map and the guests of a table to holdSameSeat', async () => {
    const priceTypes = ref<Array<'adult' | 'child' | 'senior'>>(['adult', 'child']);
    const exposed = ref<SeasonPickerExposed | null>(null);
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, {
        ref: exposed, season: 'sea_1', buyerAccessToken: 'bss_secret', priceTypes: priceTypes.value,
      }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ priceTypes: ['adult', 'child'] });
    // A fresh array with the same types, as an inline prop is: same picker.
    priceTypes.value = ['adult', 'child'];
    await nextTick();
    expect(constructed).toHaveLength(1);
    priceTypes.value = ['adult', 'child', 'senior'];
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]).toMatchObject({ priceTypes: ['adult', 'child', 'senior'] });
    await exposed.value!.holdSameSeat(['A-1', 'A-2'], 'sop_1', { 'A-2': 'child' });
    expect(calls.filter((call) => call.method === 'holdSameSeat').at(-1)?.args)
      .toEqual([['A-1', 'A-2'], 'sop_1', { 'A-2': 'child' }]);
    await exposed.value!.holdSameSeat(['13', 'A-2'], 'sop_2', { 'A-2': 'child' }, { 13: 4 });
    expect(calls.filter((call) => call.method === 'holdSameSeat').at(-1)?.args)
      .toEqual([['13', 'A-2'], 'sop_2', { 'A-2': 'child' }, { 13: 4 }]);
  });

  it('forwards `package`, and opens on another package when it changes', async () => {
    const chosen = ref('spl_half');
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', package: chosen.value, ticketsByEmail: true }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ package: 'spl_half', ticketsByEmail: true });
    chosen.value = 'spl_full';
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]).toMatchObject({ package: 'spl_full' });
  });

  it('forwards `buyerEmail` and `buyerName` for the checkout card', async () => {
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', buyerEmail: 'member@example.com', buyerName: 'Asha Rao' }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ buyerEmail: 'member@example.com', buyerName: 'Asha Rao' });
  });

  it('forwards the three 3D options, and rebuilds when one changes', async () => {
    const enable3D = ref(false);
    const enable3DCrowd = ref(false);
    const touchNavigation3D = ref<'map' | 'classic'>('classic');
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, {
        season: 'sea_1',
        enable3D: enable3D.value,
        enable3DCrowd: enable3DCrowd.value,
        touchNavigation3D: touchNavigation3D.value,
      }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({
      enable3D: false, enable3DCrowd: false, touchNavigation3D: 'classic',
    });
    enable3D.value = true;
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]).toMatchObject({ enable3D: true });
    enable3DCrowd.value = true;
    await nextTick();
    expect(constructed).toHaveLength(3);
    expect(constructed[2]).toMatchObject({ enable3DCrowd: true });
    touchNavigation3D.value = 'map';
    await nextTick();
    expect(constructed).toHaveLength(4);
    expect(constructed[3]).toMatchObject({ touchNavigation3D: 'map' });
  });

  it('forwards enableList, and rebuilds when it changes', async () => {
    const enableList = ref<boolean | undefined>(false);
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1', enableList: enableList.value }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ enableList: false });
    enableList.value = undefined;
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]?.enableList).toBeUndefined();
  });

  it('forwards the first view, and never rebuilds on it', async () => {
    const view = ref<'map' | 'venue3d'>('venue3d');
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1', initialBuyerView: view.value }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ initialBuyerView: 'venue3d' });
    view.value = 'map';
    await nextTick();
    expect(constructed).toHaveLength(1);
  });

  it('forwards the page’s discount code, and never rebuilds on it', async () => {
    const discountCode = ref('SPRING10');
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1', discountCode: discountCode.value }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ discountCode: 'SPRING10' });
    discountCode.value = 'OTHER';
    await nextTick();
    expect(constructed).toHaveLength(1);
  });

  it('forwards how the seats arrive, and never rebuilds on it', async () => {
    const byCount = (seats: number) => (seats > 40_000 ? 'viewport' as const : 'progressive' as const);
    const reveal = shallowRef<'plain' | typeof byCount>(byCount);
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1', loadingReveal: reveal.value }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]).toMatchObject({ loadingReveal: byCount });
    reveal.value = 'plain';
    await nextTick();
    expect(constructed).toHaveLength(1);
  });

  it('sends the three 3D options as undefined when the host sets none', async () => {
    app = createApp(defineComponent({ setup: () => () => h(SeasonPicker, { season: 'sea_1' }) }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]?.enable3D).toBeUndefined();
    expect(constructed[0]?.enable3DCrowd).toBeUndefined();
    expect(constructed[0]?.touchNavigation3D).toBeUndefined();
  });

  it('forwards releaseHoldOnDestroy (off unless set), never rebuilds on it, and the picker reads the current value', async () => {
    const release = ref<boolean | undefined>(undefined);
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', releaseHoldOnDestroy: release.value }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]?.releaseHoldOnDestroy).toBeUndefined();
    release.value = true;
    await nextTick();
    expect(constructed).toHaveLength(1);
    expect(constructed[0]).toMatchObject({ season: 'sea_1', releaseHoldOnDestroy: true });
    release.value = false;
    await nextTick();
    expect(constructed).toHaveLength(1);
    expect(constructed[0]?.releaseHoldOnDestroy).toBe(false);
    // One render and no destroy: the picker was never rebuilt for this option.
    expect(calls.map((c) => c.method)).toEqual(['render']);
  });

  it('forwards singleDates (unset unless given), and rebuilds when it changes', async () => {
    const single = ref<boolean | undefined>(undefined);
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', singleDates: single.value }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]?.singleDates).toBeUndefined();
    single.value = true;
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]).toMatchObject({ season: 'sea_1', singleDates: true });
  });

  it('forwards followOpening (unset unless given), and rebuilds when it changes', async () => {
    const follow = ref<boolean | undefined>(undefined);
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', followOpening: follow.value }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]?.followOpening).toBeUndefined();
    follow.value = true;
    await nextTick();
    expect(constructed).toHaveLength(2);
    expect(constructed[1]).toMatchObject({ season: 'sea_1', followOpening: true });
  });

  it('forwards `date` with `openOn`, and opens on another date when it changes', async () => {
    const opening = ref<{ openOn?: 'dates'; date?: string }>({});
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { season: 'sea_1', ...opening.value }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructed[0]?.openOn).toBeUndefined();
    expect(constructed[0]?.date).toBeUndefined();
    opening.value = { openOn: 'dates', date: 'ev_may_1' };
    await nextTick();
    expect(constructed[1]).toMatchObject({ season: 'sea_1', openOn: 'dates', date: 'ev_may_1' });
    opening.value = { openOn: 'dates', date: 'ev_may_2' };
    await nextTick();
    expect(constructed).toHaveLength(3);
    expect(constructed[2]).toMatchObject({ openOn: 'dates', date: 'ev_may_2' });
  });

  it('exposes startDatesCheckout, and throws once the picker is unmounted, as the other holds do', async () => {
    const exposed = ref<SeasonPickerExposed | null>(null);
    app = createApp(defineComponent({
      setup: () => () => h(SeasonPicker, { ref: exposed, season: 'sea_1', singleDates: true }),
    }));
    app.mount(host);
    await nextTick();
    const handle = exposed.value!;
    const input = { buyerEmail: 'member@example.com', buyerName: 'Asha Rao', returnUrl: 'https://tickets.example.com/done' };
    await expect(handle.startDatesCheckout!(input)).resolves.toEqual({ sessionId: 'cs_1' });
    expect(calls.filter((call) => call.method === 'startDatesCheckout').map((call) => call.args))
      .toEqual([[input]]);

    app.unmount();
    app = null;
    expect(() => handle.startDatesCheckout!({ buyerEmail: 'member@example.com' }))
      .toThrow('seatlayer: Vue SeasonPicker is not mounted');
    expect(() => handle.holdSameSeat(['A-1'], 'sop_1'))
      .toThrow('seatlayer: Vue SeasonPicker is not mounted');
  });
});
