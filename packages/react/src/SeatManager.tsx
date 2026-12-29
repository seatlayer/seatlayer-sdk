import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type CSSProperties,
} from 'react';
import {
  SeatManager as CoreSeatManager,
  type SeatManagerOptions,
  type SeatManagerMode,
  type EventScopedManageToken,
  type SeatManagerTallies,
  type SeatManagerSale,
  type SeatManagerActivity,
  type SeatManagerActionResult,
  type SeatManagerConnection,
  type SeatManagerRoomState,
  type SeatManagerFilteredSection,
  type SeatManagerSelectionValidity,
  type SeatManagerCategoryPrice,
  type EventTableBookingMode,
  type ReportResult,
  type ControlRoomSnapshot,
  type LogEntry,
  type ExpandedSeat,
// `@seatlayer/js/manager`, NOT the bare `@seatlayer/js` barrel. The barrel is a
// buyer SDK that also exports the cockpit, so importing the cockpit through it
// drags SeatPicker, SeatingChart, EmbeddedDesigner and the engine code only
// those reach into every bundle that renders a control room. See the header of
// `@seatlayer/js`'s `src/manager.ts` for the measurement.
} from '@seatlayer/js/manager';

export type {
  SeatManagerOptions,
  SeatManagerMode,
  EventScopedManageToken,
  SeatManagerTallies,
  SeatManagerSale,
  SeatManagerActivity,
  SeatManagerActionResult,
  SeatManagerConnection,
  SeatManagerRoomState,
  SeatManagerFilteredSection,
  SeatManagerSelectionValidity,
  SeatManagerCategoryPrice,
  EventTableBookingMode,
} from '@seatlayer/js/manager';

/** Imperative handle for the organizer manage board. */
export interface SeatManagerHandle {
  setMode(mode: SeatManagerMode): void;
  setToken(token: EventScopedManageToken, expiresAt?: number): void;
  setHeatOverlay(enabled: boolean): void;
  setFollowLive(enabled: boolean): void;
  setTrendWindow(windowMinutes: number): Promise<ControlRoomSnapshot>;
  enterFullscreen(): Promise<void>;
  exitFullscreen(): Promise<void>;
  isFullscreen(): boolean;
  block(labels?: string[], opts?: { releaseAt?: number; reason?: string }): Promise<void>;
  unblock(labels?: string[]): Promise<void>;
  unblockAll(): Promise<void>;
  cancelBooking(labels: string[], bookingRef: string): Promise<void>;
  setCategory(categoryKey: string, labels?: string[]): Promise<void>;
  setTableBooking(
    tableIds: string[],
    mode: EventTableBookingMode,
    bounds?: { minOccupancy?: number; maxOccupancy?: number },
  ): Promise<void>;
  selectAll(): ExpandedSeat[];
  selectSection(sectionId: string): ExpandedSeat[];
  selectByLabels(labels: string[]): ExpandedSeat[];
  selectObjects(labels: string[]): ExpandedSeat[];
  deselectObjects(labels: string[]): ExpandedSeat[];
  selectCategories(keys: string[]): ExpandedSeat[];
  deselectCategories(keys: string[]): ExpandedSeat[];
  setSelectableObjects(labels: string[]): void;
  setUnavailableObjectsSelectable(enabled: boolean): void;
  /** Replace the labels shown as unavailable (and their hover word) without remounting. */
  setUnavailableObjects(labels: readonly string[], reason?: string): void;
  /** Replace the labels ringed in ink (paint only) without remounting. */
  setMarkedObjects(labels: readonly string[]): void;
  /** Replace the prices the map's hover shows: a map overrides, null hides, undefined uses the chart's. */
  setCategoryPrices(prices: Record<string, SeatManagerCategoryPrice> | null | undefined): void;
  setObjectSelectable(predicate: SeatManagerOptions['isObjectSelectable']): void;
  setMaxSelectedObjects(max: number | undefined): void;
  setNumberOfPlacesToSelect(required: number | undefined): void;
  getSelectionValidity(): SeatManagerSelectionValidity | null;
  setFilteredSection(label: string): SeatManagerFilteredSection[];
  clearFilteredSection(): void;
  /** Frame matching sections in any mode, without filtering or touching the selection. */
  focusSection(label: string): SeatManagerFilteredSection[];
  getFilteredSections(): SeatManagerFilteredSection[];
  clearSelection(): void;
  getSelection(): ExpandedSeat[];
  getReport(): Promise<ReportResult>;
  getControlRoomSnapshot(windowMinutes?: number): Promise<ControlRoomSnapshot>;
  getLog(opts?: { limit?: number; before?: number }): Promise<{ entries: LogEntry[]; nextBefore: number | null }>;
  setHoldTtl(ms: number | null): Promise<void>;
  /**
   * Realtime link state plus the "as of" behind the numbers on screen.
   *
   * Null only before the manager has mounted. Pair with the `onConnectionChange`
   * prop: the callback gives the edges, this gives the answer on demand — which
   * is what a host needs on tab focus, when no transition is coming.
   */
  getConnection(): SeatManagerConnection | null;
  zoomToFit(): void;
  /** Light these seats and frame them, named in the legend; null clears. */
  showObjects(labels: readonly string[] | null, name?: string): void;
  /** The Closed seats, drawn hollow with "Not for sale" on their card; [] clears. */
  setClosedObjects(labels: readonly string[]): void;
  /** The legend's channel line and each seat's channel name, from the event's own channels. */
  setChannelSeats(seats: SeatManagerOptions['channelSeats']): void;
}

export interface SeatManagerProps extends Omit<SeatManagerOptions, 'container'> {
  className?: string;
  style?: CSSProperties;
}

/**
 * React wrapper around the framework-agnostic {@link CoreSeatManager}. Give the
 * wrapping div a size (it fills its box — a war-room board wants a big one) and
 * the manager lays out the live map + KPI bar + rails inside it. Rebuilt only
 * when the event identity / apiBase or the language (`locale`) changes. Tokens, declared capabilities,
 * theme, fallback currency, background liveness, and callbacks are updated in
 * place without tearing the board down.
 */
export const SeatManager = forwardRef<SeatManagerHandle, SeatManagerProps>(
  function SeatManager(props, ref) {
    const {
      className, style, apiBase, eventKey, token, tokenExpiresAt,
      mode, currency, keepLiveWhileHidden, followLive, capabilities,
      selectedObjects, selectableObjects, unavailableObjectsSelectable,
      unavailableObjects, unavailableObjectsReason, unavailableObjectsPaint, markedObjects, categoryPrices,
      maxSelectedObjects, numberOfPlacesToSelect, isObjectSelectable, tools, chrome, kpis, timeZone, locale,
    } = props;

    const containerRef = useRef<HTMLDivElement | null>(null);
    const managerRef = useRef<CoreSeatManager | null>(null);

    const callbacks = useRef(props);
    callbacks.current = props;

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const manager = new CoreSeatManager({
        container: el,
        apiBase,
        eventKey,
        token,
        tokenExpiresAt,
        mode,
        currency,
        keepLiveWhileHidden,
        followLive,
        capabilities,
        selectedObjects,
        selectableObjects,
        unavailableObjectsSelectable,
        unavailableObjects,
        unavailableObjectsReason,
        unavailableObjectsPaint,
        markedObjects,
        categoryPrices,
        maxSelectedObjects,
        numberOfPlacesToSelect,
        isObjectSelectable,
        // Which tools the cockpit offers (Watch / Manage / Host tools). Read
        // once at mount like `capabilities`: hosts decide this per surface,
        // not per render.
        tools,
        // `minimal` = just the map (a host with its own search, totals and
        // actions). Read once at mount, like `tools`.
        chrome,
        // false when the host shows the numbers in its own header. Read once at mount.
        kpis,
        // false for the map only, without the hall in 3D. Read once at mount.
        enable3D: callbacks.current.enable3D,
        // The event's clock for every time the room shows. Read once at mount.
        timeZone,
        locale,
        // "Ask an admin of <organisation>". Read once at mount.
        organizationName: callbacks.current.organizationName,
        // The host's sale facts; updated in place below.
        sale: callbacks.current.sale,
        // The host's overlays over the map; updated in place below.
        mapInsets: callbacks.current.mapInsets,
        theme: callbacks.current.theme,
        // Light / dark / follow the operator's own preference. Applied before
        // first paint so a cockpit asked for light never flashes the war-room
        // dark on the way in.
        themeMode: callbacks.current.themeMode,
        // Where a link opens the room: read once at mount, like `mode`.
        colourBy: callbacks.current.colourBy,
        focusSection: callbacks.current.focusSection,
        focusSeat: callbacks.current.focusSeat,
        focusSeats: callbacks.current.focusSeats,
        focusCategory: callbacks.current.focusCategory,
        arrivedFrom: callbacks.current.arrivedFrom,
        onOpenTrend: callbacks.current.onOpenTrend ? (focus) => callbacks.current.onOpenTrend?.(focus) : undefined,
        onOpenDesigner: callbacks.current.onOpenDesigner ? () => callbacks.current.onOpenDesigner?.() : undefined,
        onOpenPrices: callbacks.current.onOpenPrices ? () => callbacks.current.onOpenPrices?.() : undefined,
        onReady: () => callbacks.current.onReady?.(),
        onTallies: (t: SeatManagerTallies) => callbacks.current.onTallies?.(t),
        onActivity: (activity: SeatManagerActivity) => callbacks.current.onActivity?.(activity),
        onControlRoom: (snapshot: ControlRoomSnapshot) => callbacks.current.onControlRoom?.(snapshot),
        onTokenRefresh: callbacks.current.onTokenRefresh ? async () => callbacks.current.onTokenRefresh!() : undefined,
        onModeChange: (nextMode) => callbacks.current.onModeChange?.(nextMode),
        onFollowLiveChange: (enabled) => callbacks.current.onFollowLiveChange?.(enabled),
        onSelectionChange: (s: ExpandedSeat[]) => callbacks.current.onSelectionChange?.(s),
        onObjectSelected: (object) => callbacks.current.onObjectSelected?.(object),
        onObjectDeselected: (object) => callbacks.current.onObjectDeselected?.(object),
        onSelectionValidityChange: (state) => callbacks.current.onSelectionValidityChange?.(state),
        onSelectionValid: (state) => callbacks.current.onSelectionValid?.(state),
        onSelectionInvalid: (state) => callbacks.current.onSelectionInvalid?.(state),
        onSelectionLimit: (max) => callbacks.current.onSelectionLimit?.(max),
        onFilteredSectionChange: (sections) => callbacks.current.onFilteredSectionChange?.(sections),
        onAreaClick: (area) => callbacks.current.onAreaClick?.(area),
        // Only a host that can show an order gets the search's "Open order".
        onOpenOrder: callbacks.current.onOpenOrder ? (order: { id: string; displayRef: string }) => callbacks.current.onOpenOrder?.(order) : undefined,
        onActionComplete: (r: SeatManagerActionResult) => callbacks.current.onActionComplete?.(r),
        onConnectionChange: (s: SeatManagerConnection) => callbacks.current.onConnectionChange?.(s),
        // Read once at mount: whether the panel offers Open seats at all.
        ...(props.onOpenSeats ? { onOpenSeats: () => callbacks.current.onOpenSeats?.() } : {}),
        onRoomStateChange: (s) => callbacks.current.onRoomStateChange?.(s),
        onError: (e: unknown) => callbacks.current.onError?.(e),
      });
      managerRef.current = manager;
      void manager.render();

      return () => {
        manager.destroy();
        managerRef.current = null;
      };
      // Rebuild only on identity change (not on every callback change).
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [apiBase, eventKey, locale]);

    // Rotate credentials without losing camera, selection, realtime state or DOM.
    useEffect(() => {
      managerRef.current?.setToken(token, tokenExpiresAt);
    }, [token, tokenExpiresAt]);

    useEffect(() => {
      managerRef.current?.setCapabilities(capabilities);
    }, [capabilities]);

    useEffect(() => {
      managerRef.current?.setCurrency(currency);
    }, [currency]);

    useEffect(() => {
      managerRef.current?.setTheme(props.theme);
    }, [props.theme]);

    // By value: a host that rebuilds the object each render costs no repaint.
    const sale = props.sale;
    useEffect(() => {
      managerRef.current?.setSale(sale);
    }, [sale?.status, sale?.tone, sale?.openedAt, sale?.pageUrl]); // eslint-disable-line react-hooks/exhaustive-deps

    // By value: a host that rebuilds the object each render costs no refit.
    const insets = props.mapInsets;
    useEffect(() => {
      managerRef.current?.setMapInsets(insets ?? null);
    }, [insets?.top, insets?.right, insets?.bottom, insets?.left]); // eslint-disable-line react-hooks/exhaustive-deps

    // Reflected in place: the cockpit keeps the operator's selection, the
    // camera and the realtime socket across a mode change.
    useEffect(() => {
      managerRef.current?.setThemeMode(props.themeMode);
    }, [props.themeMode]);

    useEffect(() => {
      managerRef.current?.setKeepLiveWhileHidden(keepLiveWhileHidden);
    }, [keepLiveWhileHidden]);

    useEffect(() => {
      managerRef.current?.setTokenRefresh(
        props.onTokenRefresh ? async () => callbacks.current.onTokenRefresh!() : undefined,
      );
    }, [!!props.onTokenRefresh]);

    // Reflect a controlled `mode` prop onto the live instance without rebuilding.
    useEffect(() => {
      if (mode) managerRef.current?.setMode(mode);
    }, [mode]);

    useEffect(() => {
      if (followLive != null) managerRef.current?.setFollowLive(followLive);
    }, [followLive]);

    useEffect(() => {
      managerRef.current?.setSelectableObjects(selectableObjects ?? []);
    }, [selectableObjects]);

    useEffect(() => {
      managerRef.current?.setUnavailableObjectsSelectable(unavailableObjectsSelectable ?? true);
    }, [unavailableObjectsSelectable]);

    // Repainted in place: the listed seats change colour, nothing remounts.
    // The manager ignores a list with the same labels, so a host that rebuilds
    // the array each render costs no repaint.
    useEffect(() => {
      managerRef.current?.setUnavailableObjects(unavailableObjects ?? [], unavailableObjectsReason);
    }, [unavailableObjects, unavailableObjectsReason]);

    // Rings move in place. With nothing marked the map is never touched.
    useEffect(() => {
      managerRef.current?.setMarkedObjects(markedObjects ?? []);
    }, [markedObjects]);

    // Hover prices change in place. The renderer ignores an equal price map,
    // so a host that rebuilds the object each render costs no repaint.
    useEffect(() => {
      managerRef.current?.setCategoryPrices(categoryPrices);
    }, [categoryPrices]);

    useEffect(() => {
      managerRef.current?.setMaxSelectedObjects(maxSelectedObjects);
    }, [maxSelectedObjects]);

    useEffect(() => {
      managerRef.current?.setNumberOfPlacesToSelect(numberOfPlacesToSelect);
    }, [numberOfPlacesToSelect]);

    useEffect(() => {
      managerRef.current?.setObjectSelectable(isObjectSelectable);
    }, [isObjectSelectable]);

    useImperativeHandle(
      ref,
      (): SeatManagerHandle => ({
        setMode: (m) => managerRef.current?.setMode(m),
        setToken: (nextToken, expiresAt) => managerRef.current?.setToken(nextToken, expiresAt),
        setHeatOverlay: (enabled) => managerRef.current?.setHeatOverlay(enabled),
        setFollowLive: (enabled) => managerRef.current?.setFollowLive(enabled),
        setTrendWindow: (windowMinutes) => managerRef.current?.setTrendWindow(windowMinutes)
          ?? Promise.reject(new Error('not ready')),
        enterFullscreen: () => managerRef.current?.enterFullscreen() ?? Promise.resolve(),
        exitFullscreen: () => managerRef.current?.exitFullscreen() ?? Promise.resolve(),
        isFullscreen: () => managerRef.current?.isFullscreen() ?? false,
        block: (labels, opts) => managerRef.current?.block(labels, opts) ?? Promise.resolve(),
        unblock: (labels) => managerRef.current?.unblock(labels) ?? Promise.resolve(),
        unblockAll: () => managerRef.current?.unblockAll() ?? Promise.resolve(),
        cancelBooking: (labels, bookingRef) => managerRef.current?.cancelBooking(labels, bookingRef) ?? Promise.resolve(),
        setCategory: (categoryKey, labels) => managerRef.current?.setCategory(categoryKey, labels) ?? Promise.resolve(),
        setTableBooking: (tableIds, nextMode, bounds) => managerRef.current?.setTableBooking(tableIds, nextMode, bounds)
          ?? Promise.resolve(),
        selectAll: () => managerRef.current?.selectAll() ?? [],
        selectSection: (id) => managerRef.current?.selectSection(id) ?? [],
        selectByLabels: (labels) => managerRef.current?.selectByLabels(labels) ?? [],
        selectObjects: (labels) => managerRef.current?.selectObjects(labels) ?? [],
        deselectObjects: (labels) => managerRef.current?.deselectObjects(labels) ?? [],
        selectCategories: (keys) => managerRef.current?.selectCategories(keys) ?? [],
        deselectCategories: (keys) => managerRef.current?.deselectCategories(keys) ?? [],
        setSelectableObjects: (labels) => managerRef.current?.setSelectableObjects(labels),
        setUnavailableObjectsSelectable: (enabled) => managerRef.current?.setUnavailableObjectsSelectable(enabled),
        setUnavailableObjects: (labels, reason) => managerRef.current?.setUnavailableObjects(labels, reason),
        setMarkedObjects: (labels) => managerRef.current?.setMarkedObjects(labels),
        setCategoryPrices: (prices) => managerRef.current?.setCategoryPrices(prices),
        setObjectSelectable: (predicate) => managerRef.current?.setObjectSelectable(predicate),
        setMaxSelectedObjects: (max) => managerRef.current?.setMaxSelectedObjects(max),
        setNumberOfPlacesToSelect: (required) => managerRef.current?.setNumberOfPlacesToSelect(required),
        getSelectionValidity: () => managerRef.current?.getSelectionValidity() ?? null,
        setFilteredSection: (label) => managerRef.current?.setFilteredSection(label) ?? [],
        clearFilteredSection: () => managerRef.current?.clearFilteredSection(),
        focusSection: (label) => managerRef.current?.focusSection(label) ?? [],
        getFilteredSections: () => managerRef.current?.getFilteredSections() ?? [],
        clearSelection: () => managerRef.current?.clearSelection(),
        getSelection: () => managerRef.current?.getSelection() ?? [],
        getReport: () => managerRef.current?.getReport() ?? Promise.reject(new Error('not ready')),
        getControlRoomSnapshot: (windowMinutes) => managerRef.current?.getControlRoomSnapshot(windowMinutes)
          ?? Promise.reject(new Error('not ready')),
        getLog: (opts) => managerRef.current?.getLog(opts) ?? Promise.resolve({ entries: [], nextBefore: null }),
        getConnection: () => managerRef.current?.getConnection() ?? null,
        setHoldTtl: (ms) => managerRef.current?.setHoldTtl(ms) ?? Promise.resolve(),
        zoomToFit: () => managerRef.current?.zoomToFit(),
        showObjects: (labels, name) => managerRef.current?.showObjects(labels, name),
        setClosedObjects: (labels) => managerRef.current?.setClosedObjects(labels),
        setChannelSeats: (seats) => managerRef.current?.setChannelSeats(seats),
      }),
      [],
    );

    return <div ref={containerRef} className={className} style={style} />;
  },
);
