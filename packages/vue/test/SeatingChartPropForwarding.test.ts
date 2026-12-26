import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { defineComponent, h, nextTick, ref, shallowRef } from 'vue';
import { createApp, type App } from 'vue';

/**
 * Regression guard for a silent prop drop.
 *
 * The wrapper hand-copies each prop onto the core options object, so a new
 * option can typecheck on the component and then be discarded at runtime — the
 * exact failure the React wrapper shipped between 0.17 and 0.19, where a host
 * wiring up pricing got a green build and wrong prices with no signal anywhere.
 *
 * These tests assert against the options the core class actually receives.
 */

const constructorCalls: Array<Record<string, unknown>> = [];
const renderCalls: number[] = [];
const destroyCalls: number[] = [];

// The binding contract (`SEATING_CHART_IDENTITY_PROPS`, `bindSeatingChartHandle`,
// `buildSeatingChartOptions`) is imported REAL — it is the thing the wrapper is
// now a shell over, and faking it would fake away what these tests check. Only
// the chart class is a stub. The module has no runtime imports of its own, so
// pulling it in costs nothing.
vi.mock('@seatlayer/js', async () => ({
  ...(await vi.importActual<typeof import('@seatlayer/js')>('@seatlayer/js')),
  SeatingChart: class {
    constructor(options: Record<string, unknown>) {
      constructorCalls.push(options);
    }

    render() {
      renderCalls.push(constructorCalls.length);
      return Promise.resolve();
    }

    destroy() {
      destroyCalls.push(constructorCalls.length);
    }

    hold() {
      return Promise.resolve(null);
    }
  },
  SeatPicker: class {},
  attachPickerFrame: () => undefined,
}));

const { SeatingChart } = await import('../src/index');

let app: App | null = null;
let host: HTMLDivElement;

beforeEach(() => {
  constructorCalls.length = 0;
  renderCalls.length = 0;
  destroyCalls.length = 0;
  host = document.createElement('div');
  document.body.appendChild(host);
});

afterEach(() => {
  app?.unmount();
  app = null;
  host.remove();
});

function mount(props: Record<string, unknown>, listeners: Record<string, unknown> = {}) {
  app = createApp(defineComponent({
    setup: () => () => h(SeatingChart, { ...props, ...listeners }),
  }));
  app.mount(host);
}

describe('SeatingChart prop forwarding', () => {
  it('forwards every declared prop to the core options', async () => {
    mount({
      event: 'summer-gala',
      apiBase: 'https://api.example',
      maxSelection: 4,
      selectionValidators: [{ type: 'consecutiveSeats' }],
      publicKey: 'pk_test_x',
      locale: 'fr-FR',
      currency: 'EUR',
      colorblindSafe: true,
      seatTooltip: false,
      messages: { holdButton: 'Réserver' },
    });
    await nextTick();

    expect(constructorCalls).toHaveLength(1);
    expect(constructorCalls[0]).toMatchObject({
      event: 'summer-gala',
      apiBase: 'https://api.example',
      maxSelection: 4,
      selectionValidators: [{ type: 'consecutiveSeats' }],
      publicKey: 'pk_test_x',
      locale: 'fr-FR',
      currency: 'EUR',
      colorblindSafe: true,
      seatTooltip: false,
      messages: { holdButton: 'Réserver' },
    });
  });

  it('renders once on mount and destroys on unmount', async () => {
    mount({ event: 'summer-gala' });
    await nextTick();

    expect(renderCalls).toHaveLength(1);
    expect(destroyCalls).toHaveLength(0);

    app?.unmount();
    app = null;
    expect(destroyCalls).toHaveLength(1);
  });

  it('translates core callbacks into Vue events', async () => {
    const onSelectionChange = vi.fn();
    const onHint = vi.fn();
    mount({ event: 'summer-gala' }, {
      onSelectionChange,
      onHint,
    });
    await nextTick();

    const options = constructorCalls[0] as Record<string, (arg: unknown) => void>;
    options.onSelectionChange([{ id: 'A-1' }]);
    // onHint fires with null to clear a hint — the wrapper must not drop that.
    options.onHint(null);

    expect(onSelectionChange).toHaveBeenCalledWith([{ id: 'A-1' }]);
    expect(onHint).toHaveBeenCalledWith(null);
  });

  it('forwards the buyer access options and emits the access events', async () => {
    const buyerAccessTokenProvider = vi.fn(async () => ({ token: 'bse_x' }));
    const onAccessExpired = vi.fn();
    const onAccessUnavailable = vi.fn();
    const onSelectedObjectUnavailable = vi.fn();
    mount(
      { event: 'summer-gala', buyerAccessTokenProvider, buyerAccessToken: 'bse_seed' },
      { onAccessExpired, onAccessUnavailable, onSelectedObjectUnavailable },
    );
    await nextTick();

    expect(constructorCalls[0]).toMatchObject({
      buyerAccessTokenProvider,
      buyerAccessToken: 'bse_seed',
    });

    const options = constructorCalls[0] as Record<string, (arg: unknown) => void>;
    options.onAccessExpired({ reason: 'unauthorized', refreshed: false });
    options.onAccessUnavailable({ reason: 'revoked', retryable: false });
    options.onSelectedObjectUnavailable({ labels: ['A-1'], reason: 'ineligible' });

    expect(onAccessExpired).toHaveBeenCalledWith({ reason: 'unauthorized', refreshed: false });
    expect(onAccessUnavailable).toHaveBeenCalledWith({ reason: 'revoked', retryable: false });
    expect(onSelectedObjectUnavailable).toHaveBeenCalledWith({
      labels: ['A-1'],
      reason: 'ineligible',
    });
  });

  it('rebuilds only when an identity prop changes', async () => {
    const eventKey = ref('gala-one');
    const maxSelection = ref(2);

    app = createApp(defineComponent({
      setup: () => () => h(SeatingChart, { event: eventKey.value, maxSelection: maxSelection.value }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructorCalls).toHaveLength(1);

    // An identity prop — must rebuild.
    eventKey.value = 'gala-two';
    await nextTick();
    expect(constructorCalls).toHaveLength(2);
    expect(constructorCalls[1]).toMatchObject({ event: 'gala-two' });
    // The old canvas is torn down rather than leaked.
    expect(destroyCalls).toHaveLength(1);
  });

  it('forwards the three 3D options, and rebuilds when one changes', async () => {
    const enable3D = ref(false);
    const enable3DCrowd = ref(false);
    const touchNavigation3D = ref<'map' | 'classic'>('classic');
    app = createApp(defineComponent({
      setup: () => () => h(SeatingChart, {
        event: 'summer-gala',
        enable3D: enable3D.value,
        enable3DCrowd: enable3DCrowd.value,
        touchNavigation3D: touchNavigation3D.value,
      }),
    }));
    app.mount(host);
    await nextTick();
    expect(constructorCalls).toHaveLength(1);
    expect(constructorCalls[0]).toMatchObject({
      enable3D: false, enable3DCrowd: false, touchNavigation3D: 'classic',
    });

    enable3D.value = true;
    await nextTick();
    expect(constructorCalls).toHaveLength(2);
    expect(constructorCalls[1]).toMatchObject({ enable3D: true });

    enable3DCrowd.value = true;
    await nextTick();
    expect(constructorCalls).toHaveLength(3);
    expect(constructorCalls[2]).toMatchObject({ enable3DCrowd: true });

    touchNavigation3D.value = 'map';
    await nextTick();
    expect(constructorCalls).toHaveLength(4);
    expect(constructorCalls[3]).toMatchObject({ touchNavigation3D: 'map' });
    expect(destroyCalls).toHaveLength(3);
  });

  it('forwards how the seats arrive, and never rebuilds on it', async () => {
    const byCount = (seats: number) => (seats > 40_000 ? 'viewport' as const : 'progressive' as const);
    const reveal = shallowRef<'plain' | typeof byCount>(byCount);
    app = createApp(defineComponent({ setup: () => () => h(SeatingChart, { event: 'summer-gala', loadingReveal: reveal.value }) }));
    app.mount(host);
    await nextTick();
    expect(constructorCalls[0]).toMatchObject({ loadingReveal: byCount });
    reveal.value = 'plain';
    await nextTick();
    expect(constructorCalls).toHaveLength(1);
  });

  it('sends the three 3D options as undefined when the host sets none', async () => {
    mount({ event: 'summer-gala' });
    await nextTick();
    // Vue casts an absent Boolean prop to false unless it has a default; these
    // must stay undefined so the SDK's own defaults apply.
    expect(constructorCalls[0]?.enable3D).toBeUndefined();
    expect(constructorCalls[0]?.enable3DCrowd).toBeUndefined();
    expect(constructorCalls[0]?.touchNavigation3D).toBeUndefined();
  });

  it('forwards the display options and emits the added events', async () => {
    const values = {
      theme: { mode: 'dark' },
      pricing: { prices: [] },
      telemetry: false,
      languages: ['en', 'de'],
      mapTheme: {},
      chrome: { view3dCaption: false },
      floorLabelStyle: 'number',
      enableSeatView: true,
      max3DSeats: 1200,
      initialBuyerView: 'chart' as const,
      defaultBuyerView: (seats: number) => (seats > 500 ? 'venue3d' as const : 'map' as const),
      prepare3D: true,
      leaveSlow3D: true,
      unselectableAsUnavailable: true,
    };
    const listeners = {
      onConnectionChange: vi.fn(), onStatusChange: vi.fn(), onSalesClosed: vi.fn(),
      onViewChange: vi.fn(), onMapStateChange: vi.fn(), onSectionFocus: vi.fn(),
      onSeatRetap: vi.fn(), onSeatViewChange: vi.fn(), onBuyerViewChange: vi.fn(),
      onFocusPointChange: vi.fn(), onGaPrompt: vi.fn(), onSlow3d: vi.fn(),
    };
    // Where the core's name for a callback is not the one Vue makes of the event's name.
    const coreNames: Record<string, string> = { onGaPrompt: 'onGAPrompt', onSlow3d: 'onSlow3D' };
    mount({ event: 'summer-gala', ...values }, listeners);
    await nextTick();

    expect(constructorCalls).toHaveLength(1);
    expect(constructorCalls[0]).toMatchObject(values);

    const voidEvents = new Set(['onStatusChange', 'onSalesClosed', 'onViewChange', 'onMapStateChange']);
    const options = constructorCalls[0] as Record<string, (arg?: unknown) => void>;
    for (const [name, spy] of Object.entries(listeners)) {
      const arg = { from: name };
      options[coreNames[name] ?? name]!(arg);
      expect(spy, `${name} was not emitted`).toHaveBeenCalledTimes(1);
      if (voidEvents.has(name)) expect(spy).toHaveBeenCalledWith();
      else expect(spy).toHaveBeenCalledWith(arg);
    }
  });

  it('sends telemetry and enableSeatView as undefined when the host sets neither', async () => {
    mount({ event: 'summer-gala' });
    await nextTick();
    expect(constructorCalls[0]?.telemetry).toBeUndefined();
    expect(constructorCalls[0]?.enableSeatView).toBeUndefined();
  });
});
