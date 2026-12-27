import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  EventEmitter,
  Input,
  NgZone,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  inject,
} from '@angular/core';
import {
  SeatingChart as CoreSeatingChart,
  SEATING_CHART_IDENTITY_PROPS,
  bindSeatingChartHandle,
  buildSeatingChartOptions,
  type RendererViewMode,
  type SeatingChartHandle,
  type SeatingChartOptions,
  type SelectedSeat,
  type HoldResult,
  type BestAvailableResult,
  type GAAreaAvailability,
  type SeatHoverDetails,
  type PickerSelectionValidity,
  type SeatingChartPickerState,
  type PickerSelectionValidator,
  type BuyerAccessToken,
  type BuyerAccessTokenProvider,
  type BuyerAccessExpiredEvent,
  type BuyerAccessUnavailableEvent,
  type SelectedObjectUnavailableEvent,
} from '@seatlayer/js';

/** The argument a `SeatingChart` callback option is called with. */
type CallbackArg<K extends keyof SeatingChartOptions> =
  NonNullable<SeatingChartOptions[K]> extends (arg: infer A) => unknown ? A : never;

/**
 * Angular wrapper around the framework-agnostic `@seatlayer/js` SDK.
 *
 * Standalone, so it is imported directly rather than through an NgModule.
 *
 * The canvas is created once and torn down on destroy. Only the inputs that
 * change the chart's identity (`SEATING_CHART_IDENTITY_PROPS`: `event`,
 * `apiBase`, `maxSelection`, `numberOfPlacesToSelect`, `publicKey`, `locale`, `currency`,
 * `colorblindSafe`, `initialView`, `errorDisplay`, `enable3D`, `enable3DCrowd`,
 * `touchNavigation3D`) trigger a rebuild, so an
 * unrelated change-detection pass never destroys the canvas mid-selection.
 *
 * @example
 * ```html
 * <seatlayer-seating-chart
 *   #chart
 *   event="summer-gala"
 *   (selectionChange)="onSelectionChange($event)"
 *   (hold)="onHold($event)"
 * />
 * <button (click)="chart.hold()">Continue</button>
 * ```
 */
@Component({
  selector: 'seatlayer-seating-chart',
  standalone: true,
  template: '<div #container class="seatlayer-container"></div>',
  styles: [':host { display: block; } .seatlayer-container { width: 100%; height: 100%; }'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SeatLayerSeatingChartComponent implements OnChanges {
  /** Event key to render. Changing it rebuilds the chart. */
  @Input({ required: true }) event!: string;

  /** API base URL. Defaults to the public API. */
  @Input() apiBase?: string;

  /** Cap on how many seats a buyer may select. */
  @Input() maxSelection?: number;

  /** Object ids or public labels selected after availability loads. */
  @Input() selectedObjects?: string[];

  /** Object ids or public labels the buyer may select. */
  @Input() selectableObjects?: string[] | null;

  /** Exact ticket count required for a valid selection. */
  @Input() numberOfPlacesToSelect?: number;

  /** Local buyer selection guards. Changing them rebuilds the chart. */
  @Input() selectionValidators?: PickerSelectionValidator[];

  /** Publishable key, when your integration uses one. */
  @Input() publicKey?: string;

  /** BCP-47 locale for built-in copy. */
  @Input() locale?: string;

  /** ISO currency for price formatting. */
  @Input() currency?: string;

  /** Render with colorblind-safe seat glyphs. */
  @Input() colorblindSafe?: boolean;

  /**
   * Initial canvas projection. Read once when the chart is built, so changing
   * it rebuilds.
   * @deprecated `'isometric'` and `'perspective'` are retired in favour of the
   * real 3D venue view; use `'flat'`.
   */
  @Input() initialView?: RendererViewMode;

  /**
   * What the BUYER sees when the chart cannot load: `'message'` (default) is a
   * styleable notice with a Try again button, `'none'` is silent for hosts that
   * render their own failure UI from `errored`.
   */
  @Input() errorDisplay?: 'message' | 'none';

  /** Offer the 3D venue view (default true). Changing it rebuilds. */
  @Input() enable3D?: boolean;

  /** The standing crowd in 3D, drawn by default; false turns it off. Changing it rebuilds. */
  @Input() enable3DCrowd?: boolean;

  /** How fingers move the 3D view: `'map'` (default) or `'classic'`. Changing it rebuilds. */
  @Input() touchNavigation3D?: 'map' | 'classic';

  /** Show the built-in seat tooltip. Set false to draw your own from `seatHover`. */
  @Input() seatTooltip?: boolean;

  /** Copy overrides, read once per rebuild. */
  @Input() messages?: SeatingChartOptions['messages'];

  /**
   * Sales Channels: mint a buyer access session on demand. Called with a
   * `reason`; returns `{ token, expiresAt }` from YOUR backend. The token is
   * held in memory only — never storage, never a URL, never a log.
   */
  @Input() buyerAccessTokenProvider?: BuyerAccessTokenProvider;

  /** One-shot session for hosts that own the lifecycle. Cannot be renewed. */
  @Input() buyerAccessToken?: string | BuyerAccessToken;

  /** Light, dark or auto (`{ mode }`). Read once per mount. */
  @Input() theme?: SeatingChartOptions['theme'];

  /** Your own prices per category or object. Read once per mount. */
  @Input() pricing?: SeatingChartOptions['pricing'];

  /** Usage telemetry; false turns it off. Read once per mount. */
  @Input() telemetry?: boolean;

  /** Languages offered to the buyer. Read once per mount. */
  @Input() languages?: string[];

  /** Map colours. Read once per mount. */
  @Input() mapTheme?: SeatingChartOptions['mapTheme'];

  /** Turn off built-in 3D and seat-view captions you draw yourself. Read once per mount. */
  @Input() chrome?: SeatingChartOptions['chrome'];

  /** Level labels by `'name'` or `'number'`. Read once per mount. */
  @Input() floorLabelStyle?: SeatingChartOptions['floorLabelStyle'];

  /** Offer the view from a seat. Read once per mount. */
  @Input() enableSeatView?: boolean;

  /** Cap on seats drawn in 3D. Read once per mount. */
  @Input() max3DSeats?: number;

  /**
   * The view the buyer sees first: `'map'` (default), `'venue3d'`, or
   * `'chart'` for the one the floor plan chose. Read once per mount.
   */
  @Input() initialBuyerView?: SeatingChartOptions['initialBuyerView'];

  /** How the map's seats arrive; `'viewport'` builds only those round the view of a very large hall. Read once per mount. */
  @Input() loadingReveal?: SeatingChartOptions['loadingReveal'];

  /** With `initialBuyerView` `'chart'`: the first view by the number of seats. Read once per mount. */
  @Input() defaultBuyerView?: SeatingChartOptions['defaultBuyerView'];

  /** Make 3D ready while the buyer looks at the map. Read once per mount. */
  @Input() prepare3D?: SeatingChartOptions['prepare3D'];

  /** Leave a 3D view that the device draws too slowly; `slow3D` tells your page. Read once per mount. */
  @Input() leaveSlow3D?: boolean;

  /** Paint free seats outside `selectableObjects` as unavailable. Read once per mount. */
  @Input() unselectableAsUnavailable?: boolean;

  /** The buyer's selection changed. */
  @Output() readonly selectionChange: EventEmitter<SelectedSeat[]> = new EventEmitter<SelectedSeat[]>();

  /** Exact-count state changed. */
  @Output() readonly selectionValidityChange: EventEmitter<PickerSelectionValidity> =
    new EventEmitter<PickerSelectionValidity>();

  /** The exact count was reached. */
  @Output() readonly selectionValid: EventEmitter<SelectedSeat[]> = new EventEmitter<SelectedSeat[]>();

  /** The selection is not at the exact count. */
  @Output() readonly selectionInvalid: EventEmitter<PickerSelectionValidity> =
    new EventEmitter<PickerSelectionValidity>();

  /** The active selection cap was reached. */
  @Output() readonly selectionLimit: EventEmitter<number> = new EventEmitter<number>();

  /** A hold succeeded. */
  @Output() readonly hold: EventEmitter<HoldResult> = new EventEmitter<HoldResult>();

  /** A previous hold was restored on mount. */
  @Output() readonly holdRestored: EventEmitter<HoldResult> = new EventEmitter<HoldResult>();

  /** The active hold lapsed. */
  @Output() readonly holdExpired: EventEmitter<void> = new EventEmitter<void>();

  /** A GA area was clicked. */
  @Output() readonly gaClick: EventEmitter<GAAreaAvailability> = new EventEmitter<GAAreaAvailability>();

  /** The same press, with the quantities the buyer may choose. */
  @Output() readonly gaPrompt: EventEmitter<CallbackArg<'onGAPrompt'>> = new EventEmitter<CallbackArg<'onGAPrompt'>>();

  /** Something failed — a network error, a rejected hold. */
  @Output() readonly errored: EventEmitter<unknown> = new EventEmitter<unknown>();

  /** A floor deck was tapped in the 3D view. */
  @Output() readonly deckTap: EventEmitter<string> = new EventEmitter<string>();

  /** A transient hint worth showing the buyer, or `null` to clear it. */
  @Output() readonly hint: EventEmitter<string | null> = new EventEmitter<string | null>();

  /** The pointer moved onto a seat, or off one (`null`). */
  @Output() readonly seatHover: EventEmitter<SeatHoverDetails | null> = new EventEmitter<SeatHoverDetails | null>();

  /** The buyer access session lapsed; `refreshed` says whether it recovered. */
  @Output() readonly accessExpired: EventEmitter<BuyerAccessExpiredEvent> =
    new EventEmitter<BuyerAccessExpiredEvent>();

  /** Private inventory is unavailable and refreshing will not fix it. */
  @Output() readonly accessUnavailable: EventEmitter<BuyerAccessUnavailableEvent> =
    new EventEmitter<BuyerAccessUnavailableEvent>();

  /** Selected-but-unheld units stopped being selectable. */
  @Output() readonly selectedObjectUnavailable: EventEmitter<SelectedObjectUnavailableEvent> =
    new EventEmitter<SelectedObjectUnavailableEvent>();

  /** The page's line to the server changed. */
  @Output() readonly connectionChange: EventEmitter<CallbackArg<'onConnectionChange'>> =
    new EventEmitter<CallbackArg<'onConnectionChange'>>();

  /** The status line over the map changed. */
  @Output() readonly statusChange: EventEmitter<void> = new EventEmitter<void>();

  /** Sales for the event closed. */
  @Output() readonly salesClosed: EventEmitter<void> = new EventEmitter<void>();

  /** The camera moved (once per frame at most). */
  @Output() readonly viewChange: EventEmitter<void> = new EventEmitter<void>();

  /** The map's state changed. */
  @Output() readonly mapStateChange: EventEmitter<void> = new EventEmitter<void>();

  /** A section was focused, or focus left (`null`). */
  @Output() readonly sectionFocus: EventEmitter<CallbackArg<'onSectionFocus'>> =
    new EventEmitter<CallbackArg<'onSectionFocus'>>();

  /** The buyer tapped a seat already in the selection. */
  @Output() readonly seatRetap: EventEmitter<CallbackArg<'onSeatRetap'>> =
    new EventEmitter<CallbackArg<'onSeatRetap'>>();

  /** Where the seat named by `setSelectionFocus` is on screen, on every camera frame. */
  @Output() readonly focusPointChange: EventEmitter<CallbackArg<'onFocusPointChange'>> =
    new EventEmitter<CallbackArg<'onFocusPointChange'>>();

  /** The view from a seat opened, or closed (`null`). */
  @Output() readonly seatViewChange: EventEmitter<CallbackArg<'onSeatViewChange'>> =
    new EventEmitter<CallbackArg<'onSeatViewChange'>>();

  /** The buyer's view changed (2D, 3D, a seat). */
  @Output() readonly buyerViewChange: EventEmitter<CallbackArg<'onBuyerViewChange'>> =
    new EventEmitter<CallbackArg<'onBuyerViewChange'>>();

  /** The device draws 3D too slowly (`leaveSlow3D`). */
  @Output() readonly slow3D: EventEmitter<CallbackArg<'onSlow3D'>> = new EventEmitter<CallbackArg<'onSlow3D'>>();

  @ViewChild('container', { static: true })
  private readonly container!: ElementRef<HTMLDivElement>;

  private readonly zone = inject(NgZone);
  private chart: CoreSeatingChart | null = null;

  /**
   * Inputs that require tearing the canvas down and rebuilding it. The shared
   * list from `@seatlayer/js`, not a hand-copied one — this is exactly the place
   * Angular fell two inputs behind React.
   */
  private static readonly REBUILD_INPUTS = SEATING_CHART_IDENTITY_PROPS;

  /**
   * The canonical forwarding object. Every imperative method below is a
   * one-line delegate to it, so the component cannot forward a method the other
   * wrappers do not, or miss one they do.
   */
  private readonly handle: SeatingChartHandle = bindSeatingChartHandle(() => this.chart);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.destroy());
  }

  ngOnChanges(changes: SimpleChanges): void {
    const needsRebuild = SeatLayerSeatingChartComponent.REBUILD_INPUTS.some((name) => name in changes);
    if (needsRebuild) {
      this.build();
    }
  }

  // ---------- imperative API, for a template ref ----------

  /** Hold the current selection. Resolves the hold, or `null` on a 409 conflict. */
  holdSelection(options?: { ttlMs?: number }): Promise<HoldResult | null> {
    return this.handle.hold(options);
  }

  /** Restore an active hold by its opaque id. */
  resumeHold(holdId: string): Promise<HoldResult | null> {
    return this.handle.resumeHold(holdId);
  }

  /** Current active hold known to the chart. */
  getCurrentHold(): HoldResult | null {
    return this.handle.getCurrentHold();
  }

  /** GA areas with live remaining capacity. */
  getGAAreas(): GAAreaAvailability[] {
    return this.handle.getGAAreas();
  }

  /** Atomically hold a quantity from one GA area. */
  holdGA(
    areaId: string,
    qty: number,
    options?: { tierId?: string | null; ttlMs?: number },
  ): Promise<HoldResult | null> {
    return this.handle.holdGA(areaId, qty, options);
  }

  /** Ask the server for the `qty` best free seats and hold them atomically. */
  bestAvailable(qty: number, categoryKey?: string): Promise<BestAvailableResult | null> {
    return this.handle.bestAvailable(qty, categoryKey);
  }

  /** Release the current hold (if any). */
  release(): Promise<void> {
    return this.handle.release();
  }

  /** Release some held labels while keeping the remainder active. */
  releaseLabels(labels: string[]): Promise<boolean> {
    return this.handle.releaseLabels(labels);
  }

  /** The current selection, with prices resolved from the chart categories. */
  getSelection(): SelectedSeat[] {
    return this.handle.getSelection();
  }

  selectObjects(objects: string[]): SelectedSeat[] {
    return this.handle.selectObjects(objects);
  }

  deselectObjects(objects: string[]): void {
    this.handle.deselectObjects(objects);
  }

  clearSelection(): void {
    this.handle.clearSelection();
  }

  selectCategories(categoryKeys: string[]): SelectedSeat[] {
    return this.handle.selectCategories(categoryKeys);
  }

  deselectCategories(categoryKeys: string[]): void {
    this.handle.deselectCategories(categoryKeys);
  }

  setSelectableObjects(objects: string[] | null): void {
    this.handle.setSelectableObjects(objects);
  }

  setMaxSelection(maxSelection: number): void {
    this.handle.setMaxSelection(maxSelection);
  }

  getSelectionValidity(): PickerSelectionValidity | null {
    return this.handle.getSelectionValidity();
  }

  /** Choose a ticket tier for a selected seat; `null` reverts to the default. */
  setSeatTier(seatId: string, tierId: string | null): void {
    this.handle.setSeatTier(seatId, tierId);
  }

  /** Set the guest count of a chosen table that is not held yet. False where the table can't take it. */
  setTableQuantity(label: string, quantity: number): boolean {
    return this.handle.setTableQuantity(label, quantity);
  }

  /** Change the guest count of a held table, in one step. `null` when refused: the hold stays as it was. */
  replaceTableQuantity(label: string, quantity: number, ttlMs?: number): Promise<HoldResult | null> {
    return this.handle.replaceTableQuantity(label, quantity, ttlMs);
  }

  /** Everything your own controls round the map show, read at once. `null` before the chart is built. */
  getPickerState(): SeatingChartPickerState | null {
    return this.handle.getPickerState();
  }

  /** Show only these price categories; `null` shows all again. `focus` also moves the camera to them. */
  setCategoryFilter(categoryKeys: string[] | null, focus?: boolean): void {
    this.handle.setCategoryFilter(categoryKeys, focus);
  }

  /** Move the camera to one section, by its id. */
  focusSection(sectionId: string): void {
    this.handle.focusSection(sectionId);
  }

  /** Leave the section and show the whole venue again. */
  overview(): void {
    this.handle.overview();
  }

  /** Mark a selected seat as the one your own card asks about; `null` clears it. */
  setSelectionFocus(seatId: string | null): void {
    this.handle.setSelectionFocus(seatId);
  }

  /** Open the view from one seat. */
  openSeatView(seatId: string): Promise<void> {
    return this.handle.openSeatView(seatId);
  }

  /** Close the view from a seat, or give up one that is still loading. */
  closeSeatView(): void {
    this.handle.closeSeatView();
  }

  /** What the buyer looks at: the map, the venue in 3D, or the list of sections, rows and seats. */
  getBuyerView(): ReturnType<SeatingChartHandle['getBuyerView']> {
    return this.handle.getBuyerView();
  }

  /** Show the map, the venue in 3D, or the list. `flyToSeatId` opens 3D at one seat. */
  setBuyerView(...view: Parameters<SeatingChartHandle['setBuyerView']>): Promise<void> {
    return this.handle.setBuyerView(...view);
  }

  /** Floors of a multi-floor chart. Empty before the first render. */
  getFloors(): { id: string; name: string }[] {
    return this.handle.getFloors();
  }

  /** Switch the shown floor (2D). No-ops on single-floor charts. */
  setFloor(floorId: string): void {
    this.handle.setFloor(floorId);
  }

  /** Toggle colorblind-safe rendering at runtime. */
  setColorblindSafe(on: boolean): void {
    this.handle.setColorblindSafe(on);
  }

  /** Zoom in one step (same increment as the wheel/pinch gesture). */
  zoomIn(): void {
    this.handle.zoomIn();
  }

  /** Zoom out one step. */
  zoomOut(): void {
    this.handle.zoomOut();
  }

  /** Reset the camera so the whole chart fits the container. */
  zoomToFit(): void {
    this.handle.zoomToFit();
  }

  /**
   * Re-acquire the buyer access session after your app re-authorizes the buyer
   * (Sales Channels). Resolves false when the chart is not access-scoped.
   */
  refreshAccess(): Promise<boolean> {
    return this.handle.refreshAccess();
  }

  // ---------- internals ----------

  private build(): void {
    const element = this.container?.nativeElement;
    if (!element) return;

    this.destroy();

    // The chart runs a rAF render loop and pointer handlers. Left inside the
    // Angular zone, every frame would schedule change detection for the whole
    // application — so it is built outside, and each callback re-enters the zone
    // only to emit, which is the only part Angular needs to see.
    this.zone.runOutsideAngular(() => {
      const emit = <T>(emitter: EventEmitter<T>, value: T) =>
        this.zone.run(() => emitter.emit(value));

      const options = buildSeatingChartOptions(
        element,
        {
          event: this.event,
          apiBase: this.apiBase,
          maxSelection: this.maxSelection,
          selectedObjects: this.selectedObjects,
          selectableObjects: this.selectableObjects,
          numberOfPlacesToSelect: this.numberOfPlacesToSelect,
          selectionValidators: this.selectionValidators,
          publicKey: this.publicKey,
          locale: this.locale,
          currency: this.currency,
          colorblindSafe: this.colorblindSafe,
          initialView: this.initialView,
          errorDisplay: this.errorDisplay,
          enable3D: this.enable3D,
          enable3DCrowd: this.enable3DCrowd,
          touchNavigation3D: this.touchNavigation3D,
          messages: this.messages,
          seatTooltip: this.seatTooltip,
          buyerAccessTokenProvider: this.buyerAccessTokenProvider,
          buyerAccessToken: this.buyerAccessToken,
          theme: this.theme,
          pricing: this.pricing,
          telemetry: this.telemetry,
          languages: this.languages,
          mapTheme: this.mapTheme,
          chrome: this.chrome,
          floorLabelStyle: this.floorLabelStyle,
          enableSeatView: this.enableSeatView,
          max3DSeats: this.max3DSeats,
        },
        {
          onSelectionChange: (seats) => emit(this.selectionChange, seats),
          onSelectionValidityChange: (state) => emit(this.selectionValidityChange, state),
          onSelectionValid: (seats) => emit(this.selectionValid, seats),
          onSelectionInvalid: (state) => emit(this.selectionInvalid, state),
          onSelectionLimit: (max) => emit(this.selectionLimit, max),
          onHold: (result) => emit(this.hold, result),
          onHoldRestored: (result) => emit(this.holdRestored, result),
          onHoldExpired: () => this.zone.run(() => this.holdExpired.emit()),
          onGAClick: (area) => emit(this.gaClick, area),
          onGAPrompt: (prompt) => emit(this.gaPrompt, prompt),
          onError: (error) => emit(this.errored, error),
          onDeckTap: (floorId) => emit(this.deckTap, floorId),
          onHint: (message) => emit(this.hint, message),
          onSeatHover: (details) => emit(this.seatHover, details),
          onAccessExpired: (state) => emit(this.accessExpired, state),
          onAccessUnavailable: (state) => emit(this.accessUnavailable, state),
          onSelectedObjectUnavailable: (state) => emit(this.selectedObjectUnavailable, state),
          onConnectionChange: (state) => emit(this.connectionChange, state),
          onStatusChange: () => this.zone.run(() => this.statusChange.emit()),
          onSalesClosed: () => this.zone.run(() => this.salesClosed.emit()),
          onViewChange: () => this.zone.run(() => this.viewChange.emit()),
          onMapStateChange: () => this.zone.run(() => this.mapStateChange.emit()),
          onSectionFocus: (summary) => emit(this.sectionFocus, summary),
          onSeatRetap: (seat) => emit(this.seatRetap, seat),
          onFocusPointChange: (point) => emit(this.focusPointChange, point),
          onSeatViewChange: (info) => emit(this.seatViewChange, info),
          onBuyerViewChange: (state) => emit(this.buyerViewChange, state),
        },
      );
      // Beside the shared list: `buildSeatingChartOptions` does not know them.
      const {
        initialBuyerView, loadingReveal, defaultBuyerView, prepare3D, leaveSlow3D, unselectableAsUnavailable,
      } = this;
      const instance = new CoreSeatingChart({
        ...options, initialBuyerView, loadingReveal, defaultBuyerView, prepare3D, leaveSlow3D, unselectableAsUnavailable,
        onSlow3D: (slow) => emit(this.slow3D, slow),
      });

      this.chart = instance;
      void instance.render();
    });
  }

  private destroy(): void {
    this.chart?.destroy();
    this.chart = null;
  }
}
