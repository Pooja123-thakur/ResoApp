# Event booking platform: Batch 1 audit

Checked December 16, 2026. Covers catering, banquets, ballroom and décor.
The questions for the restaurant are in `event-approvals.md`.

## 1. Findings that change the plan

1. **The site has no server.** It is static HTML, CSS and JavaScript. There is no database, login, payment connection, email sending or booking calendar. Live availability, payments, accounts and the admin area all need one.
2. **The draft hall rates are far below the restaurant's published ones.** The venue's Eventective listing gives flat rentals 2.7 to 3.3 times higher (section 3).
3. **Several draft add-ons are already included in published rentals.** Charging for buffet setup, food warmers, plates or cleaning would contradict the restaurant's own pages.
4. **The official catering form offers pickup only, for 25 people or more.** Delivery, setup and serving staff at other venues are not published services.
5. **The restaurant sends guests to outside décor vendors.** Only one décor package is published as its own. Who supplies a wider décor catalogue is an open question.

## 2. Verified facts

Sources: [E] royalindiany.com/event-space, [B] royalindiany.com/ballroom-packages, [D] royalindiany.com/menus (the Decor Packages page), [C] the catering form at tmt.spotapps.co/catering, [P] the party form at tmt.spotapps.co/private-parties, [H] the homepage holiday banner image, [V] the Eventective venue listing.

[V] is not the restaurant's own site, and the listing does not say who maintains it. Treat its figures as published but not yet confirmed.

### Halls

| | Royal Cellar | Skylark Hall 2 | Galaxy Hall 1 | Both halls |
| --- | --- | --- | --- | --- |
| Capacity on the official site [E] | about 100 | about 200 | about 200 | about 400 |
| Capacity on the listing [V] | 110 (also "100–125") | 225 | 250 | 300–400 |
| Flat rental [V] | $2,000 | $4,000 | $4,500 | $10,000 |
| Listed features [E] | Smaller private events | Private entrance, stage, dance floor, private bar area, buffet setup, flexible seating | Stage, dance floor, flexible layouts, buffet setup, outside catering options | Large receptions and fundraisers |

Until the restaurant confirms otherwise, use the lower capacities from the official site.

Other published figures:

- Venue with food from $60 per person [V]. Rental only "from $30 per person" [V], which does not match the flat rentals on the same page.
- Bridal Brunch Cellar Open Bar: $3,500, up to 55 guests [V].
- Conferences and business meetings, both halls: $2,500 [V].
- Open bar per person, per hour: Beer & Wine $10, Premium $15, Royal Premium $25. Two-hour minimum [B].

### Included, outside food and access

- Ballroom package includes round tables, chairs, white linens, colored napkins, plates, silverware, glassware, serving utensils, buffet setup, buffet warmers, soft drinks, ice, setup and cleanup [B]. Waitstaff, bar staff and buffet staff are "ask during your venue tour" [B].
- Rentals include chairs, linens, stage, dance floor, buffet setup, setup and cleanup [V].
- Guests may "bring your own food" [P]. Outside catering, alcohol, DJs and decorators are welcome [V]. The availability form lists Outside Caterer and BYOB [E]. No fee is mentioned.
- A signed agreement and a deposit are required. The amount is not published [V].
- The venue is described as fully wheelchair accessible, with valet parking [V].

### Catering

- Half pan feeds 20–35. Full pan feeds 60 or more. Prices are by inquiry [C].
- The form starts at 25 people, and its only service type is Pick-up [C].
- Special Holiday Catering Package: $600, serves 20. Butter chicken, goat curry, paneer makhani, chana masala, dal makhani, rice, garlic naan, butter naan [H]. No end date or portion sizes. Seven of the eight items match dishes in the site's menu; plain rice does not.

### Décor

- Royal Décor Package: LED lighting, draping in any color, two throne chairs, stage setup, stage skirt, branch centerpieces, table runners, white flower arrangement, flower centerpiece, backdrop [D]. No price.
- The event page names outside vendors for balloons, mandaps, event décor, DJs and entertainment [E].

## 3. Where the brief and the published information disagree

| Item | Brief's draft | Published | Recommendation |
| --- | --- | --- | --- |
| Royal Cellar rental | $599 | $2,000 [V] | Use the published rate as the draft |
| Galaxy Hall 1 rental | $1,499 | $4,500 [V] | Use the published rate as the draft |
| Skylark Hall 2 rental | $1,499 | $4,000 [V] | Use the published rate as the draft |
| Both halls rental | $2,999 | $10,000 [V] | Use the published rate as the draft |
| Celebrate Your Way, 30 guests, with venue | $799 | Cellar alone is $2,000 [V] | Reprice, or confirm as a short-slot or weekday deal |
| Royal Birthday Feast, 30 guests | $1,299 ($43 each) | From $60 each with food [V] | Reprice. 30 × $60 is $1,800 |
| Maharaja Birthday, 30 guests, with décor | $1,799 ($60 each) | From $60 each before décor [V] | Reprice |
| Imperial Birthday, 50 guests, with décor and DJ | $2,999 ($60 each) | From $60 each before décor and DJ [V] | Reprice |
| Buffet setup $99, warmers $75, plates $3 each, cleaning | Add-ons | Included with the ballroom package [B]; setup and cleanup included with rentals [V] | Charge only where a product does not include them |
| Outside-food fee, $149–$599 | Extra | "Welcome", no fee mentioned [V] | Leave at $0 until the restaurant sets a fee |
| Rental length | 3 or 4 hours | Two-hour minimum [B] | The restaurant must state the hours each rental covers |
| Catering delivery | Offered | Pick-up is the only option [C] | Keep delivery switched off until approved |

## 4. What the current site needs corrected

Update, December 16, 2026: the first three rows are corrected in the project files. Hall estimates use the published flat rentals, the six-hour claim is gone, and the unapproved deposits and refund windows are removed from the existing pages. The new preview screens show sample deposits, refund dates and delivery fees, labelled as samples.

As found during the audit:

| Where | Problem |
| --- | --- |
| Homepage offer, banquet plans and the planner estimate | Use $30 per guest. For 200 guests in Galaxy Hall that shows $6,000, but the listed flat rental is $4,500. For 30 guests in the Cellar it shows $900, against $2,000. |
| `restaurant-services.js`, banquet facts | Says the listing describes a "six-hour standard rental". The listing no longer states any rental length. |
| `restaurant-plans.js`, deposits | $100 to $500 deposits and the 7-day and 30-day refund windows are earlier proposals, shown publicly without approval. The brief's initial payments ($99 to $299) are a second, different set. |
| `restaurant-data.js`, holiday catering | Says "ask about" the package. The price, dishes and serving count are published. |
| Catering page and agent | Offer a delivery request. The official form lists pickup only. |
| Royal Premium bar | Leaves out Grey Goose and Woodford Reserve, which the restaurant lists. |
| Guest messages and the deposit section | Say the Palace confirms first and the guest pays later. This reverses under instant booking. |

## 5. Existing code

| Part | Use in the new platform |
| --- | --- |
| `restaurant-services.js`, the four service pages | Becomes the four store pages. The layout and gallery stay. |
| `restaurant-planner.js`, the chat agents | Keeps reading dates, guests and halls from typed text. It fills the same event cart as the step-by-step builder and stops being the only route to a price. |
| `event-plan` saved on the device | Becomes the saved celebration plan, then moves to the customer's account. |
| `restaurant-core.js`, money, time zone and hours | Reused. Prices are already stored in whole cents. |
| `restaurant-core.js`, restaurant bag | Stays separate from the event cart. |
| `restaurant-admin.html` | Cannot be used as the admin area. It has no login and saves only in one browser. |
| `restaurant-data.js` menu, 91 dishes | Source for catering dishes. Catering prices are entered separately and never calculated from menu prices. |
| `restaurant-sample-menu.js` | Must never enter the catering catalogue. |
| Clover ordering link | Stays for restaurant food. |

Gaps in the menu data for catering: 10 of 91 dishes are marked vegetarian, none has a spice level, 57 have no description, and 5 have their own real photo. The Royal Cellar has no photo.

## 6. Recommended build

- **Server:** one small Node.js service that serves the current pages and an `/api`. All prices, offers, availability and permissions are decided there.
- **Database:** SQLite, in one file. It suits a single venue, needs no separate installation, and can lock a time slot inside one transaction so two guests cannot book it. Moving to PostgreSQL later is possible if the restaurant adds locations.
- **Payments:** Clover is the restaurant's existing provider, so it comes first. Its support for deposits, refunds and payment notifications has not been checked yet. A test provider stands in until the restaurant supplies Clover test credentials.
- **Catalogue states:** draft, approved, published, unavailable, seasonal, archived. The public site reads published items only. Publishing needs a named approver.
- **Linked halls:** Galaxy and Skylark are two physical rooms. "Both halls" is a product that reserves the two rooms. Booking either one then blocks the combined hall, and the reverse.
- **Money types kept apart:** payment, booking credit, refundable security deposit, discount, refund and reward points each have their own ledger entry type.
- **Design:** keep the current wine and gold theme, logo scrollwork and photography. The brief's five colors are close to it and can be matched exactly. Its "Mughal-inspired architectural elements" conflict with the earlier decision to remove arches and drawn shapes, so they are left out.

### If a price is missing

A product without an approved price stays hidden from customers. Staff can see it in a preview marked "Draft price". The site never shows a guessed amount as payable.

## 7. Not stated in any source

Rental hours, weekday, weekend and holiday rates, guest minimums, overtime, setup access, capacity by layout, tray prices, per-person catering menus, staff rates, kitchen access, vendor insurance, alcohol rules, security, tax treatment, service charges, deposit amounts, cancellation and refund terms, delivery area and fees, notice periods, and all décor prices.
