# SeatLayer Vue 3 Seating Chart and Seat Map SDK

[![npm](https://img.shields.io/npm/v/@seatlayer/vue)](https://www.npmjs.com/package/@seatlayer/vue)
[![npm downloads](https://img.shields.io/npm/dm/@seatlayer/vue)](https://www.npmjs.com/package/@seatlayer/vue)
[![Vue](https://img.shields.io/badge/Vue-%E2%89%A53.3-42B883.svg)](https://vuejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-types%20included-3178C6.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](../../LICENSE)

The official Vue 3 seating chart component for SeatLayer reserved seating.
Render live seat availability and selection inside a Vue app, then take a
temporary hold on the inventory the buyer chooses.

The buyer modal and iframe integration stay framework-agnostic: this package
also re-exports the plain JavaScript `SeatPickerWidget` class and the
`attachPickerFrame` helper, so a Vue host depends on one package.

[SeatLayer Vue SDK on npm](https://www.npmjs.com/package/@seatlayer/vue) ·
[Vue seat-map documentation](https://docs.seatlayer.io/buyer-sdk/vue/) ·
[SeatLayer SDK and API overview](https://seatlayer.io/developers/) ·
[Buyer seat-map demo](https://app.seatlayer.io/demo/play/grand-theatre) ·
[SeatLayer JavaScript seat map SDK](https://www.npmjs.com/package/@seatlayer/js) ·
[SeatLayer React seat map SDK](https://www.npmjs.com/package/@seatlayer/react) ·
[SeatLayer Angular seat map SDK](https://www.npmjs.com/package/@seatlayer/angular) ·
[SeatLayer AI Toolkit](https://github.com/seatlayer/seatlayer-ai-toolkit)

## What is included

- `SeatingChart`: one Vue 3 component wrapper (`SeatLayerSeatingChart`), written
  as a render function so no Vue compiler plugin is needed.
- `SeasonPicker`: season tickets. The buyer picks a seat once and holds it on
  every date of the season; returning holders can say they will renew.
- `SeatManager`: the organizer control room, for dashboards that monitor and
  block live inventory. It lives on its own entry, `@seatlayer/vue/manager`, so
  a buyer app never carries it.
- `SeatPickerWidget`: the framework-agnostic one-call buyer modal.
- `attachPickerFrame`: the host-side iframe helper for embedded pickers.
- TypeScript declarations for ESM (`dist/index.d.ts`) and CommonJS
  (`dist/index.d.cts`), including the `SeatingChartExposed` handle type, plus
  the `@seatlayer/vue/manager` subpath.

## Requirements

- Vue 3.3 or newer (declared as a peer dependency).
- A browser DOM: the chart is created when the component mounts.

## Install

```bash
npm install @seatlayer/vue
```

## Updating

Every release is in the [changelog](https://docs.seatlayer.io/changelog/). What to check in your own code, for every
version, is in the [upgrade notes](https://github.com/seatlayer/seatlayer-sdk/blob/main/packages/vue/UPGRADING.md).

From 1.7.18 to 1.7.19 no option or callback is removed. Check these:

- **Your own styles or tests for the cart of `SeasonPicker`.** `.sl-chip-when`, `.sl-chip-dates`, `.sl-chip-date` and the
  "Held" word on `.sl-ticket-state` are gone. New are `.sl-cart-row`, `.sl-cart-seats`, `.sl-cart-lines` and
  `.sl-cart-when`. `.sl-chip` with its `data-seat` and its buttons is unchanged.
- **`SeatManager` in Chinese or Japanese.** With `locale` set to `'ja'`, `'zh'`, `'zh-CN'`, `'zh-SG'` or `'zh-Hans'` the Control
  room was in English. It speaks that language now. Traditional Chinese stays in English.

If your app also installs `@seatlayer/js` itself, move it to 1.7.19 as well.

## Quick start

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { SeatingChart, type SeatingChartExposed, type SelectedSeat } from '@seatlayer/vue';

const chart = ref<SeatingChartExposed | null>(null);

function onSelectionChange(seats: SelectedSeat[]) {
  console.log('selected', seats);
}

async function checkout() {
  const held = await chart.value?.hold();
  if (held) await bookOnYourServer(held.holdId);
}
</script>

<template>
  <SeatingChart
    ref="chart"
    event="ev_9f3a"
    public-key="pk_live_your_publishable_key"
    style="width: 100%; height: 520px"
    @selection-change="onSelectionChange"
  />
  <button @click="checkout">Continue</button>
</template>
```

### Complete buyer picker

Use the re-exported `SeatPickerWidget` when you want the ready modal with its
map, legend, priced tray, hold timer, and checkout hand-off:

```vue
<script setup lang="ts">
import { SeatPickerWidget } from '@seatlayer/vue';

async function openSeatPicker() {
  await SeatPickerWidget.open({
    event: 'ev_9f3a',
    publicKey: 'pk_live_your_publishable_key',
    webMcp: true,
    onCheckout: (hold) => {
      void continueCheckoutOnYourServer(hold.holdId).catch(showCheckoutError);
    },
  });
}
</script>

<template>
  <button @click="openSeatPicker">Choose seats</button>
</template>
```

`continueCheckoutOnYourServer` and `showCheckoutError` are supplied by your
application. The first owns the async server request; `.catch(...)` surfaces a
rejected checkout.

On supported browsers, the complete picker includes the Map | 3D buyer view.
Its opt-in `webMcp: true` setting lets a compatible in-browser assistant
describe the event, find seats, select them, and read the selection. Use
`webMcp: { holds: true }` only when the assistant should also place a temporary
hold. These tools do not take payment or book seats. See the
[buyer WebMCP seat-selection guide](https://docs.seatlayer.io/buyer-sdk/webmcp-agent-tools/)
for the full contract and iframe origin controls.

Since 0.117.0, the widget's `host` option (type `SeatPickerHostOptions`, also
exported here) puts your page's words, head and confirm step into its panel and
cart, and the widget's `hostHead()` and `setHost(patch)` methods fill and
change them.

### Season tickets: the same seat on every date

```vue
<SeasonPicker
  ref="season"
  season="sea_2027"
  :buyer-access-token="session.token"
  @continue="handoff => continueOnYourServer(handoff.operationId)"
/>
```

The Season handoff is opaque and price-free. Its `pricingAuthority: "host"`
and `authoritativeAmountIncluded: false` flags mean trusted server code must
apply the package price, tax, and payment decision before booking the
identity-only allocation. `SeasonPicker` is supported in `@seatlayer/vue`
`0.72.0` and newer.

The component ref exposes the same calls as `@seatlayer/js`, including Season
Best Available: `season.value.holdBestAvailable(2, 'sop_checkout_1184', {
categoryKey: 'stalls' })` holds the best two seats free on every date.

To sell child or concession seats too, pass `:price-types="['adult', 'child']"`:
the buyer chooses a type per seat before the hold, and the handoff's `seats`
lists each seat's `priceTypeKey`. `season.value.holdSameSeat(labels,
operationId, { 'A-2': 'child' })` names them yourself; a label left out is adult. A
whole table goes by its label, with its guests in a fourth argument: `{ '13': 4 }`.

The Season picker takes the same three 3D props as the seating chart:
`enable3D`, `enable3DCrowd` and `touchNavigation3D`. Changing one rebuilds it.
`:enable-list="false"` takes the list of sections, rows and seats out of it; the buyer then
has the map and 3D.
`discountCode` is a code to apply at checkout, such as the `?code=` of your page's
address; it is read when the picker opens.
`initialBuyerView` (`'map'` or `'venue3d'`) sets the view the buyer sees first;
left out, the floor plan decides.
`loadingReveal` says how the map's seats arrive; `'viewport'` builds only those round
the view, for a hall of tens of thousands of seats. Both are read when the picker opens.

The picker opens on step 1, the package with its dates and prices. Pass
`package="spl_half"` (the package's key) to open on that package instead of the
Season's first one; a host token is already bound to one package, so it ignores
this. If your own checkout emails a ticket for every date, pass
`:tickets-by-email="true"` and step 1 says so.

With SeatLayer checkout, pass `buyer-email` and `buyer-name` to fill in the
payment card for a signed-in member; the buyer can still change them. On your
own checkout, call `season.value.markBooked()` once your server has booked the
hold: the picker shows the booked screen instead of offering checkout again.

Since 0.111.0, `season.value.getHeldOrder()` gives the held order for your own summary: each held
seat with its price type and package price, the currency and the total in
minor units (null with no live hold). It is for display; checkout prices the
order on the server.

Since 0.117.0, a page with its own checkout or session can pass
`:single-dates="true"` to offer the Season's single dates beside the passes
(off by default; changing it rebuilds the picker). Continue on a dates hold
emits `@continue` with a handoff whose `dates` names the run, the dates and the
held lines. To take the payment on SeatLayer's checkout from your own page, call
`season.value.startDatesCheckout({ buyerEmail, buyerName?, returnUrl? })`. Like
the hold methods, it throws while the picker is not mounted.

## Props

| Prop | Type | Notes |
| --- | --- | --- |
| `event` | `string` | **Required.** Changing it rebuilds the chart. |
| `apiBase` | `string` | Defaults to the public API. |
| `maxSelection` | `number` | Cap on how many seats a buyer may select. |
| `selectedObjects` | `string[]` | Initial object ids or public labels. |
| `selectableObjects` | `string[] \| null` | Buyer-selectable allow-list. |
| `numberOfPlacesToSelect` | `number` | Exact count required for a valid selection. |
| `selectionValidators` | `PickerSelectionValidator[]` | Minimum, consecutive-seat, and no-orphan guards. |
| `publicKey` | `string` | Publishable browser key for public Platform events. Configure the browser origin in SeatLayer. |
| `locale` | `string` | BCP-47 locale for built-in copy. |
| `currency` | `string` | ISO currency for price formatting. |
| `colorblindSafe` | `boolean` | Render colorblind-safe seat glyphs. |
| `enable3D` | `boolean` | Offer the 3D venue view. On by default; `false` hides it. |
| `enable3DCrowd` | `boolean` | The standing crowd in 3D. Drawn by default; `false` turns it off. |
| `touchNavigation3D` | `'map' \| 'classic'` | How fingers move the 3D view. `'map'` by default; `'classic'` keeps the older gestures. |
| `seatTooltip` | `boolean` | Set `false` to draw your own popover from `@seat-hover`. |
| `messages` | `object` | Copy overrides. Read once per rebuild. |
| `initialView` | `RendererViewMode` | Initial 2D projection, read once per rebuild. |
| `errorDisplay` | `'message' \| 'none'` | `'message'` (default) shows a notice with Try again; `'none'` is silent. |
| `buyerAccessTokenProvider` | `BuyerAccessTokenProvider` | Sales Channels: mint a buyer access session on demand from your backend. |
| `buyerAccessToken` | `string \| BuyerAccessToken` | One-shot session for hosts that own the lifecycle. Cannot be renewed. |

`numberOfPlacesToSelect`, `selectionValidators`, and the other identity props rebuild the
canvas. `selectedObjects` and `selectableObjects` are initial values; use the
imperative methods for later changes so a new array identity cannot remount the
chart mid-selection.

## Events

| Event | Payload |
| --- | --- |
| `@selection-change` | `SelectedSeat[]` |
| `@selection-validity-change` | Rule state with typed `violations` |
| `@selection-valid` / `@selection-invalid` | Rule-validity transition |
| `@selection-limit` | Active numeric cap |
| `@hold` | `HoldResult` |
| `@hold-restored` | `HoldResult` |
| `@hold-expired` | no payload |
| `@ga-click` | `GAAreaAvailability` |
| `@ga-prompt` | The same press, with the quantities the buyer may choose |
| `@slow-3d` | `{ left }`: with `leaveSlow3D`, the device draws 3D too slowly. `left` is `true` when the map is back |
| `@error` | `unknown` |
| `@deck-tap` | `string` (floor id) |
| `@hint` | `string \| null`: `null` clears the hint |
| `@seat-hover` | `SeatHoverDetails \| null`: `null` when the pointer leaves |
| `@focus-point-change` | `{ seatId, x, y }`: where the seat named by `setSelectionFocus` is on screen |
| `@access-expired` | `BuyerAccessExpiredEvent` |
| `@access-unavailable` | `BuyerAccessUnavailableEvent` |
| `@selected-object-unavailable` | `SelectedObjectUnavailableEvent` |

## Imperative API

Everything on the template ref, typed as `SeatingChartExposed`:

`hold` · `resumeHold` · `getCurrentHold` · `getGAAreas` · `holdGA` ·
`bestAvailable` · `release` · `releaseLabels` · `getSelection` · `setSeatTier` ·
`selectObjects` · `deselectObjects` · `clearSelection` · `selectCategories` ·
`deselectCategories` · `setSelectableObjects` · `setMaxSelection` ·
`getSelectionValidity` · `setTableQuantity` · `replaceTableQuantity` ·
`getPickerState` · `setCategoryFilter` · `focusSection` · `overview` ·
`setSelectionFocus` · `openSeatView` · `closeSeatView` · `getBuyerView` · `setBuyerView` ·
`getFloors` · `setFloor` · `setColorblindSafe` · `zoomIn` · `zoomOut` ·
`zoomToFit` · `refreshAccess`

Calling any of them before the chart exists returns an empty answer rather than
throwing, so a template ref used one frame early is safe.

## Embed the live control room

Import `SeatManager` from `@seatlayer/vue/manager`, not from the package root.
That entry holds the control room and nothing else, so your buyer pages stay
the same size.

Pass a short-lived, event-scoped manage token minted by your backend. The
`token` prop takes an `mse_` browser grant. Tenant `sk_` secrets do not work in
browser code and must stay on your server. Keep the grant in memory, never in a
URL, browser storage, or logs.

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { SeatManager, type SeatManagerExposed, type SeatManagerRoomState } from '@seatlayer/vue/manager';

const manager = ref<SeatManagerExposed | null>(null);

function onRoomState(state: SeatManagerRoomState) {
  console.log('room is', state);
}
</script>

<template>
  <SeatManager
    ref="manager"
    api-base="https://api.seatlayer.io"
    event-key="ev_9f3a"
    :token="session.token"
    :token-expires-at="session.expiresAt"
    :on-token-refresh="mintManageSession"
    style="width: 100%; height: calc(100vh - 96px)"
    @room-state-change="onRoomState"
  />
</template>
```

The props are the `SeatManager` options from `@seatlayer/js/manager`, without
`container`. The board is rebuilt only when `eventKey` or `apiBase` changes.
These props change the running board in place, keeping the camera, selection,
live connection and DOM: `token`, `tokenExpiresAt`, `onTokenRefresh`,
`capabilities`, `currency`, `theme`, `themeMode`, `keepLiveWhileHidden`,
`mode`, `followLive`, `selectableObjects`, `unavailableObjectsSelectable`,
`unavailableObjects`, `unavailableObjectsReason`, `categoryPrices`,
`maxSelectedObjects`, `numberOfPlacesToSelect`, `isObjectSelectable`, `sale`
and `mapInsets` (the last two compared by value). The rest, such as `tools`,
`chrome`, `kpis`, `timeZone`, `organizationName`, `colourBy` and the `focus*`
and `arrivedFrom` options, are read once when the board opens.

Events: `@ready`, `@tallies`, `@activity`, `@control-room`, `@mode-change`,
`@follow-live-change`, `@selection-change`, `@object-selected`,
`@object-deselected`, `@selection-validity-change`, `@selection-valid`,
`@selection-invalid`, `@selection-limit`, `@filtered-section-change`,
`@area-click`, `@action-complete`, `@connection-change`, `@room-state-change`
and `@error`.

`onTokenRefresh`, `onOpenOrder` and `onOpenTrend` are props, because the room
needs a value back or needs to know you passed one. The room offers "Open
order" and the trend link only when you give it a handler. `@open-order` and
`@open-trend` work too.

The template ref, typed `SeatManagerExposed`, has the same methods as the React
`SeatManagerHandle`, including `setMode`, `block`, `unblock`, `selectObjects`,
`focusSection`, `getReport`, `getConnection` and `showObjects`.

## Also exported

- `SeatPickerWidget`: raw framework-agnostic JavaScript one-call modal (`SeatPickerWidget.open()`).
- `attachPickerFrame`: raw framework-agnostic JavaScript iframe helper; grows on `seatlayer:height` and
  pins on `seatlayer:fullscreen`.

## Security boundary

The Vue app **selects and holds** inventory. Your trusted backend **inspects and
books** the hold after payment or order validation.

- Never ship a SeatLayer secret key in browser code or a bundled env variable.
- A `pk_` public key is designed for browser code. SeatLayer binds it to the
  configured origin and event; keep private-channel access behind a server-minted
  `buyerAccessTokenProvider`.
- Send only the `holdId` and your normal checkout context to your backend.
- Calculate the charge from server-inspected hold items, not from browser input.
- Reuse your stable order id as `bookingRef` so a retried booking is idempotent.

Read [how the integration works](https://docs.seatlayer.io/start/how-it-works/)
before connecting checkout.

## Architecture

This package is a thin Vue layer over
[`@seatlayer/js`](https://www.npmjs.com/package/@seatlayer/js), the
framework-agnostic browser runtime. The component renders a single `<div>`,
builds the chart on mount, forwards every prop and emit, and exposes the
runtime's imperative handle through `defineExpose`. Chart geometry,
availability, and holds come from the SeatLayer API at runtime.

## Frequently asked questions

### Which Vue seating chart component can I use?

`@seatlayer/vue` gives you a live seat map (`SeatingChart`) and a ready buyer
modal (`SeatPickerWidget`), with seat holds, best available, season tickets
and, on every plan, a 3D view from each seat for venues up to 60,000 seats. A
200,000-seat stadium chart is ready in 1.95 s on desktop, and the same charts
run in React, Angular, iOS, Android, Flutter and React Native. You pay only for
sold seats, and your own server and payment provider keep the order and the
money.

### How do I add a seat map to a Vue app?

Install `@seatlayer/vue` and render `SeatingChart` for a live seat map inside
your own Vue UI, with seat holds, best available and the 3D view from each seat
on charts up to 60,000 seats. For the ready buyer modal with its priced tray,
hold timer and checkout hand-off, call `SeatPickerWidget.open()`. Give the
container a definite height, call `hold()` from your own button and handle
`@hold`; your server then books the hold.

### Is this a real Vue component or an iframe?

`SeatingChart` is a Vue 3 component that renders into a plain `<div>` in your
own tree, with no iframe. It is written as a render function rather than a
single-file component, so it needs no Vue compiler plugin, and it runs on the
client in Vite, Nuxt or another Vue 3 bundler. If you would rather embed the
buyer picker in an iframe, `attachPickerFrame` is exported for that.

### How do temporary seat holds work?

In the SeatLayer picker, a buyer's seats are held when they go to checkout;
with the bare chart, your code calls `hold()`, which reserves that inventory
against concurrent buyers for a limited checkout window and returns an opaque
`holdId`. The hold lapses on its own if checkout never completes. `@hold-expired` tells
the app to return the buyer to the map, and `resumeHold()` restores it after a
same-tab checkout navigation or a reload. This is what prevents double-selling
without locking seats forever.

### Can I use my own payment provider?

Yes. By default nothing in this package takes a payment. The browser hands your
code a `holdId` and priced line items, and your backend charges through the
provider you already use, then books the hold.

### Can I evaluate it without a SeatLayer account?

Yes. The live Grand Theatre demo runs in your browser with no account. To show
your own venue you need an event key, and test mode is free with no time limit
and no card: test events, holds and webhooks work like production and use no
credits.

### How much does the SeatLayer SDK cost?

Building and testing is free, and going live costs $0. You pay one credit per
sold seat: the first 100 sold seats each month are free, then 10¢ down to 5¢ a
seat, with no subscription, and credits you buy never expire. Browsing the map,
holds and the 3D view never use a credit.

### Can I sell season tickets with it?

Yes. `SeasonPicker` holds the same seat on every date of a season in one step,
with best available across every date and a price type such as adult or child
for each seat, and returning holders can tell you they will renew. The hand-off
carries no price; by default your server applies the package price and books
it, and the opt-in `checkout: 'hosted'` takes the payment through SeatLayer's
checkout instead, into the organizer's own payment account. `SeasonPicker` is in `@seatlayer/vue` 0.72.0 and newer.

## Continue your Vue integration

- [Follow the buyer SDK installation guide](https://docs.seatlayer.io/buyer-sdk/install/)
  for the full browser integration, options, and events.
- [Read the seat picker documentation](https://docs.seatlayer.io/buyer-sdk/seat-picker/)
  for props, events, holds, and checkout in depth.
- [Connect seat holds to secure server-side checkout](https://docs.seatlayer.io/buyer-sdk/holds-and-checkout/)
  without putting booking credentials in the browser.
- [Run the complete checkout example](https://docs.seatlayer.io/examples/complete-checkout/)
  to connect a buyer hold id to payment and idempotent booking.
- [Compare SeatLayer's mobile seat map SDKs](https://docs.seatlayer.io/buyer-sdk/mobile/)
  when the same event also has to appear in your iOS, Android, Flutter or React
  Native app.
- [Use the separate `@seatlayer/js` EmbeddedDesigner API](https://docs.seatlayer.io/platform/embedded-designer/)
  when organizers need hosted chart editing inside a Vue product.
- [Explore the 3D seating chart](https://seatlayer.io/3d-seat-map/) for the 3D
  venue and the view from each seat, which `SeatingChart`, `SeasonPicker` and `SeatPickerWidget` all offer in supported browsers. 3D is offered for venues up to 60,000 seats.
- [Point AI coding agents at the SeatLayer docs index](https://docs.seatlayer.io/llms.txt)
  (`llms.txt`) for an agent-readable map of the documentation.

## SeatLayer SDK ecosystem

| Surface | Package or source |
| --- | --- |
| JavaScript | [`@seatlayer/js`](https://www.npmjs.com/package/@seatlayer/js) |
| React | [`@seatlayer/react`](https://www.npmjs.com/package/@seatlayer/react) |
| Vue | [`@seatlayer/vue`](https://www.npmjs.com/package/@seatlayer/vue) (this package) |
| Angular | [`@seatlayer/angular`](https://www.npmjs.com/package/@seatlayer/angular) |
| React Native | [`@seatlayer/react-native`](https://www.npmjs.com/package/@seatlayer/react-native) |
| iOS | [`seatlayer-ios`](https://github.com/seatlayer/seatlayer-ios) |
| Flutter | [`seatlayer`](https://pub.dev/packages/seatlayer) |
| Android | [`seatlayer-android`](https://github.com/seatlayer/seatlayer-android) |
| Server SDKs | [Node.js, Python, PHP, Ruby, .NET, Java, and Go](https://docs.seatlayer.io/server-sdk/install/) |

## Development

```bash
pnpm install
pnpm verify
```

Source, issues, and contribution guidance live in
[seatlayer/seatlayer-sdk](https://github.com/seatlayer/seatlayer-sdk).

## License

The Vue wrapper source in this package is MIT licensed. The separately
distributed SeatLayer runtime is not covered by this package's MIT license.
