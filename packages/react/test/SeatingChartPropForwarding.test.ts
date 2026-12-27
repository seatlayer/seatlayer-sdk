import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';

const constructed: Array<Record<string, unknown>> = [];
const destroyed: Array<unknown> = [];

// The binding contract (`bindSeatingChartHandle`, `buildSeatingChartOptions`) is
// imported REAL — it is what the wrapper is now a shell over, so faking it would
// fake away what this test checks. Only the chart class is a stub. That module
// has no runtime imports of its own, so pulling it in costs nothing.
vi.mock('@seatlayer/js', async () => ({
  ...(await vi.importActual<typeof import('@seatlayer/js')>('@seatlayer/js')),
  SeatingChart: class {
    constructor(options: Record<string, unknown>) { constructed.push(options); }
    render() { return Promise.resolve(); }
    destroy() { destroyed.push(this); }
  },
}));

/** The added callbacks the chart calls without an argument. */
const VOID_CALLBACKS = new Set(['onStatusChange', 'onSalesClosed', 'onViewChange', 'onMapStateChange']);

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  constructed.length = 0;
  destroyed.length = 0;
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('SeatingChart prop forwarding', () => {
  it('forwards selection policy and remounts when an identity policy changes', async () => {
    const { SeatingChart } = await import('../src/SeatingChart');
    const initialValidators = [{ type: 'minimumSelectedPlaces' as const, minimum: 2 }];
    await act(async () => {
      root.render(createElement(SeatingChart, {
        event: 'ev_1', initialView: 'flat', errorDisplay: 'none',
        selectionValidators: initialValidators,
      }));
    });
    expect(constructed).toHaveLength(1);
    expect(constructed[0]).toMatchObject({
      initialView: 'flat', errorDisplay: 'none', selectionValidators: initialValidators,
    });

    const nextValidators = [{ type: 'consecutiveSeats' as const }];
    await act(async () => {
      root.render(createElement(SeatingChart, {
        event: 'ev_1', initialView: 'isometric', errorDisplay: 'message',
        selectionValidators: nextValidators,
      }));
    });
    expect(constructed).toHaveLength(2);
    expect(destroyed).toHaveLength(1);
    expect(constructed[1]).toMatchObject({
      initialView: 'isometric', errorDisplay: 'message', selectionValidators: nextValidators,
    });
  });

  it('forwards the three 3D options, and remounts when one changes', async () => {
    const { SeatingChart } = await import('../src/SeatingChart');
    const three = { enable3D: false, enable3DCrowd: false, touchNavigation3D: 'classic' as const };
    await act(async () => {
      root.render(createElement(SeatingChart, { event: 'ev_1', ...three }));
    });
    expect(constructed).toHaveLength(1);
    expect(constructed[0]).toMatchObject(three);

    // Same values again: no rebuild.
    await act(async () => {
      root.render(createElement(SeatingChart, { event: 'ev_1', ...three }));
    });
    expect(constructed).toHaveLength(1);

    for (const [prop, value] of [
      ['enable3D', true], ['enable3DCrowd', true], ['touchNavigation3D', 'map'],
    ] as const) {
      const before = constructed.length;
      await act(async () => {
        root.render(createElement(SeatingChart, { event: 'ev_1', ...three, [prop]: value }));
      });
      expect(constructed, `${prop} did not rebuild`).toHaveLength(before + 1);
      expect(constructed.at(-1)).toMatchObject({ [prop]: value });
      // Back to the base values for the next prop.
      await act(async () => {
        root.render(createElement(SeatingChart, { event: 'ev_1', ...three }));
      });
    }
  });

  it('forwards how the seats arrive, and never rebuilds on it', async () => {
    const { SeatingChart } = await import('../src/SeatingChart');
    const reveal = (seats: number) => (seats > 40_000 ? 'viewport' as const : 'progressive' as const);
    await act(async () => root.render(createElement(SeatingChart, { event: 'ev_1', loadingReveal: reveal })));
    expect(constructed[0]).toMatchObject({ loadingReveal: reveal });
    await act(async () => root.render(createElement(SeatingChart, { event: 'ev_1', loadingReveal: 'plain' })));
    expect(constructed).toHaveLength(1);
  });

  it('sends the three 3D options as undefined when the host sets none', async () => {
    const { SeatingChart } = await import('../src/SeatingChart');
    await act(async () => {
      root.render(createElement(SeatingChart, { event: 'ev_1' }));
    });
    expect(constructed[0]?.enable3D).toBeUndefined();
    expect(constructed[0]?.enable3DCrowd).toBeUndefined();
    expect(constructed[0]?.touchNavigation3D).toBeUndefined();
  });

  it('forwards the display options and calls the added callbacks', async () => {
    const { SeatingChart } = await import('../src/SeatingChart');
    const values = {
      theme: { mode: 'dark' as const },
      pricing: { prices: [] },
      telemetry: false,
      languages: ['en', 'de'],
      mapTheme: {},
      chrome: { view3dCaption: false },
      floorLabelStyle: 'number' as const,
      enableSeatView: true,
      max3DSeats: 1200,
      initialBuyerView: 'chart' as const,
      defaultBuyerView: (seats: number) => (seats > 500 ? 'venue3d' as const : 'map' as const),
      prepare3D: true,
      leaveSlow3D: true,
      unselectableAsUnavailable: true,
    };
    const callbacks = {
      onConnectionChange: vi.fn(), onStatusChange: vi.fn(), onSalesClosed: vi.fn(),
      onViewChange: vi.fn(), onMapStateChange: vi.fn(), onSectionFocus: vi.fn(),
      onSeatRetap: vi.fn(), onSeatViewChange: vi.fn(), onBuyerViewChange: vi.fn(),
      onFocusPointChange: vi.fn(), onGAPrompt: vi.fn(), onSlow3D: vi.fn(),
    };
    await act(async () => {
      root.render(createElement(SeatingChart, { event: 'ev_1', ...values, ...callbacks } as never));
    });
    expect(constructed).toHaveLength(1);
    expect(constructed[0]).toMatchObject(values);

    const options = constructed[0] as Record<string, (arg?: unknown) => void>;
    for (const [name, spy] of Object.entries(callbacks)) {
      const arg = { from: name };
      options[name]!(arg);
      expect(spy, `${name} did not reach the host`).toHaveBeenCalledTimes(1);
      if (VOID_CALLBACKS.has(name)) expect(spy).toHaveBeenCalledWith();
      else expect(spy).toHaveBeenCalledWith(arg);
    }
  });
});
