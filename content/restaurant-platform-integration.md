- My Profile
- My Orders
- Track Order
- Saved Addresses
- Favorites
- Sign Out# Restaurant platform integration

Serve this directory over HTTP and open `index.html`. The existing Royal India Palace storefront remains the homepage. `restaurant.html?view=locations` is the location finder. Other views include `menu`, `bag`, `catering`, `banquets`, `reservations`, `offers`, `about`, `contact`, `help` and `careers`.

Open `restaurant-admin.html` to edit a browser-local draft. The **Open storefront preview** link carries the draft through the homepage and service views. The sample Dallas location is for testing and is only available in that preview. Public and preview carts and branch selections have separate storage keys. The public configuration lives in `restaurant-data.js`.

## Public data

The [restaurant website](https://royalindiany.com/), [published menu](https://royalindiany.com/food-menu), [venue listings](https://royalindiany.com/event-space), and [calendar](https://royalindiany.com/events) supplied the Richmond Hill location, menu, venue capacities, and dated public events. Clover handles live ordering, the restaurant's phone number handles table reservations, and the official catering inquiry remains available.

- `branches` defines public address, phone, locale, ISO currency, IANA timezone and service links. `hours` contains seven arrays of `[open, close]` pairs starting Sunday. Use `24:00` for midnight or an earlier closing time for an overnight interval. A matching `specialHours` date overrides the day including overnight carry-in. An empty array is a closure. Missing schedules are unavailable.
- `serviceHours` accepts the same `hours` and `specialHours` schema under a service key such as `pickup` or `delivery`. Store operating hours alone do not establish order or delivery availability.
- `menuOverrides` is keyed by stable dish ID. Prices use minor currency units. `available: false` removes a dish from that branch. Optional modifiers have `id`, `label`, and `price`. Missing ingredients, nutrition, and allergens need explicit unavailable states. Featured ordering is editorial unless a verified completed-order count and measurement period are supplied.
- `announcements`, `themes`, and `offers` can target a branch and use branch-local `start` and `end` values in `YYYY-MM-DDTHH:mm` format. End is exclusive. The manual theme takes precedence, then the highest-priority active scheduled theme, then the branch/default styling. Status remains independent. Public events use an ISO date.
- `sections` and `excludedSections` order and hide the configurable homepage sections. `detailStyle` controls the menu page's detail dialog. The newsletter card opens the hosted signup page configured in `newsletterUrl`. The app download badges use `app.appleUrl` and `app.androidUrl`.

## Production endpoints

All write operations must validate inputs on the server. The public storefront may cache a published snapshot by tenant, branch and configuration version.

| Method and route | Request and response |
| --- | --- |
| `GET /v1/storefront` | Resolve the tenant from a verified hostname or public slug. Return the published configuration and its revision. Exclude private phone numbers, internal IDs used for authorization, draft configuration and customer records. |
| `GET /v1/branches/:id/menu` | Return published categories, branch-effective items, minor-unit prices and currency, options, item availability, supported dietary metadata and menu revision. |
| `POST /v1/branches/:id/cart/quote` | Accept dish IDs, quantities, option IDs, fulfillment mode/time, delivery zone or address when necessary, and promotion code. Recalculate prices, availability, taxes, fees, and totals on the server. Return quote ID, expiration and item-level validation issues. |
| `POST /v1/branches/:id/checkout` | Accept quote ID and an idempotency key. Return an authenticated provider checkout URL or initialized order reference. Treat orders as confirmed only after verified provider callbacks. |
| `POST /v1/branches/:id/inquiries` | Accept an explicit type of `catering`, `banquet`, `venue-tour`, `table-reservation`, or `contact`, with consent, contact details, branch and relevant event data. Return reference and `submitted` after persistence. Deduplicate by idempotency key and notify authorized staff. |
| `GET /v1/branches/:id/availability` | Use scoped venue, service, date, duration and party size parameters. Return source, available slots, and freshness. Return unavailable when an authoritative calendar cannot be reached. |
| `PATCH /v1/admin/configuration` and `POST /v1/admin/publish` | Authenticate and scope each request to a tenant and authorized branches. Require a revision precondition. Validate public assets, dates, identifiers, ownership and publication rules. Persist drafts, track changes and publish atomically. |
| `PATCH /v1/admin/inquiries/:reference` | Restrict to authorized staff. Move inquiries through submitted, reviewing, quoted, accepted and confirmed states. Confirming a venue booking must check and lock the relevant time range in the same transaction. |
| `POST /v1/help/messages` | Optional grounded assistant service. Scope retrieval to published tenant and branch data. Return references, safe fallback and a human escalation option. Store any model credentials server-side. |

Use a production identity provider or server-managed sessions. Enforce tenant identifiers in server-side queries and row-level authorization, including on caches, media, webhooks, search, drafts and reporting. Scope roles for platform administrators, tenant owners, branch managers and content editors. Test that cross-tenant object references, role escalation, and draft access are denied. Browser storage is used here for preference and demonstration state and has no authorization role.

## Integration boundaries

- The preview bag does not transfer items to Clover or charge a payment. Tax, fees, delivery, promo validation and customer accounts depend on provider integration.
- Catering and banquet forms prepare an email draft or phone handoff. Reservations prepare details for a call. No inquiry, booking, quote, or payment is recorded by the storefront.
- Maps use real address and directions links, with a Google Maps embed guests can load for each location. The finder can sort by distance after permission when coordinates are supplied. A shared interactive multi-pin map needs an approved provider or configured tiles and coordinates.
- The contact strip displays WhatsApp and AI Chat icons. They become links when the location's `whatsapp` number and the site's `chatbotUrl` are configured. Help is a guided information tool.
- Gift Cards opens the branch's `giftCardUrl` when configured and otherwise directs guests to the restaurant for availability.
- The local configuration editor cannot publish to a server or authenticate staff. Production tenant isolation must be verified once live integrations are installed.

## Local verification

Run `node --test tests/restaurant-core.test.cjs`. The tests cover New York timezone and daylight saving, split and overnight schedules, holiday closures, promotion windows, cart quantities and modifiers, verified popularity, and public/preview branch and bag separation.

## Header ordering configuration

The Order Online chooser reuses the previously selected branch and hands off to that branch’s hosted ordering URL. It does not open or transfer the preview bag. The handoff sends no undocumented query parameters. Clover manages address and pickup timing, its menu and cart, payment, and order confirmation.

- Add `ordering.delivery.enabled` and `ordering.pickup.enabled` at the restaurant or branch level. Methods inherit the branch's `orderUrl` unless a verified method-specific `url` is configured. A branch may override the restaurant defaults.
- Set `ordering.paused` or `ordering.pausedUntil` on the restaurant, branch, or individual method. Use an ISO timestamp with an offset for a dated pause. When `serviceHours` are configured and that service is closed, its method is hidden unless `allowScheduled` is enabled for that method.
- An optional list of `ordering.delivery.postalCodes` enables a local coverage check. The provider remains responsible for the exact address and current availability. Without coverage data, the chooser sends customers directly to the provider for delivery details.
- Set `accountUrl` and `trackingUrl` only to verified provider links. Without a tracking link, Track Order offers confirmation-link guidance and contact options. A branch can set `trackingEnabled: false` to hide it.
- An authenticated account integration can supply `window.RestaurantCustomer` with `tenantId`, `authenticated`, `firstName`, authorized URLs in `links.profile`, `links.orders`, `links.favorites`, `links.addresses`, an optional `links.tracking`, and a `signOut()` callback. Dispatch `restaurant:customer` on `document` when the session changes. The provider must authenticate the user and authorize every account route. The storefront does not authenticate customers based on the JavaScript object.
