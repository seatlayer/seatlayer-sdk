import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from 'react';
import {
  SeatPicker as CoreSeatPicker,
  type SeatPickerOptions,
  type SeatPickerHostOptions,
  type SeatPickerTheme,
  type SeatPickerPricing,
  type SeatPickerBestAvailableOptions,
  type SeatPickerBuyerView,
  type SeatPickerBuyerViewOptions,
  type PickerMapTheme,
  type PickerSelectionValidity,
  type RendererViewMode,
  type SelectedSeat,
  type HoldResult,
  type HoldSelectionResult,
} from '@seatlayer/js';

export type {
  SeatPickerOptions,
  SeatPickerHostOptions,
  SeatPickerTheme,
  SeatPickerPricing,
  SeatPickerBestAvailableOptions,
  SeatPickerBuyerView,
  SeatPickerBuyerViewChange,
  SeatPickerBuyerViewOptions,
  SeatPickerBuyerViewReason,
  PickerMapTheme,
  PickerSelectionValidity,
  RendererViewMode,
  CheckoutHandoff,
  CheckoutLineItem,
} from '@seatlayer/js';

/** Imperative handle for the full-experience picker widget. */
export interface SeatPickerHandle {
  /** Logically close the picker. React still owns component unmount/teardown. */
  close(): void;
  /** Current selection with resolved prices. */
  getSelection(): SelectedSeat[];
  /** Select free objects by engine id or public label. */
  selectObjects(objects: string[]): SelectedSeat[];
  /** Deselect objects by engine id or public label. */
  deselectObjects(objects: string[]): void;
  /** Clear every unheld selection. */
  clearSelection(): void;
  /** Select every selectable object in the named categories. */
  selectCategories(categoryKeys: string[]): SelectedSeat[];
  /** Deselect every selected object in the named categories. */
  deselectCategories(categoryKeys: string[]): void;
  /** Replace the buyer-selectable object allow-list without remounting. */
  setSelectableObjects(objects: string[] | null): void;
  /** Change the active selection cap without remounting. */
  setMaxSelection(maxSelection: number): void;
  /** Current exact-count validity, or null when exact selection is disabled. */
  getSelectionValidity(): PickerSelectionValidity | null;
  /** Server-side best seats + hold, reflected in the widget tray. */
  bestAvailable(
    qty: number,
    categoryKey?: string,
    options?: SeatPickerBestAvailableOptions,
  ): Promise<HoldResult | null>;
  /** Current active/restored hold reflected in the tray. */
  getCurrentHold(): HoldResult | null;
  /** Restore an active hold by its opaque id. */
  resumeHold(holdId: string): Promise<HoldResult | null>;
  /** Remove one held ticket while preserving the remainder. */
  removeHeldTicket(label: string): Promise<boolean>;
  /**
   * Your page booked the held seats itself: the picker shows its booked state
   * and stops offering checkout. Resolves false when nothing (or another hold)
   * is held. Same contract as `@seatlayer/js` `markBooked`.
   */
  markBooked(holdId?: string): Promise<boolean>;
  /** Release the current hold (if any) and reset the tray. */
  release(): Promise<void>;
  /** Hold the picked seats as the checkout button does, without its handoff (for `checkoutBar: false`). */
  holdSelection(): Promise<HoldSelectionResult>;
  /**
   * Re-acquire the buyer access session after your app re-authorizes the buyer
   * (Sales Channels). Resolves false when the picker is not access-scoped.
   */
  refreshAccess(): Promise<boolean>;
  /** Re-ink the drawn map without rebuilding the picker or disturbing a hold. */
  setMapTheme(map: PickerMapTheme | null): void;
  /** Hide or restore duplicate event identity after mount. */
  setEventDetailsHidden(hidden: boolean): void;
  /** Replace host display-pricing overrides without remounting. */
  setPricing(pricing: SeatPickerPricing | undefined): void;
  /** Current colorblind-safe buyer preference. */
  isColorblindSafe(): boolean;
  /** Update the colorblind-safe buyer preference and renderer. */
  setColorblindSafe(on: boolean): void;
  /** Switch the underlying 2D map projection. */
  setViewMode(mode: RendererViewMode): void;
  /** Current 2D map projection. */
  getViewMode(): RendererViewMode;
  /** Current buyer surface: map or interactive 3D venue. */
  getBuyerView(): SeatPickerBuyerView;
  /** Switch the buyer surface, optionally carrying a 3D camera intent. */
  setBuyerView(view: SeatPickerBuyerView, options?: SeatPickerBuyerViewOptions): void;
  /**
   * The empty element the `host={{ head: true }}` prop asked for, at the head
   * of the ticket panel and the top of the opened phone sheet; null without it
   * or while the picker is not mounted. Fill it with a portal. A rebuild makes
   * a new element, so read it again after one. Always present on the handle
   * this package gives you; optional in the type only so an object you typed
   * as this handle before it existed still compiles.
   */
  hostHead?(): HTMLElement | null;
  /**
   * Change `host` fields on the live picker (a shallow merge): the button's
   * words, the folded line, the given seats, the categories. A changed `host`
   * prop does not reach a live picker, so call this instead. Does nothing
   * while the picker is not mounted. Always present on the handle this package
   * gives you; optional in the type only, as `hostHead`.
   */
  setHost?(patch: Partial<SeatPickerHostOptions>): void;
}

export interface SeatPickerProps extends Omit<SeatPickerOptions, 'container'> {
  className?: string;
  style?: CSSProperties;
}

/**
 * React wrapper around the full SeatPicker widget (header · live price panel ·
 * tray · GA · hold countdown · toasts). The widget is container-adaptive: give
 * the wrapping div a size and it lays itself out for that box (side panel wide,
 * bottom sheet narrow). For the one-call modal, use `SeatPicker.open()` from
 * `@seatlayer/js` directly.
 */
export const SeatPicker = forwardRef<SeatPickerHandle, SeatPickerProps>(
  function SeatPicker(props, ref) {
    const { className, style, event, apiBase, maxSelection, selectedObjects, selectableObjects, numberOfPlacesToSelect, selectionValidators, publicKey, locale, currency, colorblindSafe, hideBadge, holdTtlMs, initialHoldId, restoreHold, holdOnClose, confirmSelection, seatView, checkout } = props;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const pickerRef = useRef<CoreSeatPicker | null>(null);
    const closeRef = useRef<(() => void) | null>(null);

    // Always call the latest callbacks without rebuilding the widget.
    const callbacks = useRef(props);
    callbacks.current = props;

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      // Forward every option the host passed. Spreading rather than naming each
      // field keeps new core options (pricing, hideBadge, transport, …) working
      // here the day they ship: a hand-maintained list silently drops anything
      // it forgets, and `SeatPickerProps extends SeatPickerOptions` means such a
      // drop still type-checks clean for the host.
      const { className: _className, style: _style, ...options } = callbacks.current;

      const picker = new CoreSeatPicker({
        ...options,
        container: el,
        host: liveHost(options.host, () => callbacks.current.host),
        onCheckout: (hold, seats, handoff) => callbacks.current.onCheckout?.(hold, seats, handoff),
        onBooked: (handoff) => callbacks.current.onBooked?.(handoff),
        onSelectionChange: (seats) => callbacks.current.onSelectionChange?.(seats),
        onSelectionValidityChange: (state) => callbacks.current.onSelectionValidityChange?.(state),
        onSelectionValid: (seats) => callbacks.current.onSelectionValid?.(seats),
        onSelectionInvalid: (state) => callbacks.current.onSelectionInvalid?.(state),
        onSelectionLimit: (max) => callbacks.current.onSelectionLimit?.(max),
        onHoldChange: (hold, seats, handoff) => callbacks.current.onHoldChange?.(hold, seats, handoff),
        onHoldExpired: () => callbacks.current.onHoldExpired?.(),
        onHoldRestored: (hold, seats, handoff) => callbacks.current.onHoldRestored?.(hold, seats, handoff),
        onError: (err) => callbacks.current.onError?.(err),
        // Sales Channels. The provider is read through the ref for the same
        // reason as every other callback: a host may pass an inline arrow.
        buyerAccessTokenProvider: options.buyerAccessTokenProvider
          ? (context) => callbacks.current.buyerAccessTokenProvider!(context)
          : undefined,
        // Asked at the payment, long after construction: whoever is signed in by then.
        ...(options.customerPass ? { customerPass: async () => callbacks.current.customerPass?.() } : {}),
        ...(options.onMemberLogin ? { onMemberLogin: () => callbacks.current.onMemberLogin?.() } : {}),
        ...(options.adSignals ? { adSignals: () => callbacks.current.adSignals?.() } : {}),
        onAccessExpired: (state) => callbacks.current.onAccessExpired?.(state),
        onAccessUnavailable: (state) => callbacks.current.onAccessUnavailable?.(state),
        onSelectedObjectUnavailable: (state) =>
          callbacks.current.onSelectedObjectUnavailable?.(state),
        // Hosted checkout. Read through the ref like every other callback — the
        // spread above would freeze an inline arrow at construction, and these
        // two fire long after it (a payment webhook can land minutes later).
        onCheckoutUnavailable: (state) => callbacks.current.onCheckoutUnavailable?.(state),
        onOrderConfirmed: (order) => callbacks.current.onOrderConfirmed?.(order),
        // Asked on a press on a seat, long after construction too.
        ...(options.onTicketTypePrompt ? { onTicketTypePrompt: (prompt) => callbacks.current.onTicketTypePrompt?.(prompt) } : {}),
        ...(options.seatCard?.text
          ? { seatCard: { ...options.seatCard, text: (seat, context) => callbacks.current.seatCard?.text?.(seat, context) } } : {}),
      });
      pickerRef.current = picker;
      let closed = false;
      const close = (): void => {
        if (closed) return;
        closed = true;
        if (pickerRef.current === picker) pickerRef.current = null;
        picker.close();
      };
      closeRef.current = close;
      void picker.render();

      return () => {
        if (!closed) picker.destroy();
        if (pickerRef.current === picker) pickerRef.current = null;
        if (closeRef.current === close) closeRef.current = null;
      };
      // Rebuild only when the identity of the event/config changes. Object-valued
      // options (theme, messages, pricing, transport) stay out: hosts routinely
      // pass them as inline literals, so a new identity every render would tear
      // the widget down mid-selection. They are read fresh at construction.
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [event, apiBase, maxSelection, numberOfPlacesToSelect, selectionValidators, publicKey, locale, currency, colorblindSafe, hideBadge, holdTtlMs, initialHoldId, restoreHold, holdOnClose, confirmSelection, seatView, checkout]);

    useImperativeHandle(
      ref,
      (): SeatPickerHandle => ({
        close: () => closeRef.current?.(),
        getSelection: () => pickerRef.current?.getSelection() ?? [],
        selectObjects: (objects) => pickerRef.current?.selectObjects(objects) ?? [],
        deselectObjects: (objects) => pickerRef.current?.deselectObjects(objects),
        clearSelection: () => pickerRef.current?.clearSelection(),
        selectCategories: (categoryKeys) => pickerRef.current?.selectCategories(categoryKeys) ?? [],
        deselectCategories: (categoryKeys) => pickerRef.current?.deselectCategories(categoryKeys),
        setSelectableObjects: (objects) => pickerRef.current?.setSelectableObjects(objects),
        setMaxSelection: (max) => pickerRef.current?.setMaxSelection(max),
        getSelectionValidity: () => pickerRef.current?.getSelectionValidity() ?? null,
        bestAvailable: (qty, categoryKey, options) =>
          pickerRef.current?.bestAvailable(qty, categoryKey, options) ?? Promise.resolve(null),
        getCurrentHold: () => pickerRef.current?.getCurrentHold() ?? null,
        resumeHold: (holdId) => pickerRef.current?.resumeHold(holdId) ?? Promise.resolve(null),
        removeHeldTicket: (label) => pickerRef.current?.removeHeldTicket(label) ?? Promise.resolve(false),
        markBooked: (holdId) => pickerRef.current?.markBooked(holdId) ?? Promise.resolve(false),
        release: () => pickerRef.current?.release() ?? Promise.resolve(),
        holdSelection: () => pickerRef.current?.holdSelection()
          ?? Promise.resolve({ ok: false, reason: 'nothing_selected', message: '' }),
        refreshAccess: () => pickerRef.current?.refreshAccess() ?? Promise.resolve(false),
        setMapTheme: (map) => pickerRef.current?.setMapTheme(map),
        setEventDetailsHidden: (hidden) => pickerRef.current?.setEventDetailsHidden(hidden),
        setPricing: (pricing) => pickerRef.current?.setPricing(pricing),
        isColorblindSafe: () => pickerRef.current?.isColorblindSafe() ?? false,
        setColorblindSafe: (on) => pickerRef.current?.setColorblindSafe(on),
        setViewMode: (mode) => pickerRef.current?.setViewMode(mode),
        getViewMode: () => pickerRef.current?.getViewMode() ?? 'flat',
        getBuyerView: () => pickerRef.current?.getBuyerView() ?? 'map',
        setBuyerView: (view, options) => pickerRef.current?.setBuyerView(view, options),
        hostHead: () => pickerRef.current?.hostHead() ?? null,
        setHost: (patch) => pickerRef.current?.setHost(patch),
      }),
      [],
    );

    return <div ref={containerRef} className={className} style={style} />;
  },
);

/**
 * The `host` prop as the picker receives it: the same fields, with its two
 * functions read from the latest props when the picker calls them, like every
 * other callback here. A host may pass `host={{ onPress: () => ... }}` inline;
 * the spread alone would freeze that first arrow and its stale closure. Which
 * functions exist is fixed at construction (the picker reads their presence),
 * and a function the latest props no longer carry falls back to the first one.
 * Other `host` fields change only through `setHost()`.
 */
function liveHost(
  initial: SeatPickerHostOptions | undefined,
  latest: () => SeatPickerHostOptions | undefined,
): SeatPickerHostOptions | undefined {
  if (!initial) return initial;
  const { onPress, buttonWords } = initial;
  const host: SeatPickerHostOptions = { ...initial };
  if (onPress) host.onPress = (seats) => (latest()?.onPress ?? onPress)(seats);
  if (buttonWords) host.buttonWords = (count) => (latest()?.buttonWords ?? buttonWords)(count);
  return host;
}
