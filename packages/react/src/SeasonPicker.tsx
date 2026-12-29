import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from 'react';
import {
  SeasonPicker as CoreSeasonPicker,
  type CheckoutSessionResult,
  type SeasonAvailability,
  type SeasonBestAvailableOptions,
  type SeasonCheckoutHandoff,
  type SeasonDatesCheckoutInput,
  type SeasonDescriptor,
  type SeasonHeldOrder,
  type SeasonPickerOptions,
  type SeasonRenewalIntent,
  type SeasonSeatPriceTypes,
} from '@seatlayer/js';

export type {
  CheckoutSessionResult,
  SeasonAvailability,
  SeasonBestAvailableOptions,
  SeasonCheckoutHandoff,
  SeasonCheckoutArea,
  SeasonCheckoutSeat,
  SeasonDatesCheckoutInput,
  SeasonDatesHandoff,
  SeasonDescriptor,
  SeasonHeldOrder,
  SeasonHeldArea,
  SeasonHeldSeat,
  SeasonOperation,
  SeasonOperationState,
  SeasonPickerOptions,
  SeasonPriceType,
  SeasonRenewalIntent,
  SeasonSeatPriceTypes,
  SeasonStatusEvent,
} from '@seatlayer/js';

/** Imperative controls for the fixed-inclusion Season buyer flow. */
export interface SeasonPickerHandle {
  /**
   * Holds the same labels for every included performance. `priceTypes` names
   * each seat's price type by label (`{ 'A-2': 'child' }`); a label it leaves
   * out is adult. `tableGuests` says how many guests come to a table sold as
   * one, by the table's label (`{ '13': 4 }`); a table of a fixed size needs
   * none. Same contract as `@seatlayer/js` `holdSameSeat`.
   */
  holdSameSeat(
    labels: readonly string[], operationId: string, priceTypes?: SeasonSeatPriceTypes,
    tableGuests?: Readonly<Record<string, number>>,
  ): Promise<SeasonCheckoutHandoff>;
  /**
   * Holds the best `qty` seats free on every included performance, as a map
   * selection would. Same contract as `@seatlayer/js` `holdBestAvailable`: a
   * caller-stable `sop_` id, 1 to `maxSelection` seats, one call at a time.
   */
  holdBestAvailable(
    qty: number, operationId: string, options?: SeasonBestAvailableOptions,
  ): Promise<SeasonCheckoutHandoff>;
  restoreOperation(operationId: string): Promise<SeasonCheckoutHandoff | null>;
  /** Your server booked the held seats: show booked and stop the hold clock. */
  markBooked(): Promise<boolean>;
  release(releaseActionId: string): Promise<void>;
  /**
   * As release(), resolving `true` when the seats were let go and `false` when
   * nothing was held or the server kept the hold (booked, or being booked).
   * Always present on the handle this package gives you; optional in the type
   * only so an object you typed as this handle before it existed still compiles.
   */
  tryRelease?(releaseActionId: string): Promise<boolean>;
  createRenewalIntent(offerId: string): Promise<SeasonRenewalIntent>;
  getDescriptor(): SeasonDescriptor | null;
  getAvailability(): SeasonAvailability | null;
  getHandoff(): SeasonCheckoutHandoff | null;
  /**
   * The held Season order for your own order summary: each held seat with its
   * price type and package price, and the total. Null with no live hold.
   * Display only: checkout prices the order on the server.
   */
  getHeldOrder(): SeasonHeldOrder | null;
  /**
   * Pay a single-dates hold (`singleDates`) on your own checkout page: the
   * handoff `onContinue` gave you carries `dates`. Same contract as
   * `@seatlayer/js` `startDatesCheckout`. Always present on the handle this
   * package gives you; optional in the type only so an object you typed as
   * this handle before it existed still compiles.
   */
  startDatesCheckout?(input: SeasonDatesCheckoutInput): Promise<CheckoutSessionResult>;
}

/** Props accepted by the React Season wrapper. */
export interface SeasonPickerProps extends Omit<SeasonPickerOptions, 'container'> {
  /**
   * Release, on unmount, a hold the buyer left unfinished (`@seatlayer/js`
   * `releaseHoldOnDestroy`). Default false: unmounting releases nothing.
   * Changing it does not rebuild the picker; the picker reads the current value
   * when it is destroyed.
   *
   * Do not turn this on if you rebuild the picker (changing props the wrapper
   * rebuilds on: season, apiBase, publicKey, checkout, returnUrl,
   * buyerAccessToken, initialOperationId, recoveryTimeoutMs, fetch,
   * maxSelection, numberOfPlacesToSelect, locale, initialView, the 3D props, enableList,
   * theme, priceTypes, package, openOn, date, ticketsByEmail, singleDates) or hand the hold
   * to your own checkout without onContinue.
   */
  releaseHoldOnDestroy?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * React lifecycle adapter for the distinct fixed-inclusion `SeasonPicker`.
 * It never receives a secret key and never turns a browser handoff into proof
 * of price, payment, booking, or renewal.
 */
export const SeasonPicker = forwardRef<SeasonPickerHandle, SeasonPickerProps>(
  function SeasonPicker(props, ref) {
    const {
      season,
      apiBase,
      publicKey,
      checkout,
      returnUrl,
      buyerAccessToken,
      initialOperationId,
      recoveryTimeoutMs,
      fetch,
      maxSelection,
      numberOfPlacesToSelect,
      locale,
      initialView,
      enable3D,
      enable3DCrowd,
      touchNavigation3D,
      enableList,
      theme,
      priceTypes,
      // `package` is a reserved word as a variable name, not as a property.
      package: packageKey,
      openOn,
      date,
      ticketsByEmail,
      singleDates,
      className,
      style,
    } = props;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const pickerRef = useRef<CoreSeasonPicker | null>(null);
    const latest = useRef(props);
    latest.current = props;
    const themeKey = JSON.stringify(theme ?? null);
    // By content, so `priceTypes={['adult', 'child']}` written inline does not
    // rebuild the picker on every render.
    const priceTypesKey = (priceTypes ?? []).join(',');

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const { className: _className, style: _style, ...options } = latest.current;
      const picker = new CoreSeasonPicker({
        ...options,
        container,
        buyerAccessTokenProvider: options.buyerAccessTokenProvider
          ? (context) => latest.current.buyerAccessTokenProvider!(context)
          : undefined,
        // Asked at the payment, long after construction: whoever is signed in by then.
        ...(options.customerPass ? { customerPass: async () => latest.current.customerPass?.() } : {}),
        ...(options.adSignals ? { adSignals: () => latest.current.adSignals?.() } : {}),
        onHold: (handoff) => latest.current.onHold?.(handoff),
        onHoldChange: (handoff) => latest.current.onHoldChange?.(handoff),
        onContinue: (handoff) => latest.current.onContinue?.(handoff),
        onRenewalIntent: (intent) => latest.current.onRenewalIntent?.(intent),
        onAccessExpired: (event) => latest.current.onAccessExpired?.(event),
        onAccessUnavailable: (event) => latest.current.onAccessUnavailable?.(event),
        onStatusChange: (event) => latest.current.onStatusChange?.(event),
        onError: (error) => latest.current.onError?.(error),
        // Not a rebuild trigger: read from the latest props when the picker is destroyed.
        get releaseHoldOnDestroy() { return latest.current.releaseHoldOnDestroy; },
      });
      pickerRef.current = picker;
      void picker.render().catch(() => undefined);

      return () => {
        picker.destroy();
        if (pickerRef.current === picker) pickerRef.current = null;
      };
    }, [
      season, apiBase, publicKey, checkout, returnUrl,
      buyerAccessToken, initialOperationId, recoveryTimeoutMs, fetch,
      maxSelection, numberOfPlacesToSelect, locale, initialView, enable3D, enable3DCrowd, touchNavigation3D, enableList, themeKey,
      priceTypesKey, packageKey, openOn, date, ticketsByEmail, singleDates,
    ]);

    useImperativeHandle(ref, (): SeasonPickerHandle => ({
      holdSameSeat: (...args) => required(pickerRef).holdSameSeat(...args),
      holdBestAvailable: (qty, operationId, options) =>
        required(pickerRef).holdBestAvailable(qty, operationId, options),
      restoreOperation: (operationId) => required(pickerRef).restoreOperation(operationId),
      markBooked: () => required(pickerRef).markBooked(),
      release: (releaseActionId) => required(pickerRef).release(releaseActionId),
      tryRelease: (releaseActionId) => required(pickerRef).tryRelease(releaseActionId),
      createRenewalIntent: (offerId) => required(pickerRef).createRenewalIntent(offerId),
      getDescriptor: () => pickerRef.current?.getDescriptor() ?? null,
      getAvailability: () => pickerRef.current?.getAvailability() ?? null,
      getHandoff: () => pickerRef.current?.getHandoff() ?? null,
      getHeldOrder: () => pickerRef.current?.getHeldOrder() ?? null,
      startDatesCheckout: (input) => required(pickerRef).startDatesCheckout(input),
    }), []);

    return <div ref={containerRef} className={className} style={style} />;
  },
);

function required(ref: { current: CoreSeasonPicker | null }): CoreSeasonPicker {
  if (!ref.current) throw new Error('seatlayer: React SeasonPicker is not mounted');
  return ref.current;
}
