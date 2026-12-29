import { beforeEach, describe, expect, it, vi } from 'vitest';

const constructed = vi.hoisted(() => [] as Array<Record<string, unknown>>);
vi.mock('@seatlayer/js', () => ({
  SeasonPicker: class {
    constructor(options: Record<string, unknown>) { constructed.push(options); }
    render() { return Promise.resolve(this); }
    destroy() { /* nothing to take down */ }
  },
}));

type Component = Record<string, unknown> & { ngOnChanges(changes: Record<string, unknown>): void };

async function component(): Promise<Component> {
  const { SeatLayerSeasonPickerComponent } = await import('../src/season-picker.component');
  const value = Object.create(SeatLayerSeasonPickerComponent.prototype) as Component;
  return Object.assign(value, {
    season: 'sea_1', picker: null,
    container: { nativeElement: document.createElement('div') },
    zone: { runOutsideAngular: (fn: () => void) => fn(), run: (fn: () => void) => fn() },
  });
}

beforeEach(() => { constructed.length = 0; });

describe('@seatlayer/angular SeasonPicker: who is signed in on the page', () => {
  it('asks the newest customerPass and adSignals, and never rebuilds for them', async () => {
    const value = await component();
    value.customerPass = async () => 'old';
    value.adSignals = () => ({ consent: 'granted', fbp: 'old' });
    value.ngOnChanges({ season: { currentValue: 'sea_1' } });
    value.customerPass = async () => 'new';
    value.adSignals = () => ({ consent: 'granted', fbp: 'new' });
    value.ngOnChanges({ customerPass: { currentValue: value.customerPass }, adSignals: { currentValue: value.adSignals } });
    expect(constructed).toHaveLength(1);
    await expect((constructed[0]!.customerPass as () => Promise<unknown>)()).resolves.toBe('new');
    expect((constructed[0]!.adSignals as () => unknown)()).toEqual({ consent: 'granted', fbp: 'new' });
  });

  it('gives the picker none of them when the page has none', async () => {
    const value = await component();
    value.ngOnChanges({ season: { currentValue: 'sea_1' } });
    expect(constructed[0]!.customerPass).toBeUndefined();
    expect(constructed[0]!.adSignals).toBeUndefined();
  });
});
