# Upgrading `@seatlayer/react`

What to check in your own code, what is new and what changes by itself, for every version since 0.112.0. The newest is
first. Coming from an older version, read each part above it. The [changelog](https://docs.seatlayer.io/changelog/)
has every release of SeatLayer.

## Upgrading to 1.11.0

It follows 1.10.1. No option or callback is new or removed, and there is nothing to change in your code.

What changes by itself:

- **Analytics shows which parts of the hall buyers look at.** The map remembers which sections, tables, booths and standing
  areas a buyer opened or picked at, and in a hall without sections the rows. It sends their ids once, when the buyer leaves
  the page: nothing about the buyer, no times. Nothing is sent with `telemetry: false`, on a local address, or where the
  browser asks not to be tracked.
- **"Powered by SeatLayer".** A map that sells with SeatLayer's own checkout can show this small line in its corner. You turn
  it off in Settings, Brand, free. A map with your own checkout never shows it.
- **Your own copy of the CDN folder** has two new files. Copy the whole version folder, as always.

## Upgrading to 1.10.1

It follows 1.10.0. Nothing is new or removed, and there is nothing to change in your code.

What changes by itself:

- **The Control room names a seat by its row as the map shows it.** Where your chart gives a row a display name, the seat's
  card, the live list and the messages say "Row E, seat 10", not the row's stored code. What your code receives stays the
  same, with the seat's code.
- **The season page.** Dates and prices shows the names of the price groups from the first second, and the payment card keeps
  the dates in order when one moves.

## Upgrading to 1.10.0

It follows 1.9.0. No option or callback is removed. Check these in your own code:

- **Your own total of an order.** When your event sells extras, `totalMinor` of an order includes `extrasMinor`. If your code
  adds the total up from its parts, add this one.
- **Your own copy of our files.** If you serve them from your own server, copy the whole version folder. It has one new file,
  `seatlayer-checkout-extras.mjs`.

New, and off unless you use it:

- **The map only.** `enable3D={false}` on `SeatManager` takes the hall in 3D and the view from a seat out of the Control room.

What changes by itself:

- **The Control room shows the hall in 3D.** 2D and 3D are on the map while you watch the sale, with the colours of the map,
  live. Every seat's card has "View from this seat". The 3D code loads when somebody opens it.
- **Extras in the checkout.** If you sell parking, a drink or a T-shirt with the event, they stand under the tickets on
  SeatLayer's payment card, for both pickers with `checkout="hosted"`. With your own checkout nothing changes.
- **A date that changes while it is in the cart.** When a Season's date moves, the payment card names it with its new time,
  and the buyer agrees before paying. When it is cancelled, nothing is charged and the seats go back.
- **Three more seat shapes.** A recliner for two, a lounger and a daybed, on the map and in 3D.

## Upgrading to 1.9.0

It follows 1.8.0. No option or callback is removed. Check these in your own code:

- **The buttons of `SeatPicker`.** They take the organization's Brand colour, when it has saved one and neither your page
  (`theme`) nor the floor plan gives a colour.
- **Your own styles or tests for the first screen of `SeasonPicker`.** It is new. `.sl-first`, `.sl-pk-closed`, `.sl-dates-box`,
  `.sl-dates-from` and the classes that begin with `sl-first-` or `sl-step-` are gone. The new ones begin with `sl-st`.
- **Tests that read the Control room's words.** Each status has one word everywhere, and a section says "21% sold", "All in
  carts", "Sold out" or "Not for sale".

New, and off unless you use them:

- **Members buy on your page as members.** `customerPass` on `SeatPicker` and `SeasonPicker`, with `checkout="hosted"`, returns
  a pass that your server asked for with `POST /v1/customer-passes`. The order carries your member ID, and the payment
  card has the name and email filled in. Without a pass the sale goes on as a guest's.
- **An event for members only.** It can be sold on your page now. Anybody may look around and pick seats. The main button
  of `SeatPicker` says "Book now" until a member is signed in, and its card calls `onMemberLogin`, or leads to the login
  page saved in SeatLayer. The seats stay picked.
- **A paid order in your ads.** `adSignals` on both pickers returns the browser's ad ids with your visitor's choice, as a payment starts.
  SeatLayer's server then tells Meta and TikTok about a paid order of a live event.
- **Change prices.** With `onOpenPrices`, "Ticket types" in `SeatManager` has a "Change prices" button.

What changes by itself:

- **A map to look at.** `SeatPicker` with `readOnly` has no empty basket beside an event that is on sale.
- **The Season page.** A season that opens on its dates shows the season ticket first and every match under it. The map names
  the matches picked, and "Change dates" goes back to them. Seats of one row say a price each, "2 × $864".
- **The Control room.** On the whole map each section fills by the share that is sold. Search marks every seat that it finds.
  On a phone the map has about half of the screen.

## Upgrading to 1.8.0

It follows 1.7.19. No option or callback is removed, and there is nothing to change in your code.

New, and off unless you use it:

- **Without the list.** `enableList={false}` takes the list of sections, rows and seats out of `SeatPicker` and `SeasonPicker`. The buyer then has the map
  and 3D. With a screen reader the list is the easier way, so leave it on unless your page has a list of its own.

What changes by itself:

- **3D.** A level or a zone chosen in "Levels & zones" stays until the buyer ends it, with "Show whole venue" for example. A
  press on a stand keeps the whole hall in the picture, in full colour.
- **Your own zoom buttons beside the seating chart.** `onMapStateChange` is also called when the map leaves the
  whole-venue fit or comes back to it, so a "−" button is right in a small hall too.
- **On a phone.** The seats of a row in the list stand in even lines, and in 3D the names of the levels are whole.

## Upgrading to 1.7.19

It follows 1.7.18. No option or callback is removed. Check these in your own code:

- **Your own styles or tests for the cart of `SeatPicker` and `SeasonPicker`.** `.sl-chip-when`, `.sl-chip-dates`, `.sl-chip-date` and the
  "Held" word on `.sl-ticket-state` are gone. New are `.sl-cart-row`, `.sl-cart-seats`, `.sl-cart-lines` and
  `.sl-cart-when`. `.sl-chip` with its `data-seat` and its buttons is unchanged.
- **`SeatManager` in Chinese or Japanese.** With `locale` set to `'ja'`, `'zh'`, `'zh-CN'`, `'zh-SG'` or `'zh-Hans'` the Control
  room was in English. It speaks that language now. Traditional Chinese stays in English.
- **Tests that look for "Free" as the word for a seat.** In English it is "Available" now, for example "Available on 4 of
  6 dates". "Free" is said only of a price. Your own `messages` win as before.

New, and off unless you use them:

- **Map, 3D or list from your own buttons.** `setBuyerView()` on the ref of `SeatingChart` shows the map (`'map'`), the venue in 3D
  (`'venue3d'`) or the list of sections, rows and seats (`'list'`). `getBuyerView()` says which one is on, and
  `closeSeatView()` closes the view from a seat.
- **More options for the seating chart.** `defaultBuyerView` chooses the first view by the number of seats, with
  `initialBuyerView` on `'chart'`. `prepare3D` makes 3D ready while the buyer looks at the map. `leaveSlow3D` leaves a 3D
  view that the device draws too slowly, and `onSlow3D` tells your page. `unselectableAsUnavailable` shows seats outside
  `selectableObjects` as unavailable. `onGAPrompt` says how many places of a standing area a buyer may choose. Up to 1.7.18 the component took `prepare3D` and `onGAPrompt` and did not pass them on.
- **Why sales are closed.** `getPickerState().event` of the seating chart has `salesState` (`'setup'`, `'testable'`, `'live'`, `'paused'`,
  `'ended'` or `null`) and `venueSelling`, for a box office that sells on.

What changes by itself:

- **The cart.** The seats of one row share a card: the block and the row once, "4 × €80", and a small chip for each seat
  with its own ✕. The date stands once above the cards. "Held" is said once, by the clock.
- **The map and 3D.** On a phone, a seat that is given back shows its number again at once. In 3D, a block sold at several
  prices shows each of its colours from far away. A stand or a standing area never for sale no longer says "Sold out".
  The seat card in 3D stays where it opened when the buyer presses a ticket type in it.
- **Single dates of a Season.** With seats in the cart, a press on another date asks first: "Replace your current choices?". It
  emptied the cart without a word.
- **The Control room's help and error lines** no longer name SeatLayer, in every language: "We could not reach the server".
- **Repaired:** a Control room that is destroyed while its language loads draws nothing. In React's development mode two rooms stood on the page, in every language but English.

If your app also installs `@seatlayer/js` itself, move it to 1.7.19 as well.

## Upgrading to 1.7.18

It follows 1.7.17. No option or callback is removed. Check these in your own code:

- **A plain mouse drag in 3D turns the venue.** From 1.7.14 to 1.7.17 it moved the view. A buyer still moves it with the
  Move button, with Shift, or with the right button. With `touchNavigation3D` set to `'classic'` the
  turning is as it was.
- **Your own styles for a table's window.** A table sold as one has the seat card in `SeatPicker` now. The window that
  asked for the guests is gone, and with it `.sl-table-scrim`, `.sl-table-dialog` and the classes inside them. A test
  of yours that presses `.sl-table-confirm` finds the button as `.sl-confirm-add`.
- **A Season on your own checkout.** A Season can sell whole tables now. A held table is one entry in the handoff's
  `seats`, with `quantity` for its guests: charge the package price for each guest.

New, and off unless you use them:

- **Guests of a table.** `holdSameSeat()` on the ref takes the guests of a whole table as its fourth argument,
  by the table's label: `{ '13': 4 }`.
- **Open in the list.** `initialBuyerView` set to `'list'` opens `SeatingChart` in the list of sections, rows
  and seats.

What changes by itself:

- **A Season sells whole tables** that the organizer switched on: one party has the same table on every date, and the
  buyer says on the table's card how many guests come.
- **The card of a table.** In `SeatPicker` a table sold as one shows its view, the price of each guest and of the party.
  A press on a table in the cart opens the card again, to change the guests, and the table stays in the cart meanwhile.
- **3D shows the seats from their front.** Choosing a ticket type or pressing a section brings the view round to them.
- **3D is ready sooner.** A page that opens in 3D builds the hall beside the map, and keeps the grey picture of the hall
  until it is drawn. In `SeatPicker` with `prepare3D` the venue is drawn before the press, and
  made ready again when the buyer comes back to the page.
- **On a phone, a pressed seat stays in view** over its card in 3D.
- **On a private link,** a Season package is not marked "sold out" when its last seats are kept for that link's buyers.

If your app also installs `@seatlayer/js` itself, move it to 1.7.18 as well.

## Upgrading to 1.7.17

It follows 1.7.15; 1.7.16 was never released for this package. No option or callback is removed. Check these in your own code:

- **Your own ticket card.** While an offer runs, `getPickerState()` on the ref of `SeatingChart` gives ticket types and
  standing areas at the price the buyer pays. It gave the full price before.
- **The accessibility menu's switches.** A test or a script of yours that reads `aria-pressed` on them reads
  `aria-checked` now.
- **Your own styles for the seat list.** A section's name and its price share a box, `.sl-list-text`, that wraps.

New, and off unless you use them:

- **A button that opens the Designer.** `DesignerButton` and `openDesigner`, from `@seatlayer/react/designer`:
  an organizer presses it, the Designer opens over your page, saves and closes, and tells you which chart is
  ready. See [A button that opens the Designer](README.md#a-button-that-opens-the-designer).
- **Very large halls.** `loadingReveal` works on `SeatingChart` and `SeasonPicker`. `'viewport'` builds only the seats
  round the view.

What changes by itself:

- **A Season's seat has the seat card.** It shows the view from the seat and one price for every date. The
  buyer can leave dates out there, and the price follows.
- **Pictures in 3D.** 3D asks for the pictures of a floor plan only from addresses that the map itself allows.
  This is a good reason to update from 1.7.14 or 1.7.15.
- **A lost line while seats are held.** The map asks once more by itself and never holds twice, and a buyer is
  no longer told that their own seats were taken.
- **The map.** A curved block carries its name in its middle, and seats at the ends of an oval stadium see the
  field in 3D.
- **On a phone.** Two fingers beside a ticket sheet no longer enlarge the whole page. In 3D, the card of a seat
  low in the view opens whole; half of it was cut off.
- **The accessibility menu by keyboard.** Tab goes from its button into the menu, where it went past it, and
  a screen reader says each switch's state once.

If your app also installs `@seatlayer/js` itself, move it to 1.7.17 as well.

## Upgrading to 1.7.15

It follows 1.7.14. No option or callback is removed. Check these in your own code:

- **The seat card's parts.** The card of a pressed seat is new, and so are the names of its parts. If your
  page has styles of its own for it, look at them again.
- **A third view.** `getBuyerView()` and `onBuyerViewChange` on `SeatPicker` can also say `'list'`.
- **After a release.** `onSelectionChange` on `SeatingChart` is called after `release()` and
  `releaseLabels()` too, with the seats that are still chosen.
- **Standing places in a Season.** A Season on a floor plan with standing areas can sell places there. They
  are in `areas` of the checkout handoff, beside `seats`: show and charge both.

New, and off unless you use them:

- **Your own controls round the map,** on the ref of `SeatingChart`. `getPickerState()` reads
  the selection, prices, floors, sections, filter and hold at once. `setCategoryFilter()` shows only some
  price categories, `focusSection()` and `overview()` move the map, and `openSeatView()` opens the view from
  a seat. `setSelectionFocus()` marks the seat your own card asks about, and `onFocusPointChange` says
  where it is on screen.
- **Guests at a table.** `setTableQuantity()` sets the number of guests of a chosen table, and
  `replaceTableQuantity()` changes it on a held one, in one step.
- **The seat card in your words.** `seatCard` on `SeatPicker` leaves out parts of the card (`show`) and adds
  one or two lines of your own (`text`).
- **Your own window for ticket types.** `onTicketTypePrompt` on `SeatPicker`: return `true`, ask the buyer
  yourself, and call `confirm(tierId)` or `cancel()`.
- **One press with a mouse.** `confirmSelection="touch"` on `SeatPicker` asks on a phone and with a
  keyboard. A press with a mouse puts the seat into the cart at once.

What changes by itself:

- **A new seat card** shows the view from the seat, its name and its price at a glance. "Seats together"
  takes several seats side by side in one go.
- **A list of all seats.** "List" stands beside Map and 3D: sections, rows and seats as buttons, for people
  who use a keyboard or a screen reader and for anybody who likes a list.
- **Resale seats say so.** A seat that its holder sells on carries two arrows on the map, and the card, the
  list and the cart say "Resale".
- **A mouse zooms at every size of the browser.** With the browser enlarged to 125%, the wheel moved the map
  and the 3D view of 1.7.14 and did not zoom them. In 3D a trackpad's two-finger scroll zooms now too.
- **The gate.** A seat's card and its ticket name the gate to use.
- **Very large halls** open in shorter pieces, and a press on a seat there answers sooner.

## Upgrading to 1.7.14

It follows 1.7.9; the numbers between were never released for this package. No option or callback is removed. Check these in your own code:

- **Dragging in 3D.** A mouse drag moves the venue now, as on the map; it turned it before. The right or
  middle button, Shift, Ctrl or the Rotate button turn it. `touchNavigation3D="classic"` keeps the old way.
- **The first view.** `initialBuyerView` on `SeatingChart` takes effect now. 1.7.9 opened on the map all the
  same.
- **Filters in 3D.** The price, accessibility and restricted-view filters of `SeatingChart` work in
  its 3D view too. What they leave out is dimmed, and `setFloor('all')` shows every level there.
- **A light page.** Where the map stands on a light ground, the 3D view and its buttons are light
  too. A page that sets `mode` in its `theme` keeps that mode. A theatre, a cinema or a club stays dark
  where neither the page nor the floor plan names a colour.

New, and off unless you set them:

- **3D ready ahead.** `prepare3D` on `SeatPicker`, `true` or a function of the number of seats, makes
  3D ready while the buyer looks at the map. It downloads about 330 kB for buyers who never open 3D
  too, so answer by the size of the hall.
- **Slow devices.** `leaveSlow3D` on `SeatPicker` gives a 3D view that the device draws too slowly
  back to the map.
- **How seats appear.** `loadingReveal` on `SeatPicker` also takes a function of the number of seats, for
  example `(seats) => (seats >= 20_000 ? 'viewport' : 'progressive')`.

What changes by itself:

- **While the map loads,** the page shows this venue's own blocks where the map will stand.
- **3D opens sooner** on a page that starts in it, and has the row letters, the seat numbers and the
  names of the areas. Arrow keys go from seat to seat, and Enter picks. A seat's card shows the view
  from that seat.
- **Best seats and wheelchair spaces.** "Find best seats" offers wheelchair spaces and companion seats to
  buyers who ask for them, and to others only when nothing else is left.
- **Sports fields and race tracks** of a floor plan are drawn on the map and in 3D. An older version shows a
  plain floor there; its seats work.
- **After a lost connection** the buyer has the held seats back a few seconds after the line is there
  again. A page that loads again in the same tab keeps its place in the waiting line.
- **A suite on request** opens a short form, and the organizer answers by email. Until now it read as
  taken.
- **A screen reader** hears the number of tickets and the price when they change, and the keyboard
  stays where the buyer goes on.
- **More words in the buyer's language:** the limit on held seats and a pause of the service in all 43
  languages.

If your app also installs `@seatlayer/js` itself, move it to 1.7.14 as well.

## Upgrading to 1.7.9

Some options are new, and no option or callback is removed. Check these in your own code:

- **CSS rules for bare tags.** A rule such as `button { min-height: 44px }` on your page no
  longer reaches the picker. A rule for one of our classes, a `theme` and anything with
  `!important` still do.
- **Tests that read our markup.** The inner markup of the seat card and the cart is new.
- **`onSelectionLimit` on `SeatingChart`** now also fires at the event's own ticket limit, where
  the hold was refused before.
- **A second tap on a chosen seat in 3D** no longer drops it on `SeatingChart`. The seat stays and
  `onSeatRetap` is called, as on the map.

New:

- **A Season's date.** `SeasonPicker` takes `date` with `openOn: 'dates'`: the map opens on that
  date, given by its event key.
- **The first view.** `defaultBuyerView` on `SeatPicker` picks the map or 3D by the number of seats,
  for a floor plan left on "Automatic". `SeatingChart` takes `initialBuyerView`.
- **Why the view changed.** `onBuyerViewChange` on `SeatPicker` carries `reason`: `opening`,
  `buyer`, `host`, `failed` or `closed`.

What changes by itself:

- **One press holds one set of seats** at a very busy event. A second try after "503, try again"
  gets the hold the first one made.
- **Theatres and cinemas in 3D** have walls, a stage or a screen, and their own light. A floor
  plan whose organizer chose "Map only" offers no 3D.
- **3D opens sooner,** and the open level and stand go along between the map and 3D. A page that is
  reloaded opens in the view the buyer had switched to.
- **The seat card and the cart** are clearer. A price range counts only prices a seat on sale has.
- **The Control room speaks Hungarian.**

If your app also installs `@seatlayer/js` itself, move it to 1.7.9 as well.

## Upgrading to 1.7.8

No option or callback is new or removed. Check one thing in your own code: a `readOnly`
`SeatPicker` whose page relied on its "Sales are closed" words while the event is on sale. Those
words are gone there. A draft, paused or ended event keeps its own.

What changes by itself:

- **The waiting line at the opening.** From 1.7.3 to 1.7.7, a page that counted down to a sale
  with a waiting line stood still for the first minute after the opening. The line now moves from
  the first second.
- **Levels in the Control room.** On a chart with several levels, `SeatManager` has the buyers'
  level buttons and opens on the same view as the buyers' page.
- **A hold is extended once for one press.** When the answer to the "+5 min" button gets lost, the
  picker asks once more, and the hold is still extended only once.
- **A whole suite that is taken** says "Unavailable" on the buyer's map.

If your app also installs `@seatlayer/js` itself, move it to 1.7.8 as well.

## Upgrading to 1.7.7

Two options are new, and no option or callback is removed. Check three things in your own code:

- **Level names.** On a chart with several levels, the level buttons show the organizer's
  names, without codes. On a phone there is one level button. The view of all levels
  stacked marks each level by its name too: `floorLabelStyle` on `SeatingChart` now
  defaults to `'name'`. Pass `floorLabelStyle="number"` to keep the codes there.
- **Group discounts beside the map.** An event with a group discount shows one line for
  it ("4 or more tickets: 10% off"). Seat prices on the map stay the normal ones.
- **The booking fee of each ticket type.** The seat card names the fee of the type the
  buyer picks, and a fee can now be an amount, a percent or both.

New:

- **A discount code.** Pass `discountCode` to `SeatPicker` or `SeasonPicker`: the map says
  what the code gives, and checkout starts with it applied. It is read when the picker opens.
- **Seats kept back that look taken.** `unavailableObjectsPaint="taken"` on `SeatManager`
  paints the seats in `unavailableObjects` in the grey of a sold seat, not the yellow of a
  held one. It is read when the board opens.

What a buyer may now see:

- **Whole suites.** A section sold as one suite has one card and one line in the cart,
  with one price. A checkout line carries `suite` when its seat belongs to one.
- **The whole picker on a phone held sideways** in full screen, with its checkout button.
- **In 3D,** the 2D map no longer covers the ticket panel, and the wheelchair button keeps
  off the Map/3D switch.

If your app also installs `@seatlayer/js` itself, move it to 1.7.7 as well.

## Upgrading to 1.7.6

One option is new, and no option or callback is removed. Check two things in your own code:

- **A floor plan set to "Opens in: 3D"** in the Designer. `SeatPicker` and `SeasonPicker` now open in 3D for it.
  To keep the map first, pass `initialBuyerView="map"`. `SeatingChart` does not
  follow the floor plan: call its `setBuyerView`.
- **`SeatManager` with a token that lacks `event:view`.** The API refuses it live
  updates, and the session now ends after that one answer: the connection status is
  `ended`. Before, it asked again every 15 seconds. Call `retrySession()` once your
  token carries `event:view`.

New:

- **A view to open on.** Pass `initialBuyerView="venue3d"` (or `"map"`) to `SeatPicker`
  or `SeasonPicker`: the view the buyer sees first. It is read when the picker opens.

What a buyer may now see:

- **Colourblind-safe colours in 3D too.** The stands wear the colours the map shows.
- **A season's price that changed during checkout.** With SeatLayer's checkout, the
  card shows the new total and asks again before anything is taken.

If your app also installs `@seatlayer/js` itself, move it to 1.7.6 as well.

## Upgrading to 1.7.5

No picker option or callback is added or removed. Check one thing in your own
code, only if you use the organizer `SeatManager` with TypeScript:

- **`bookedValue` can be absent.** In the control-room snapshot, `bookedValue`
  and `revenue` are now optional, and `bookedValueStatus` can be `unavailable`.
  Check for `bookedValue` before you read `gross`. The seat counts are always
  there.

What a buyer may now see:

- **A new look in 3D.** Open-air venues have a lower sun and shade, and tall
  stands have a roof you see from below. Grass, courts, ice and tracks have
  their own surface. A chart with a brand colour shows it on the boards, the
  stand fronts and a theatre's curtain.
- **3D sooner.** Call `setBuyerView('venue3d')` on the picker's ref as soon as it
  is mounted, and the 3D scene is built while the map loads. Before, a call made
  before the chart had loaded did nothing.

If your app also installs `@seatlayer/js` itself, move it to 1.7.5 as well.

## Upgrading to 1.7.4

No option, callback or type is added or removed. Check one thing in your own
code:

- **A Season's single dates come back after a reload.** A buyer who holds
  seats on single dates and comes back from the payment page, or reloads, now
  finds those dates and seats in the cart, with the time that is left. The
  `onStatusChange` event with kind `held` then comes while the page loads. Before,
  the page opened on the packages with an empty cart. `initialOperationId` and
  `restoreOperation()` do the same for a hold on single dates.

What a buyer may now see, only on an event with a waiting line:

- **Nothing, until somebody has to wait.** No line and no turn clock while
  everybody can go in. They show when people start to wait, and go away when
  nobody waits any more.
- **The right number near the front.** The number of people ahead is exact for
  the first 160 in line. Behind them it is an estimate, as before. The first
  in line reads "You're next".
- **A page in line stays open.** It is no longer called expired after 30
  minutes without a touch.

On every picker, a screen reader no longer finds "Tickets for this event aren't
on sale yet." after sales have opened.

If your app also installs `@seatlayer/js` itself, move it to 1.7.4 as well.

## Upgrading to 1.7.3

No option, callback or type is added or removed. Check these three things in
your own code:

- **Count each sale once.** `SeatPicker`'s `onBooked` now also runs, after
  `onOrderConfirmed`, for a booking without a payment page. A page that
  counts sales in both counts a free booking twice.
- **`getGAAreas()` leaves out areas that are not for sale.** It listed them
  as available before.
- **`SeatingChart` hears that sales closed while the map is open.**
  `onSalesClosed` now comes when sales pause or close, not only after a
  refused hold. Sales may open again, and `onMapStateChange` comes then, so
  do not treat a close as final.

What a buyer may now see, where your app uses SeatLayer's own checkout card:

- **Codes and the booking fee.** "Have a code?" shows where a buyer can use
  one, and the booking fee has its own row.
- **A payment that was already started.** A buyer who comes back and changes
  the email or adds a code can continue that payment.
- **After a payment,** the card says what happened, also when a card was
  declined or the money is on its way back. The confirmation lists the seats,
  the PDF, the receipt and the ticket link.
- **One language.** The card speaks the picker's language on runs and Seasons
  too.

On every picker:

- **An area that is not for sale** reads "SOLD OUT" on the map and takes no
  tap.
- **After a free booking on the card,** the picker shows "You're all set".
- **Large text on a phone.** The event name, the ticket line and the map's
  buttons keep their room at 200%.

If your app also installs `@seatlayer/js` itself, move it to 1.7.3 as well.

## Upgrading to 1.7.2

Nothing needs a code change, and no option, callback or type is added or
removed. What a buyer may now see:

- **A run's date tab books with one tap.** On a run sold with flexible dates
  and the same seat, a tap on a free seat while a date tab is open puts it in
  the cart for that date, with no Choose dates card; a second tap takes it
  out. On All dates the card opens for every seat. For the first seat it
  ticks no date, and the dates the seat is not free on are greyed and named
  "Not available".
- **A held seat can be given back after Back to seats.** On a run or a
  Season, the held seat's ✕ and the Remove card show again when the buyer
  comes back from checkout.
- **A map rebuilt while it loads stays quiet.** A run's picker removed before
  its first load finished no longer reports a chart-load failure or draws an
  error panel into the next picker.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.7.2 as well.

## Upgrading to 1.7.1

Nothing needs a code change. The wrappers skip 1.7.0: 1.7.1 carries it, with
one fix. What a buyer may now see:

- **A big sale's waiting line.** Only on an event whose organiser turned
  big-sale on. The map's button shows the line ("Opens in …", "… ahead of
  you", "It's your turn"), and seats are held only during the buyer's turn.
  Every other event is unchanged.
- **Busy holds try again.** A hold answered "busy" is tried again by itself
  for up to 30 seconds, and the cart stays. Each try still reaches `onError`.
- **Hold caps and ticket limits in their own words.** A buyer at the event's
  hold cap, or at its per-buyer ticket limit, reads that limit instead of
  "seats were just taken".
- **The checkout card.** An unticked "Email me news and offers" where the
  organiser turned it on; "Use my email for every ticket" under Ticket
  holders; a line priced by an offer carries its name; totals add up in the
  currency's minor unit (19.99 + 12.50 is 32.49).
- **Runs and Seasons keep the buyer's hold through a reload**, and a hold the
  server still keeps is no longer released on the page.
- **New names, none removed.** The Season option `backToPackages` (off by
  default: Back from a package's map returns to the package cards),
  `ManageConflict` for `ManageApiError.conflicts`, `offerName` on each
  checkout hand-off line, and `ApiError.holdLimit` and `ApiError.remaining`.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.7.1 as well.

## Upgrading to 1.6.0

Nothing needs a code change. What a buyer may now see:

- **A Season opens on its packages.** One card per package, with its dates
  and its lowest price; one press goes to its seats. The new Season option
  `openOn: 'seats' | 'dates'` opens past the package cards, on a package's
  seats or on the single dates.
- **A paid order shows before the map.** A buyer back from paying sees the
  order's card at once, for single events, runs and Seasons. `render()` and
  `open()` finish when the card is up, and `onOrderConfirmed` still runs
  once.
- **Run and Season dates are live.** A seat another buyer takes turns grey in
  about half a second on a run's map and a Season's single dates.
- **A test-mode event opens by itself** when its sale starts, as a live-mode
  event already did.
- **More from `@seatlayer/core`.** Seven names are added
  (`formatFullMoney`, `chartColorHex`, `THEME_COLOR_FIELDS`,
  `CATEGORY_COLOR_FALLBACK`, `buyerCategoryColor`, `buyerTheme`,
  `withBuyerChartColors`). No name is removed.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.6.0 as well.

## Upgrading to 1.5.0

Nothing needs a code change. What a buyer may now see:

- **A run's map is one date's map.** A run that sells the same seat for every
  date opens as a single map, with its dates in a bar under the map's header,
  each marked Available, Selling fast or Sold out.
- **The seat card lists the dates.** A seat shows each date with its time, and
  the date the buyer came from starts ticked. A seat free on only some dates
  offers just those dates.
- **The cart and the payment card count what is held,** for example "1 seat ·
  2 dates", with each seat's dates and prices under it. The countdown and the
  dates are in the text colour, and nothing sits under the pay button.
- **Season types.** `origin_not_allowed` is deprecated: SeatLayer no longer
  sends it, and code that names it still compiles.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.5.0 as well.

## Upgrading to 1.4.0

Nothing needs a code change. What a buyer may now see:

- **A run's dates above its map.** A run that sells the same seat for every
  date shows its dates above the map, each marked Available, Selling fast or
  Sold out. Choosing a date shows that date's seats.
- **A Season's single dates too.** A Season that sells its dates as single
  tickets shows those dates above the map in the same way.
- **Hold times on SeatLayer's clock.** On a phone or computer whose clock is
  wrong, the map loads, and hold and offer countdowns count on SeatLayer's
  time.
- **Run and Season maps stay current.** Seats other buyers take show within
  seconds. A tab in the background pauses until it is shown again.
- **Back from the payment page.** The checkout card shows its form again,
  with what was typed.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.4.0 as well.

## Upgrading to 1.3.1

Nothing needs a code change. What a buyer may now see:

- **A run names its seats the way the map does.** A run's seat lists, date
  tabs, held lines and payment card show each seat as the map does ("A-7"),
  not by its stored label. A held line keeps a gap between the date's name
  and its seats.
- **Your page's heading and paragraph styles stay out of the picker.** A
  website's own styles for headings and paragraphs no longer change the text
  in the seat picker and checkout card; styles written for SeatLayer's class
  names still apply. Screen readers still find the same headings. If your
  page styled the widget by tag, for example `#seatlayer-chart h2`, write
  that rule for the class instead.
- **The checkout card shows the date and time before the venue,** so a long
  venue name never hides the show time.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.3.1 as well.

## Upgrading to 1.3.0

Nothing needs a code change. What a buyer may now see:

- **A hold that ran out** offers its still-free seats back with "Select
  them again": after the checkout card, at a handed-off checkout's
  deadline and after a reload. It is a new hold on free seats only; a seat
  another buyer took is never offered.
- **The event's per-order ticket cap.** The picker caps the selection at
  the event's cap and says "You can select up to N tickets for this
  order." A smaller cap of your own stays. `onSelectionLimit` reports the cap.
  A hold refused over a cap that changed after the page loaded resolves
  `holdSelection()` with the reason `too_many_tickets`, where it was
  `seats_taken`.
- **The checkout card's "Order" row** shows the order number, not the
  order id.
- **`ApiError`** has two new optional fields: `labels` (the seats an
  expired hold's refusal names) and `limit` (the per-order cap).
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.3.0 as well.

## Upgrading to 1.2.1

Nothing needs a code change. What a buyer may now see:

- **A Season or a run with one date** no longer says "the same seats for
  every date" or counts its one date ("all 1 performances", "All 1 dates
  included"). Those lines show as before from two dates on. The ⓘ in
  "Your seats" is hidden when it has no sentence.
- **`SeasonPicker`'s `onStatusChange`:** with one date to come, the pending
  status of a same-seat hold carries an empty `message`, where it said
  "Holding the same seats for every performance."
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.2.1 as well.

## Upgrading to 1.2.0

Nothing needs a code change, and nothing a buyer sees changes. The release
adds the focused seat's live point to `@seatlayer/js`, for the app SDKs that
draw their own seat card; this component does not use it.

- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.2.0 as well.

## Upgrading to 1.1.1

Nothing needs a code change.

- **`SeatManager` with `locale` shows the Control room.** With a language other
  than English, the board used to stay blank: a setting this component passes
  right after it starts drawing arrived while that language's words were still
  loading, and threw. The board now opens in that language, on the tool you
  asked for.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.1.1 as well.

## Upgrading to 1.1.0

Nothing needs a code change. What a buyer may now see:

- **A Season hold this buyer session may not read no longer stops the map.**
  With `initialOperationId` or `restoreOperation()`, an operation of another
  buyer session (for example after your token server minted a new one) or an
  unknown id now restores nothing: `restoreOperation()` resolves `null`, the
  error callback gets code `season_operation_not_found`, and the Season opens
  as if no id were given. Before, the map failed to load. The other session's
  hold is not released; it runs out on its own clock.
- **A second tap on a table in the cart asks first.** A whole or party table
  already in the cart now opens the Remove card a held table gets, as a single
  seat does: Remove takes it out, Cancel keeps it with its guest count. With
  `confirmSelection` off it goes at once, as a seat does. A card about a table
  rings every chair of it.
- **The seat card through a phone turn.** While a seat card is open, turning
  the phone keeps the seat's zoom and the seat on the map, and a card that
  stands over its seat stays whole on screen.
- **A standing area takes its category's colour** on the map, as its legend
  dot does.
- **New, opt-in: `locale`** on `SeatManager` (the Control room in `'fr'`,
  `'bg'`, `'de'`, `'es'` or `'tr'`) and on `EmbeddedDesigner` (the Designer and
  its loading and error screens). Changing it rebuilds the board or reopens the
  Designer. Without it, nothing changes.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.1.0 as well.

## Upgrading to 1.0.9

Nothing needs a code change. What a buyer may now see:

- **A restored Season hold comes back as the buyer's own.** With
  `initialOperationId` or `restoreOperation()`, the hold's seats and price types
  come back in the handoff, the held order and checkout pricing, and the map
  shows the seats as the buyer's own, with the cart, timer and Continue. This
  needs an API that names the hold's seats; with an older one, nothing changes.
  `release()` on such a hold now resolves when the release is refused (before,
  it rejected); the refusal still reaches the error callback.
- **Level codes only on a phone.** The picker's level column shows the codes
  (2 / 1 / G / All); each button keeps its full name for screen readers.
- **Map controls clear an app's bottom safe area** in the wide layout.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.9 as well.

## Upgrading to 1.0.8

Nothing needs a code change. New and optional:

- **18 more `SeatingChart` props reach the chart.** `theme`, `pricing`, `telemetry`, `languages`, `mapTheme`, `chrome`, `floorLabelStyle`, `enableSeatView`, `max3DSeats`, and the callbacks
  `onConnectionChange`, `onStatusChange`, `onSalesClosed`, `onViewChange`,
  `onMapStateChange`, `onSectionFocus`, `onSeatRetap`, `onSeatViewChange`,
  `onBuyerViewChange`. They type-checked before but did not reach the chart.

What a buyer may now see:

- **No false "just taken" after a standing-area hold.** Holding standing
  tickets while seats or tables were selected no longer reports those seats as
  taken by another buyer when the hold lands.
- **The top row mirrors on a right-to-left page** (the test-mode badge, the
  connection line and the Map/3D switch).
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.8 as well.

## Upgrading to 1.0.7

Nothing needs a code change. What a buyer may now see:

- **A connection line over the map** when the network drops ("You're offline", with "Your seats are still held." while a hold has time left), while the map catches up ("Updating…", then "Back online"), and when a press has no answer after 10 seconds.
- **"+" stays live on a wide map** until seat numbers show.
- **Screen readers** read the two ⓘ buttons and the display options button in the page's language.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.7 as well.

## Upgrading to 1.0.6

Nothing needs a code change. What a buyer may now see:

- **A seat selected from your code on another level** is in the cart at once, without the buyer opening that level first.
- **On a phone, a venue with levels** uses the full width of the map, and the level buttons never cover seats.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.6 as well.

## Upgrading to 1.0.5

Nothing needs a code change. What a buyer may now see:

- **Standing areas after a theme or language change** keep their live count, for example "48 left". They showed the area's capacity until the next sale.
- **A pressed seat card** that would stand under the edge of the window is scrolled into view.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.5 as well.

## Upgrading to 1.0.4

Nothing needs a code change. What a buyer may now see:

- **Runs sold date by date, and Season tickets by date:** the map says "Sold out" only when no seat can be booked on any date. On a Season's single dates a seat free on some of the chosen dates is half-coloured too. Its card lists only dates that were checked, and the button names the price, for example "Book 1 date · €23".
- **A hold that gets no answer** ends after 40 seconds with "Check your connection and try again." The seats stay picked, and on an event or a Season the next press gets the hold the server may have made. A server error no longer says that the seats were taken. `onError` can now come 40 seconds after a hold was sent, with an `AbortError`.
- **Phone held sideways:** the top of the seat card (section, row, seat and price) is no longer cut.
- **Show whole venue, levels and sections** while a seat card is open show the map. It could stand empty.
- **The Seats button** lands where a seat can be pressed.
- **Test mode:** the badge says "Test mode" and nothing more.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.4 as well.

## Upgrading to 1.0.3

Nothing needs a code change. What a buyer may now see:

- **Standing areas:** the Areas row and an open number box follow live sales, as the map does. A choice larger than what is left is lowered to it.
- **All levels view:** names placed by hand and rows drawn on a curve stay with their level, and a level's code sits in the middle of its ring.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.3 as well.

## Upgrading to 1.0.2

Nothing needs a code change. What a buyer or an organizer may now see:

- **Moving the map over a standing area** no longer opens its number. A tap still does.
- **Standing areas, live:** on a page with a publishable key or a buyer token, the number left follows live sales.
- **Whole map:** the outermost seats are drawn whole. The right column and the last row could lose a slice.
- **Control room, standing areas:** Block and Reserve pick a standing area and how many of its places. Find blocked and Release give back some of them. `block()` takes a standing area's labels.
- **Control room, tables:** a table sold as one counts as 1 table, by its name, in Block, Reserve, the live line and Live activity.
- **Control room on a phone:** at its lowest the sheet is one line.
- **Season, in other languages:** the line a screen reader says about free seats is in the buyer's language.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.2 as well.

## Upgrading to 1.0.1

Nothing needs a code change. What a buyer may now see:

- **No "Sold out" over a buyer's own seats:** a buyer who holds the last places keeps their map, also after a reload. Anyone else still sees the sold-out cover.
- **White text on mid-tone accents:** text on the accent is the chart's own ink where it reads at 3:1, else white where white reads at 3:1, else near-black. `theme.accentInk` is taken as it is. The "Select them again" button and the immersive view follow the same rule.
- **In the buyer's language:** the price filter in the side panel follows the event's language, and the payment card counts seats with the language's own plural.
- **A chair sold on its own at a table** reads "Table", not "Row", on the payment card and in the 3D view.
- **Standing tickets read the area's name**, in the phone cart, in the picker's messages and in the Control room's search.
- **Control room, whole and flexible tables:** Block, Reserve, Undo, Release, put-back times, saved selections, ticket types and channels now work on them. Picking one chair picks its table, and every count is in seats.
- **Run and Season pages need https, or localhost when you test:** on a plain `http://` address a browser has no `crypto.randomUUID`, and a hold can't start.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.1 as well.

## Upgrading to 1.0.0

Nothing needs a code change. What a buyer may now see:

- **One seat card for a run and a Season:** on a run, a seat opens a card with the run's dates. The buyer ticks dates, and the button counts and totals them, with the booking fee once per seat. On a Season's pass map that sells single dates, a free seat's card lists the open dates.
- **The cart's levels:** on a chart with two or more levels, each level button counts its cart lines, a cart line names its level, and a tap on it opens that level.
- **The Held clock in the map's toolbar row** when the host hides the title row.
- **A Season or run hold stays live** when the buyer comes back to the tab.
- **The Season picker's status line and the 3D seat card's profile chip in the buyer's language.** The `season.status` event's `message` follows the page's language too: decide on `kind`, never on `message`.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 1.0.0 as well.

## Upgrading to 0.119.1

Nothing needs a code change. What a buyer may now see:

- **Calmer seat cards and right panel:** each card sits on the panel's own background with a hairline, the tier's colour is a small dot beside the ticket type, and a held card says "Held" under its price. On a computer the panel's spacing and controls are on one scale.
- **On a phone, the cart row's fee words lead its second line:** line 1 is the count and the total, and line 2 starts with "includes booking fee · " before the seats.
- **The map's Test mode chip in full screen:** with `host.testChip: false`, the chip shows again while the map is in full screen, where the host's own bar is off the screen.
- **A stylesheet that targets `.sl-chip-dot` or `.sl-ticket-state svg`** no longer matches anything: those elements are gone.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.119.1 as well.

## Upgrading to 0.119.0

Nothing needs a code change. What a buyer may now see:

- **The booking fee in the Season picker's price lines**, when the organiser set one: "includes £1.50 booking fee" under a date's from-price and a pass chip's price, the ticked single dates' fees added up, and on the pass's map the strip's "· includes £2 booking fee" and one line in the prices panel.
- **No Best Available card on single dates:** their hold is the run's, which has no Best Available.
- **The checkout confirmation in plain words:** "We’ve emailed your tickets."
- **New in `@seatlayer/js`:** `SeasonPicker.datesCodeCall()`, a code function for held single dates, for a page that draws its own checkout card. `SeasonPickerHandle` doesn't expose it yet; use `@seatlayer/js` for it.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.119.0 as well.

## Upgrading to 0.118.2

Nothing needs a code change. What a buyer may now see:

- **`initialReads` when the API doesn't answer:** a read your page started through `PubApi` that failed after `PubApi`'s own resends now fails in the picker at once, so the buyer gets the panel and its Try again without waiting through the same resends a second time. A read your page made with a single `fetch` is still read again. Nothing else changes.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.118.2 as well.

## Upgrading to 0.118.1

Nothing needs a code change. What a buyer may now see:

- **Season date lists in the buyer's language:** the language's own separator, the month said once where the language puts it, and the weekday where the language says it before the day ("Wed Aug 4, Thu 5, Sun 8" in US English, "Wed 4, Thu 5, Sun 8 Aug" in British English).
- **A Season range in one year** says the year once ("1 Feb to 8 Feb 2027"). A range never breaks inside a date.
- **An event free throughout** names its categories on the price rail and in the panel ("Floor", "Balcony"), not "Free" for each.
- **An invite-only event** says "Invited guests only" once: the head pill goes while the phone's cart row or the computer's tray card says it.
- **New, opt-in, on `SeatPicker` and `SeasonPicker`** (both pass every option through):
  - `host: { testChip: false }` on `SeatPicker`, or `testChip={false}` on `SeasonPicker`: hides the map's Test mode chip on a test event, for a page that says test mode itself.
  - `telemetry={false}`: the page sends SeatLayer no load or error reports. `SeatingChart` takes it in the next patch.
  - `theme.modeMap`: the map ground a `theme.mode` paints, per side, for a page whose own ground differs.
  - `initialReads` on `SeatPicker`: the picker's first chart, seat and availability reads, answered from ones your page already started with the buyer's session.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.118.1 as well.

## Upgrading to 0.118.0

Nothing needs a code change. What a buyer may now see, in the Season picker unless named:

- **Step 1 in the buyer's language** from its first frame, not only once the map loads. An Arabic step 1 is right to left from the start.
- **"Change package?"**: Escape keeps the seats, as "Keep my seats" does, and Tab stays inside the prompt.
- **A package card that failed to load** can be pressed again, and the package that was on screen comes back chosen.
- **Single dates' times** on a 12-hour clock read "7:30 PM" (was "07:30 PM"). With `theme.mode`, a dark picker's date ticks are dark.
- **The phone cart names a table once** ("FLEX-8", was "FLEX-8-FLEX-8"), in every picker.
- **If you pay single dates yourself (`singleDates`):** a handoff that carries `dates` now has `planActivationId: ''`, because the hold is the run's. Read `handoff.dates` as before.
- **New, opt-in: `followOpening`.** The Season picker opens on what the Season's page opens with: the map, the passes, or its dates first with the passes as set chips (where single dates are offered; otherwise the passes). Off by default: every Season opens on the package step, as before.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.118.0 as well.

## Upgrading to 0.117.3

Nothing needs a code change, and no type, prop or string changed. What a buyer may now see, **on a phone only** (the picker's narrow layout, under 640 px wide; a computer is unchanged):

- **The cart is one row** (64 px): an arrow, the count and total over the chosen seats, and the main button on the right. It was a round handle over the map, a count line and a full-width button. A tap on the row opens the ticket list; a swipe on it climbs or drops one step, as before.
- **If your CSS or tests query the old handle:** `.sl-sheet-head` and `.sl-sheet-toggle` no longer exist; use `.sl-foot .sl-cart-chev` (same labels and `aria-expanded`). Read the count and total with `[data-ref=count]` and `[data-ref=total]`, not `.sl-total > span` / `> b`.
- **`host.foldedLine`** shows as the row's second line while nothing is chosen, instead of floating over the map.
- **The Test mode chip** sits in the map's top row, as on a computer.
- **A closed, invite-only or read-only picker** shows its words in the row and no dead button.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.117.3 as well.

## Upgrading to 0.117.2

Nothing needs a code change. What a buyer may now see:

- **Prices of exactly 0 read "Free"** in the seat card, the map's hover card and loupe, the screen-reader line and the map's zone labels (a zone with any paid place still reads "From <price>"). A range starting at 0 reads "Free–€20", as the price list does. A paid price and your own `pricing.formatter` are unchanged.
- **The screen-reader line for a focused seat** names its block, row and seat, as the cart does.
- **With the `host` option:** what it draws (the head, the folded line, the given-seat cards) loads as a separate chunk on first render; the picker waits for it (at most 4 s), so `hostHead()` is ready once it has rendered, as before. `host.categories` also limits the "Find seats together" card. If that chunk cannot load, `onError` hears `host_parts_unavailable` and the picker keeps working without those parts.
- **New, opt-in:** `host.closedNotice: false` (a closed or read-only picker stops saying sales are closed) and `host.titleRow: false` (hides the logo and event name under your own bar).
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.117.2 as well.

## Upgrading to 0.117.1

Nothing needs a code change, and no type or prop changed. What a buyer may now see:

- **A Season's ✕ on a held seat:** where the server supports it, the seat is given back from the same hold, which keeps its expiry. Your `onHoldChange` sees the same operation with fewer seats instead of `null` and a new one.
- **A page with `theme.mode`:** a chart whose map ground the organiser chose keeps it; template charts follow the page as before.
- **Seats already the buyer's (`host.givenSeats`):** they wear the buyer's own colour on the map.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.117.1 as well.

## Upgrading to 0.117.0

Nothing needs a code change. What a buyer may now see:

- **A free event's cart:** an amount of exactly 0 in the cart (the total, a ticket card, a standing-area line, the seat card and the table dialog) reads "Free" instead of "$0", as the price list already did. A page with its own `pricing.formatter` keeps its own words for 0.
- **A dark page with a very dark brand colour:** the main buttons (the cart button, "Find best seats", a Season's "Choose seats") turn to stay visible: the colour's ink fills them and the colour becomes their text. Light pages and pages with no `theme.mode` are unchanged.
- **New, opt-in:** `<SeatPicker host={…}>` (the picker's `host` option: a head element, a folded phone line, button words, `onPress` before any hold, read-only cards for seats already the buyer's, the categories listed, `findTogether: false`), with `hostHead()` and `setHost(patch)` on the ref. `<SeasonPicker singleDates>` and `startDatesCheckout()` on its ref, for a page with its own session or checkout.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.117.0 as well.

## Upgrading to 0.116.2

Nothing needs a code change, and no type or prop changed. What a buyer sees is unchanged: this release adds single dates for Season pages that supply their own session or checkout (the `singleDates` option of `@seatlayer/js`), which is off unless a page asks for it.

- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.116.2 as well.

## Upgrading to 0.116.1

Nothing needs a code change, and no type or prop changed. What a buyer may now see:

- **Season ✕ on a held seat:** Continue is disabled while the ✕ runs, instead
  of ignoring the press.
- **Season single dates:** a price whose top is not known reads "from €25" in
  the price list.
- **The map toolbar:** on a map about 500 px wide, Zones / Sections / Seats
  takes its own row instead of sitting under Map / 3D.
- **Test mode:** the "Test mode" chip never covers seats. On a phone it sits in
  the head of the sheet.
- **A Season with `theme.mode`:** its first step follows the mode, as its map
  already did. Without a mode, nothing changes.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.116.1 as well.

## Upgrading to 0.116.0

Nothing needs a code change, and no type or prop changed. What a buyer may now see:

- **A held Season seat has a ✕.** Removing one seat from a Season hold lets the
  whole hold go and holds the seats kept again as one new hold, so your
  `onHoldChange` sees `null` and then a hold with a new operation id. The last
  seat's ✕ simply releases it. There is no ✕ where your selection rules
  (`numberOfPlacesToSelect`, `selectionValidators`) would refuse the seats
  kept, nor while sales are closed.
- **Season single dates**, only on a Season the organizer sells by date as
  well, with SeatLayer's own checkout, on a page that mints its own session:
  step 1 offers "Single dates" beside the passes, and the buyer books the same
  seat on the dates they tick, each at its own price, in one checkout.
  Everywhere else nothing changes.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.116.0 as well.

## Upgrading to 0.115.0

Nothing needs a code change, and no type or prop changed. What a buyer may now see:

- **A Season map shows the package price.** The map's hover card, its
  screen-reader line and the price legend show the price of the package being
  bought, not one date's ticket price. If a category has no package price, the
  map shows no price rather than a wrong one.
- **A Season hold that runs out says so on screen**, above the map, in one
  sentence. On a phone the step line no longer shows a step number, and a
  Season of several dates no longer shows only its first date in the map's
  header.
- **With `webMcp` on**, the browser tools load from one more small file, so
  they register a moment later. If you serve your own copy of the CDN files,
  copy `seatlayer-webmcp.mjs` beside `seatlayer.js`. Without it, the tools are
  not registered (a console warning says why) and the picker works as usual.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.115.0 as well.

## Upgrading to 0.114.0

No existing type or prop changed. Two additions, and what a buyer may now see.

New on `SeasonPicker`:
- `tryRelease(releaseActionId)` on the `SeasonPicker` ref resolves `true` when the seats were
  let go and `false` when nothing was held or the server kept them. It never
  rejects for a failed release; `release()` stays as it was.
- a `releaseHoldOnDestroy` prop (default `false`). When true, unmounting releases a hold the buyer left
  unfinished. A hold that was continued, handed off, restored, booked or kept
  is never released. It is off by default because hosts that rebuild the
  picker, or hand the hold to their own checkout, rely on the hold surviving.

What changes without asking for it:
- **A short server stall heals on its own in more places.** A read of the map,
  its availability or an order's status that meets a `503` with
  `retryable: true` is sent again (at most three times, 2, 4 and 8 seconds
  apart, at least the server's `Retry-After`), so it may resolve up to about
  14 seconds later instead of failing at once. A busy Season is tried again
  for up to 7 seconds before its error. Writes are never resent.
- **A Season release says what really happened.** A release the server refuses
  no longer announces that the seats were released, and the buyer stays on the
  map. A release that ends booked or expired reports once through `onError`.
  When the picker had to send the release itself, `release()` then rejects
  with that error (`SeasonApiError`, code `season_already_booked` or
  `hold_not_active`) where it used to resolve; `tryRelease()` answers `false`.
- **A `release()` just before the picker unmounts now reaches the server.**
  Before, it could be dropped unsent.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.114.0 as well.

## Upgrading to 0.113.0

Nothing needs a code change, and no type changed. What a buyer sees:

- **A short server stall heals on its own.** A hold, release or resume that
  gets no answer is sent again (at most three tries, seven seconds of waiting),
  and the map's first load tries again for up to about 30 seconds while the
  picker says it is taking longer. A real outage still ends on the same panel
  and Try again button, only later.
- **"Check your connection and try again."** A hold or best-available that
  still gets no answer says this and keeps the selection, where it used to say
  the seats were taken.
- **One version of the SDK.** If your app also installs `@seatlayer/js`
  itself, move it to 0.113.0 as well.

## Upgrading to 0.112.0

Nothing needs a code change. Four things to know:

- **`SeatingChart` now honours `enable3D`, `enable3DCrowd` and
  `touchNavigation3D`.** Before 0.112.0 it ignored them. If your page already
  passes one, it takes effect when you upgrade: `enable3D={false}` hides the 3D
  view, `enable3DCrowd={false}` leaves standing areas an empty floor in 3D, and
  `touchNavigation3D="classic"` keeps the earlier touch gestures. Unset, `true`
  and `"map"` change nothing. `SeatPicker` and `SeasonPicker` already honoured
  all three.
- **Changing one of the three after mount rebuilds the chart.** A page that
  drives `enable3D` from state, for example from the screen width, now remounts
  the chart each time the value changes, as a change of `event` or `locale`
  does. Set it once where you can.
- **Types.** `SeatPickerHandle` gains a required `markBooked`, and
  `SeatManagerHandle` gains required `setMarkedObjects`, `setClosedObjects` and
  `setChannelSeats`. Code that builds its own object of these types, such as a
  test double, must add them. Use through a ref is unaffected.
- **One version of the SDK.** `@seatlayer/js` and `@seatlayer/core` are
  dependencies of this package, pinned to the same version. If your app also
  installs `@seatlayer/js` itself, move it to 0.112.0 as well; an older direct
  install leaves two copies of the SDK in your bundle.
