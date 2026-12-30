# React seat map and seat picker

[![npm](https://img.shields.io/npm/v/@seatlayer/react)](https://www.npmjs.com/package/@seatlayer/react)
[![React](https://img.shields.io/badge/React-%E2%89%A517-61DAFB.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-types%20included-3178C6.svg)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/license-MIT-111827.svg)](https://github.com/seatlayer/seatlayer-sdk/blob/main/LICENSE)

`@seatlayer/react` adds a seat map to your React or Next.js app. Buyers pick
their seats and hold them, and your own checkout takes the payment.

**[Try it live](https://seatlayer.io/demo/sdk/seat-picker)** ·
[Documentation](https://docs.seatlayer.io/buyer-sdk/react/) ·
[React example](https://github.com/seatlayer/seatlayer-react-example) ·
[Next.js example](https://github.com/seatlayer/seatlayer-nextjs-example)

![React seat map of a theatre in 3D on a computer, and on a phone the card of one seat with the view from it](https://raw.githubusercontent.com/seatlayer/seatlayer-sdk/main/docs/media/react-seat-map.jpg)

## Install

```bash
npm install @seatlayer/react
```

You need React 17 or later. TypeScript types are included.

## Add the seat picker

```tsx
'use client'; // only needed in the Next.js App Router

import { SeatPicker } from '@seatlayer/react';

export function Tickets() {
  return (
    <SeatPicker
      event="<YOUR_EVENT_KEY>"
      publicKey="<YOUR_PUBLIC_KEY>"
      style={{ width: '100%', height: 640 }}
      onCheckout={async (hold) => {
        // Send only the hold id. Your server reads the prices and books the seats.
        await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ holdId: hold.holdId }),
        });
      }}
    />
  );
}
```

- Get both keys at [app.seatlayer.io](https://app.seatlayer.io). Test mode is
  free and needs no card.
- The picker fills its box, so give it a height.
- For a login, a presale or a private audience, pass `buyerAccessTokenProvider`
  in place of `publicKey`.

## Pick the component you need

| Component | What it does |
| --- | --- |
| [`SeatPicker`](https://docs.seatlayer.io/buyer-sdk/seat-picker/) | The whole purchase step: map, prices, chosen seats, hold timer and checkout button |
| [`SeatingChart`](https://docs.seatlayer.io/buyer-sdk/seating-chart/) | Only the map. You build the list, the timer and the button |
| [`SeasonPicker`](https://docs.seatlayer.io/buyer-sdk/seasons/#react) | Season tickets: one seat for every date |
| [`SeatManager`](https://docs.seatlayer.io/platform/seat-manager/) | A live board for your staff: watch, block and release seats |
| [`EmbeddedDesigner`, `DesignerButton`](https://docs.seatlayer.io/platform/embedded-designer/) | Organizers draw their own seating charts inside your app |

They are React components in your own page, not an iframe. Only the Designer
opens in one.

## Build your own seat selection

`SeatingChart` gives you the map and a typed `ref`. The list and the buttons are
yours:

```tsx
import { useRef, useState } from 'react';
import { SeatingChart, type SeatingChartHandle, type SelectedSeat } from '@seatlayer/react';

export function SeatSelection({ onHeld }: { onHeld: (holdId: string) => void }) {
  const map = useRef<SeatingChartHandle>(null);
  const [seats, setSeats] = useState<SelectedSeat[]>([]);

  async function hold() {
    const held = await map.current?.hold(); // null when a seat was just taken
    if (held) onHeld(held.holdId);
  }

  return (
    <>
      <SeatingChart
        ref={map}
        event="<YOUR_EVENT_KEY>"
        publicKey="<YOUR_PUBLIC_KEY>"
        style={{ width: '100%', height: 560 }}
        onSelectionChange={setSeats}
      />
      <ul>{seats.map((seat) => <li key={seat.id}>{seat.label}</li>)}</ul>
      <button disabled={seats.length === 0} onClick={hold}>Hold these seats</button>
    </>
  );
}
```

## What buyers can do

- See which seats are free right now, on the map or in a list.
- Get the best seats together for their group.
- Open the hall in 3D and look from their seat.
- Book single seats, whole tables, standing areas and accessible places.

## Book the seats on your server

The browser only picks and holds. Your server takes the payment and books:

1. The browser sends the `holdId`.
2. Your server reads the hold with your secret key. The seats and the prices come
   from there, never from the browser.
3. After the payment, your server books the hold with your order id as
   `bookingRef`. Sending it twice never sells a seat twice.

Never put a secret key (`sk_…`) in browser code. The
[holds and checkout guide](https://docs.seatlayer.io/buyer-sdk/holds-and-checkout/)
shows each step, and there are
[server SDKs](https://docs.seatlayer.io/server-sdk/install/) for Node.js, Python,
PHP, Ruby, .NET, Java and Go.

## Questions

### Does it work with Next.js?

Yes, in the browser. In the App Router, put `'use client'` at the top of the
file that renders the picker, or load that file with `next/dynamic` and
`ssr: false`.

### How do I stop two buyers from taking the same seat?

Hold the seats. A seat can be in one hold only, so the second buyer is asked to
choose again. A hold ends by itself when the buyer does not finish.

### Can I use my own payment provider?

Yes. The package takes no payment by default. Your server charges with the
provider you already use, then books the hold.

## All options, events and methods

- [Options, callbacks and methods of `SeatPicker`](https://docs.seatlayer.io/buyer-sdk/seat-picker/)
- [Options, callbacks and methods of `SeatingChart`](https://docs.seatlayer.io/buyer-sdk/seating-chart/)
- [What is special in React: refs, rebuilds, your own controls](https://docs.seatlayer.io/buyer-sdk/react/)
- [Tutorial: add a seat map to a React app](https://docs.seatlayer.io/buyer-sdk/react-seating-chart/)
- [Seat selection for in-browser AI assistants (WebMCP)](https://docs.seatlayer.io/buyer-sdk/webmcp-agent-tools/)
- [The documentation as one index for coding agents](https://docs.seatlayer.io/llms.txt)

## Updating

Read the [upgrade notes](https://github.com/seatlayer/seatlayer-sdk/blob/main/packages/react/UPGRADING.md)
before a new version. If your app also installs `@seatlayer/js`, keep both on the
same version.

## For other frameworks

[JavaScript](https://www.npmjs.com/package/@seatlayer/js) ·
[Vue](https://www.npmjs.com/package/@seatlayer/vue) ·
[Angular](https://www.npmjs.com/package/@seatlayer/angular) ·
[React Native](https://www.npmjs.com/package/@seatlayer/react-native) ·
[Flutter](https://pub.dev/packages/seatlayer) ·
[iOS](https://github.com/seatlayer/seatlayer-ios) ·
[Android](https://github.com/seatlayer/seatlayer-android)

## License

The source of this package is MIT licensed. The SeatLayer runtime it installs
is distributed separately and is not covered by that license.
