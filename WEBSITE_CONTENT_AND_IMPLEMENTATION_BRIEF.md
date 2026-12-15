# Royal India Palace website content and implementation brief

## Instructions for the rebuilding AI

Rebuild the Royal India Palace website with your own UI and visual design. Preserve the business information, all sections, their default order and grouping, every menu item and price, the calls to action and their destinations, and the behavior described here. Keep the current headings and public copy where quoted. Typography, layout, color, component styles, responsive presentation, and motion can be redesigned. Preserve equivalent keyboard, touch, focus, and reduced-motion behavior.

**Primary reference** is [`index.html`](index.html). The shared catalog and homepage data come from [`restaurant-data.js`](restaurant-data.js) and [`restaurant-home.js`](restaurant-home.js). Internal destinations come from [`restaurant.html`](restaurant.html) and [`restaurant-page.js`](restaurant-page.js). This handoff follows that storefront and its connected pages. Other homepage variants are outside this scope. This is a snapshot of the workspace. The external URLs below are the destinations configured in the current project.

### Inventory at a glance

| Surface | Count and scope |
| --- | --- |
| Public pages | **14** total. One homepage and 13 views served by the shared public page. |
| Homepage | **8** top-level main sections, **1** nested menu gallery inside Experiences, a restaurant highlights strip, a shared header and drawers, and the footer. |
| Menu | **91** storefront entries in **11** catalog categories. There are 85 food entries and 6 drinks. The homepage menu overlay separately groups these into **7** browsing sections. |
| Signature dishes | **5** editorial selections. |
| Venue options | **4** choices across three rooms, including the combined Galaxy and Skylark configuration. |
| Location data | **1** operating restaurant and **3** clearly labeled sample locations. |
| Supporting tool | **1** browser-local configuration page at `restaurant-admin.html`. It is separate from the public page count. |

## 1. Business facts and destinations

| Field | Content |
| --- | --- |
| Brand | **Royal India Palace**. Logo at `resimages/rip/logo.webp`. |
| Public description | “Indian and Indo-Chinese dining, catering, and private events.” |
| Story | “Family ownership spans two generations. The Palace has hosted banquets and celebrations for more than 20 years.” |
| Operating location | **Richmond Hill**, 118-06 Atlantic Ave, South Richmond Hill, NY 11419, United States. Branch ID `richmond-hill`. Location image `resimages/rip/entrance.webp`. |
| Business hours | Every day **11:30 AM–11:00 PM**, local New York time. Use `America/New_York`, `en-US`, and USD. The current branch configuration has no special hours. |
| Phone and reservations | [(718) 846-1800](tel:+17188461800). Reservations are handled by phone. |
| Email | [royalindiamgmt@gmail.com](mailto:royalindiamgmt@gmail.com). |
| Ordering | [Royal India Palace on Clover](https://royalindiapalace.cloveronline.com/). Pickup and delivery are enabled for the current branch. Clover confirms available timing, service area, and final charges. |
| Services | Dine-in, online ordering, reservations, catering, private events. |
| Official listings | [Restaurant website](https://royalindiany.com/), [food menu](https://royalindiany.com/food-menu), [drink menu](https://royalindiany.com/drink-menu), [event space](https://royalindiany.com/event-space), [events](https://royalindiany.com/events), [ballroom packages](https://royalindiany.com/ballroom-packages). |
| Hosted actions | [Catering inquiry](https://tmt.spotapps.co/catering?spot_id=792595), [private party inquiry](https://royalindiany.com/party), [careers listings](https://tmt.spotapps.co/job-listings?spot_id=792595), [newsletter signup destination](https://royalindiany.com/#openstreetmap_v3). |
| Social and maps | [Instagram](https://www.instagram.com/royalindiaqueens), [Facebook](https://www.facebook.com/61591272161763), [Google reviews](https://www.google.com/maps/search/?api=1&query=Royal+India+Palace+118-06+Atlantic+Ave), [directions](https://www.google.com/maps/dir/?api=1&destination=118-06+Atlantic+Ave,+South+Richmond+Hill,+NY+11419). |
| Local downloads | Menu PDF at `content/royal-india-palace-menu.pdf`. Mobile ordering QR at `resimages/rip/richmond-hill-order-qr.svg`, with a parallel clickable Clover link. |
| Currently unconfigured | App Store and Google Play URLs, customer-account provider, tracking URL, gift-card checkout, WhatsApp, site-wide AI chat, service AI chat URLs, chef profiles, and locally published job cards. Use the corresponding states described below. |

## 2. Public page map

All entries except Home use `restaurant.html?view=VALUE`. Opening `restaurant.html` without a view shows Locations. Unknown views show “Page not found” and a link home.

| Page | URL or view | Main navigation relationship |
| --- | --- | --- |
| Home | `index.html` | Main storefront. Menu also opens in place through `index.html#menu-book`. |
| Locations | `locations` | Header location chooser, drawer, contact and footer. Supports `branch=`. |
| Menu | `menu` | Dedicated catalog accompanying the homepage menu overlay. Supports `category=`, `dish=`, and `#menu-combos`. |
| Bag | `bag` | Header bag button. Preview a selection and continue to production ordering separately. |
| Catering | `catering` | Header, drawer, experience card, event card, and offers. Supports `branch=` and `occasion=` where applicable. |
| Banquets & Events | `banquets` | Header drawer, Galaxy Hall card, venue comparison, and occasion cards. Supports `venue=`, `occasion=`, and `#inquiryForm`. |
| Ballroom Packages | `ballroom` | Navigation between event services and the Ballroom Weddings card. Supports `occasion=`. |
| Décor Packages | `decor` | Event navigation, celebration stop, and Décor & Styling card. |
| Reservations | `reservations` | Header, hero, and experience card. Call or prepare details for the call. |
| Events & Offers | `offers` | Homepage section, drawer, and footer. Supports `#offers-combos`. |
| Our Story | `about` | Drawer and footer. |
| Contact | `contact` | Drawer, service footer, and help fallback. |
| Restaurant Help | `help` | Drawer and footer. |
| Careers | `careers` | Internal careers page in the footer. The homepage drawer can open the official hiring portal directly. Filters use `q`, `branch`, `department`, `type`, and `team`. |

## 3. Shared header, dialogs, and navigation

- **Utility header:** current branch, today’s hours and open or closed status, **Order Online**, and a header layout picker with **Classic centered** and **Left-aligned** layouts. The alternate UI can redesign those arrangements while retaining the choice. The crest links home. Include a site drawer, account access, and bag count.
- **Primary navigation:** **Explore Menu**, **Signatures**, **Catering**, **Events & offers**, **Reserve a table**. On Home, Explore Menu opens the in-page menu, Signatures goes to `#signature`, and Events & offers goes to `#upcoming` when that section is enabled. Shared full-header pages are Menu, Catering, Banquets, Ballroom, and Décor. Other service pages use compact navigation with brand, links, status, and theme control. Careers has a dedicated header with a restaurant-site link and theme control.
- **Homepage drawer groups:** **Plan an event** contains Banquets & Events, Catering, Ballroom Packages, Décor Packages, Events & offers. **Restaurant** contains Explore Menu, Signatures, Drink Menu, Order online, Reserve a table. **Contact & careers** contains Contact us, Find a location, Restaurant help, Our story, Careers. Drawer footer shows phone, branch status, Light/Dark, **Colors & type**, reset, and a motion switch. Colors and type previews may be redesigned as preferences with the same purpose.
- **Appearance options:** The current palette choices are Ivory & Burgundy, Emerald & Champagne, Navy & Antique Gold, Terracotta & Sand, Plum & Rose, Saffron & Espresso, Teal & Copper, Slate & Pearl, Olive & Brass, and Ruby & Blush. Heading fonts are Cormorant Garamond, Playfair Display, Fraunces, DM Serif Display, and Source Serif 4. Body fonts are Manrope, DM Sans, Source Sans 3, Inter, and Work Sans. The rebuilding AI can select a new default and presentation for these controls.
- **Location chooser dialog:** “Our locations” and “Find a Royal India Palace near you.” Browse or preview a branch, then show its verified description, image, address, status/hours, services, contact, directions and available actions. Show **View all locations**. Keep demo entries clearly marked; they cannot become active branches. Previewing a location is distinct from selecting it. Confirm before switching an active branch if doing so clears a nonempty bag.
- **Ordering dialog:** “How would you like to order?” Choose **Delivery** or **Pickup** from the selected operating branch. Show the branch, address and service hours, with restaurant hours as the fallback when service-specific hours are unavailable. Expose a branch selector when there are multiple eligible locations. Method settings can be disabled or temporarily paused. When a delivery postal-code list is configured, the local check screens ZIPs, while Clover confirms the exact address. Continue to the configured provider URL. Pickup timing, delivery address, ordering, payment and confirmation are handled on the provider.
- **Account:** **Sign In / Join**, **My Profile**, **My Orders**, **Track Order**, **Saved Addresses**, **Favorites**, and **Sign Out**. Use a connected account provider only when configured. Current fallbacks explain that customer accounts are unavailable or direct guests to their order confirmation and the restaurant for tracking help. Avoid inventing profiles, saved addresses, or tracking results.
- **Bag:** count updates immediately on add, edit and remove. The bag is a browser-local preview with its own page and empty state. It sends no items to Clover.
- **Connect strip:** WhatsApp, AI Chat, Instagram, Facebook, and Google Reviews. In the current `index.html`, unconfigured chat options remain visibly unavailable. On service pages that have a planning chat, the corresponding shortcut links to it. The restaurant’s social links remain available.
- **Quick information panels:** the homepage also loads `royal-drawer.js`. It supplies quick Order, Menu, Drinks, Reserve, Halls, Catering, Events and Visit panels, with Reviews, Careers, Ballroom and Décor subviews. These are overlays, not extra public pages. Keep equivalent entry points from eligible shared links and maintain supported `#rp-…` and `#reserve` deep links if retaining the existing URLs. The public route, shared data, and catalog in this brief take precedence when older compatibility widgets duplicate information.
- **Service footer:** Our story, Events & offers, Download the app, Newsletter, Contact, Help, Careers, Official menu, and the selected branch address.

## 4. Homepage in default order

### 4.1 Hero and restaurant highlights

- **Anchor:** `#top`. Show the location name, **Royal India Palace**, and “Indian and Indo-Chinese dining, catering, and private events.” Primary actions are **Explore Menu** and **Reserve a table**. The initial dining room image is `resimages/rip/dining-booths.webp`.
- **Hero offers:** show active food-and-drink combos and campaigns eligible for the hero. Cards include label, title, description or dish list, image, one contextual CTA and **View all offers**. Provide previous, next and pause/play when rotating. Keyboard arrows work and auto-rotation pauses for focus, hover, dialogs, hidden tabs, or reduced motion as appropriate. If there are no eligible items, show “Special offers” and the all-offers link. Use the configured seasonal or branch image as a fallback.
- **Restaurant highlights:** **20+ Years** hosting banquets, **★★★★★ Guest reviews** quoted from Google, **Vegetarian** and **Non-vegetarian** menu counts derived from the active catalog, and **400 Guests** for the combined halls, derived from the largest listed capacity. Treat the review stars as the rating of the quoted reviews. Preserve the current catalog metadata and use the counts as computed values.

### 4.2 A day at the Palace

- **Anchor:** `#day-at-palace`. Eyebrow **A day at the Palace**, heading **From lunch to the last dance.**, introduction “Choose a time for menu ideas, offers, and a preview you can apply to the whole page.”
- Preserve the five stops in the order listed in the day-plan appendix. Each stop includes the time, title, public copy, photo and meaningful alt text, dish links where supplied, and an action. Breakfast leads to Lunch. Lunch and Dinner link to the Lunch & Dinner menu and their applicable combo. Pickup links to the branch’s pickup provider when available. Celebrations links to banquet halls and décor packages.
- Show as selectable stops with one active panel. Support keyboard navigation and touch selection. The stop can apply its named page palette. Keep branch gating so unrelated locations do not display the Richmond Hill schedule and recommendations.

### 4.3 House specialties

- **Anchor:** `#signature`. Eyebrow **Signatures**, heading **Plates we're known for.**
- Preserve the editorial order **Tandoori Chicken**, **Punjabi Chole Bhature**, **Vegetable Samosa (2)**, **Pani Puri**, **Aloo Tikki**. Prices, descriptions, images, and metadata are in the catalog appendix.
- Each dish includes photo, name, price, category, **House Signature** label, description, **Add to bag** where orderable, and **Inclusions & options** leading to the item’s menu detail. Maintain a way to choose all five items directly. If a rotating or scroll-based presentation is used, support previous/next controls, keyboard navigation and reduced motion.

### 4.4 Discover Our Experiences

**Anchor:** `#rooms`. Eyebrow **Discover Our Experiences**, heading **Explore the Palace**, introduction “Enjoy authentic Indian cuisine, refreshing drinks, private events, and catering for every occasion.”

| Order and anchor | Label and heading | Body copy | Tags, asset, and action |
| --- | --- | --- | --- |
| 1. `#rooms-bar` | Bar & Drinks · **Relax with a Drink** | Enjoy traditional masala chai, refreshing lassi, or choose from our selection of beer, wine, and spirits. | Chai & Lassi, Beer & Wine, Spirits. `resimages/interior-bar.webp`. **View Drinks Menu** → Menu filtered to `bar`. |
| 2. `#rooms-dining` | Dine With Us · **Authentic Indian Cuisine** | Enjoy traditional Indian curries, tandoori specialties, freshly baked breads, and Indo-Chinese favorites with family and friends. | Indian Cuisine, Indo-Chinese Cuisine, Family Dining. `tables-mural.webp`. **Explore Our Menu** → Menu. |
| 3. `#rooms-counter` | Palace Specialties · **Fresh from the Tandoor** | Discover our signature tandoori dishes, prepared with traditional Indian spices and authentic flavors. | Chicken Tikka, Seekh Kebab, Mixed Grill. `tandoori-chicken.webp`. **View Signature Dishes** → Menu filtered to `tandoor`. |
| 4. `#experiences` | Galaxy Hall · **Host Your Next Event With Us** | Celebrate your special occasions at Galaxy Hall, from weddings and birthday parties to family gatherings and corporate events. | Weddings & Receptions, Private Parties, Corporate Events. `galaxy2.webp`. **Explore Private Events** → Banquets with `venue=galaxy`. |
| 5. `#rooms-catering` | Catering Services · **Catering for Every Occasion** | Bring your favorite Palace dishes to your next event. Explore catering options for office lunches, private parties, family gatherings, and weddings. | Corporate Catering, Private Party Catering, Wedding Catering. `dishes-wine.webp`. **Request a Quote** → Catering. |
| 6. `#rooms-reserve` | Reservations · **Join Us at the Palace** | Get together with family and friends over great food and warm hospitality. | `dining-booths.webp`. **Reserve a Table** → Reservations. |

Image filenames without a directory here and below use `resimages/rip/`.

#### Nested menu gallery

**Anchor:** `#gallery`. Eyebrow **From the kitchens**, heading **A taste of every kitchen.**, introduction “Browse signature dishes, the regular menu, drinks, platters, and seasonal offers.” Provide menu tiles, a category preview with image, heading, descriptor and featured dish when present, and **View Full Menu**. Hover and focus can preview, and activating a tile opens the matching menu section. On touch, every tile must remain directly operable.

| Menu section and ID | Category label | Preview description | Featured text and image |
| --- | --- | --- | --- |
| Signature Dishes · `signature` | House Specials | Plates the Palace is known for, from tandoori chicken to chaat. | Tandoori Chicken · `tandoori-chicken.webp` |
| Regular Menu · `regular` | The Dining Room | Indian and Indo-Chinese dishes, from chaat and curries to breads and desserts. | Butter Chicken · `dishes-wine.webp` |
| Kids Menu · `kids` | Family Dining | Kids’ portions are not listed on the published menu. Ask the restaurant when you order. | No featured item · `chole.webp` |
| Bar Menu · `bar` | Drinks | Masala chai, lassi, and a selection of beer, wine, and spirits. | Masala Chai · `dining-booths.webp` |
| Platters · `platters` | To Share | Sharing dishes from the tandoor, prepared for the table. | Mixed Grill · `tandoori-chicken.webp` |
| Combos & Offers · `offers` | The Palace | Explore plate-and-drink pairings and seasonal specials. | House signatures · `tandoori-chicken.webp` |
| Lunch & Dinner · `daypart` | All Day | Open daily from 11:30 AM to 11:00 PM. Breakfast and brunch menus are not listed. | Punjabi Chole Bhature · `tables-mural.webp` |

### 4.5 Offers & Events

**Anchor:** `#upcoming`. Include these five tabs and keyboard-operable equivalents.

| Tab | Content and state |
| --- | --- |
| Today’s Specials | Active daily and limited-time campaigns, with limited offers first. Cards have image, status label, title, copy and action where configured. Empty message “Check back for today’s specials.” |
| Upcoming Offers | Future campaigns with a valid scheduled start, displayed in date order. If empty, use “New offers will appear here”, “See what’s available at the Palace today.” and **See Today’s Specials**. |
| Upcoming Events | Next three events for the active branch, each with its date, image and **Event details**. Offer **View all upcoming events** when there are more. Empty message “No upcoming events are scheduled.” |
| Combos | The published food-and-drink pairings with components and **See combos in the menu**. Show “Ask the restaurant about combo pricing.” If none are applicable, show “No combos are listed for this location.” |
| Gift Cards | **Give a taste of the Palace**, restaurant imagery, and a gift-card action. Currently show “Ask the restaurant about gift card availability, amounts, and purchase options.” Link to phone. When an official checkout is configured, show **Buy a gift card**. |

See the marketing appendix for every configured campaign, combo component, event date, and the seasonal announcement. Apply branch filtering and local date/time. Remove past events from the upcoming list as dates advance.

### 4.6 Plan Your Events With Us

**Anchor:** `#plan-events`. Introduction “Choose an occasion or explore the details that bring your event together.” Include **Compare banquet halls** → Banquets.

| Card | Body copy | Image and action |
| --- | --- | --- |
| Ballroom Weddings | Plan your ceremony and reception around the ballroom, dinner service, and dance floor. | `galaxy1.webp` → Ballroom with `occasion=Wedding`. |
| Décor & Styling | Explore stage backdrops, draping, lighting, florals, and table settings. | `hall-gold.webp` → Décor. |
| Birthdays & Anniversaries | Bring friends and family together for a milestone celebration. | `skylark1.webp` → Banquets with `occasion=Birthday#inquiryForm`. |
| Showers & Engagements | Plan a seated meal or buffet for your closest guests. | `skylark2.webp` → Banquets with `occasion=Baby or bridal shower#inquiryForm` using URL encoding. |
| Corporate & Community Events | Explore layouts for office parties, community gatherings, and fundraisers. | `hall-banquet.webp` → Banquets with `occasion=Corporate event#inquiryForm` using URL encoding. |
| Event Catering | Discuss tray sizes and menu choices for your gathering. | `buffet.webp` → Catering. |

### 4.7 Palace Gallery

**Anchor:** `#palace-gallery`. Four tabs in order **Chef Stories**, **Dining Room**, **Banquet Halls**, and **Dishes**. The gallery appendix contains all 18 entries with titles, images, alt text, and the Chef Stories captions. Selecting a card opens an enlarged image with its caption, previous and next, close, and keyboard arrow navigation. Keep each album’s image order and an accessible exit.

### 4.8 Guest reviews

**Anchor:** `#reviews`. Homepage label **Said at the table**. Use these three attributed five-star excerpts in order. Preserve the controls to choose which review to read if using a carousel and include **Read Google reviews**.

| Quote | Attribution |
| --- | --- |
| “The food was delicious” | BreakingR · Google |
| “The butter Chicken is amazing!” | Y. David · Google |
| “The food was amazing and inexpensive!” | Mya G · Google |

### 4.9 Footer and updates

**Anchor:** `#contact`. Default order is app and newsletter cards, four contact columns, footer navigation, wordmark, and copyright/theme label.

| Block | Content |
| --- | --- |
| `#download-app` | **Download the Palace app**. iPhone App Store and Android Google Play links appear when valid. Current copy says download links for Richmond Hill are unavailable. Keep the ordering QR and the **Open online ordering** link as the usable alternatives. |
| `#newsletter` | **Letters from the kitchen** and “Get updates on menus, special offers, and events at the Palace.” Link **Sign up for the newsletter** to the configured hosted destination. **See offers & events** is the fallback when email signup is unavailable. |
| Location | Address and **Get directions**. |
| Hours | Today’s branch-local hours, with additional weekly and special hours on the Locations page. |
| Find us on | Instagram, Facebook, and Google Reviews. |
| Contact us | Branch phone and email. |
| Footer navigation | Menus, Daily meal plan, Experiences, From the kitchens, Plan an event, Photo gallery, Private dining, Catering, Find a location, Our story, Download the app, Newsletter, Help, Careers. |
| Closing | Royal India Palace wordmark, © 2026 Royal India Palace in the current snapshot, and current palette/mode when a theme selector is retained. |

## 5. Homepage menu overlay and dedicated Menu page

### Homepage overlay

Provide an on-page menu from the header, homepage hero, floating Explore Menu control, menu gallery tiles, signature dishes, day-plan dish links and menu-related CTAs. For rebuilds, the interface may look different. Retain the direct open actions, browsing sections and information.

- The browsing sections are the seven entries in the nested menu gallery table. **Regular** and **Lunch & Dinner** show food grouped by catalog category. **Signature** shows the five featured dishes. **Kids** has no published items and gives a phone fallback. **Bar** shows the six storefront drinks with an official drinks-menu link. **Platters** shows Mixed Grill. **Combos & Offers** shows pairing cards, current offers and relevant signature dishes.
- Controls are dish search, category filter, Any diet/Vegetarian/Non-vegetarian, Clear filters, item count, previous/next section, direct tabs, Menu PDF, and close. On mobile, use an expandable filters control. Search matches names, descriptions, category and key ingredients across the active catalog. The selected category and diet still apply. Show a clear empty-results state.
- Each row offers a real item thumbnail when available, name, price or **Price on request**, the appropriate Vegetarian or Non-vegetarian badge for food, **House Signature** when featured, short description where available, key ingredient preview, allergen summary, and a short nutrition summary or **Ask for serving values**. Keep **More details** and **Add to bag** as individually accessible actions. Items with modifiers use **Choose options**. For unavailable prices, keep details available and suppress ordering.
- The dish preview region shows name, category, price, and photo. Label any category fallback as illustrative. Provide photo navigation when more than one actual image is available.
- **More details** opens the selected dish with name, price, signature and dietary information, description, key ingredients, per-serving nutrition, allergens and cross-contact contact link, modifiers if configured, quantity, recalculated total, and **Add to bag** for orderable dishes. Where there are no numeric nutrition values, use “Serving values are unpublished.” Keep the text distinguishing an explicitly configured allergen list from ingredients that indicate an allergen, and give guests the branch phone for confirmation and questions about shared fryers or cooking surfaces.
- Keep focus inside an open modal when applicable, restore focus on close, let Escape close the current detail surface or the overlay, and announce add-to-bag results and item counts. Preserve the branch’s menu and currency. The current catalog has no verified popularity metrics, so the signature badge communicates editorial selection.

### Dedicated Menu page

**Heading:** “Explore our menu” with access to the preview bag and the restaurant’s ordering provider. Show the **Plate & drink combos** section with its published items and call-for-pricing action, followed by the catalog tools and items.

- Controls include search, category with **Signature dishes**, configured diet tags, maximum price, sorting by Featured/Price/Name, list/grid view, and PDF download.
- Dish cards carry name, category, photo when actual, price, signature, description, ingredients/nutrition availability, **Details**, and direct add for eligible items without options. Match the source’s `category=` and `dish=` deep links. Offer live ordering and the official drinks menu.
- Its detail dialog has description, actual photo, ingredients, per-serving nutrition if supplied, configured allergen data, optional choices, quantity, total, and view bag action. The current dedicated page reads the explicit allergen field, while the homepage overlay also shows menu ingredient indicators and notes. Use those indicators with their own labels if harmonizing the two entry points in a rebuild.
- The overlay derives food diet labels using the existing category/name logic unless tags are set. The dedicated page’s diet filter is based on published diet tags. Preserve the distinction between dietary metadata and allergen verification.

## 6. Detailed page requirements

### Locations

- “Find your restaurant” for the directory, or the branch name for a focused location. Show address, image, services, phone, today’s state and hours, weekly hours, special hours where present, and **View map**, **Directions**, selection, and **Order online** where applicable.
- Search by city, state, ZIP or address. Support list/map switch and a user-triggered Google Maps embed for real locations. Offer location permission and nearest sorting only when real coordinates are configured. Handle no results and missing/denied location permission.
- The directory includes these three separate, labeled **Demo branch** entries with sample hours and example services. They are excluded from checkout activation and the real-location map.

| Sample | Sample data |
| --- | --- |
| Astoria · `demo-astoria` | Astoria, NY 11103, United States. Daily 12:00 PM–10:00 PM. Dine-in, Takeout. “An example neighborhood dining room with a tandoor-focused menu.” `tandoori-chicken.webp`. |
| Jersey City · `demo-jersey-city` | Jersey City, NJ 07302, United States. Tue–Sun 11:00 AM–9:00 PM. Takeout, Delivery. “An example location designed for quick lunches and pickup.” `samosa.webp`. |
| Edison · `demo-edison` | Edison, NJ 08817, United States. Daily 11:30 AM–9:00 PM. Dine-in, Catering, Private events. “An example dining and events location for larger gatherings.” `dishes-wine.webp`. |

### Bag

**Your preview bag**. Show empty bag with Browse menu or rows with photo, name, per-item price, chosen options, editable quantity and Remove. Show branch and subtotal, **Order online** and **Keep browsing**. Explain that the selection is for planning and that prices, tax, fees and availability are confirmed in the official checkout. Checkout is an external handoff.

### Shared structure for Catering, Banquets, Ballroom, and Décor

1. Service hero with title, summary, selected photo, primary inquiry action and a direct link to the options.
2. Related services: Catering, Banquets & Events, Ballroom Packages, Décor Packages. Provide on-page links to Pricing & details, Options, Questions & chat, Inquiry form, Photos, and Reviews.
3. Pricing and details at a glance, service-specific choices, FAQs and guided planning chat, then the inquiry and a live summary. Preserve service-specific advice and sources from the appendix.
4. Service photo album with photo viewer, service testimonials and a source link on each quote.
5. Inquiry controls validate required fields and dates in branch-local context. Event end follows start and the published Richmond Hill ballroom selection requires two hours. When a specific venue is chosen, validate the guest count against its published capacity. Choosing a tray, venue, package, bar or décor preference on a card updates the form and its live plan.
6. **Review request** previews entered values. The guest can open an email draft or call. Preserve the official external inquiry link when available. The site does not send the request or reserve availability. Guided chat answers the bundled FAQs and refers guests to the form for exact quotes or specific dates. A separate AI chat link appears only when configured.

### Catering

- **Catering**, “Indian and Indo-Chinese trays for office lunches, family gatherings, and celebrations.” Actions **Request catering quote** and **Compare tray sizes**. Hero `dishes-wine.webp`.
- **Catering tray options** for the selected location. **Half pan** serves about 20–35, for office lunches or smaller occasions, with `dishes-wine.webp`. **Full pan** serves 60 or more, for larger spreads, with `buffet.webp`. Tray prices, delivery fees, service area, and minimum notice are unpublished. Serving counts are approximate.
- **Menu ideas:** tandoor starters; curries and vegetarian mains; biryani and breads; desserts and drinks. Include **Browse the Palace menu** and **Published food menu**. **Plan for the occasion:** office lunches, family celebrations, holiday gatherings, wedding receptions.
- **Plan your catering order** form: one-time event or recurring office meals. Recurring reveals required frequency (Weekly, Every other week, Monthly, Other). Branch, event type, date, time, guest count and tray size. Pickup or delivery request is required. Delivery reveals street, city, state/region and postal code. Optional menu ideas, budget and dietary requests. Full name, email and phone are required. Company is optional. Require contact consent.
- FAQs cover tray choice, pickup/delivery, prices/lead time, dietary needs. Show **Official catering form**, phone and service-specific album/reviews.

### Banquets & Events

- “Explore private halls for weddings, birthdays, and company events.” **Ask about availability** and **Explore the halls**. Hero is `galaxy2.webp` unless a venue-specific photo is available.
- **Compare the halls** shows all four venues, amenity lists and approximate capacities. Estimated guest count filters venues by listed capacity and provides count or no-match feedback. A focused `venue=` link shows one venue, preselects it in the form, and links back to all halls. The Royal Cellar has no dedicated image in the current file.
- **Compare rental packages:** **Room rental only** from **$30 per guest** and **Venue with food** from **$60 per guest**, from the venue’s [Eventective listing](https://www.eventective.com/south-richmond-hill-ny/royal-india-palace-802760.html). The listing describes a six-hour standard rental, furniture, linens, stage/backdrop, buffet setup, basic tableware, ice and soft drinks. Its room-rental options allow discussion of outside catering, alcohol, DJs and décor. Confirm terms with the venue. The optional starting estimate uses selected starting rate × guest count, before taxes and additional fees.
- **Plan a banquet or tour** form uses the common event fields listed below, plus seating style and optional rental package. FAQs cover capacity, starting rates, outside vendors and what is confirmed after inquiry.

### Ballroom Packages

- “Plan your reception with ballroom setup, buffet service, and optional bar packages.” Hero `skylark2.webp`. Show **See what’s included** and **Request ballroom pricing**.
- **What the ballroom package includes**, minimum two hours: round tables, chairs, white linens, napkins in a chosen color, plates, flatware, glassware, serving utensils, buffet tables and warmers, soft drinks and ice, optional bar packages, setup and cleanup. Discuss waitstaff, bar staff, buffet staff and timing with the venue.
- **Optional open bar**, per person per hour: **Beer & Wine $10**, **Premium Open Bar $15**, **Royal Premium Open Bar $25**. Examples are Corona, Taj Mahal and Modelo, plus Chardonnay, Pinot Grigio and Sauvignon Blanc for Beer & Wine; Tanqueray, Jack Daniel’s, Jameson, and Bulleit Bourbon for Premium. The current comparison describes Royal Premium as combining the Beer & Wine and Premium selections. Use the configured bar cards, not an invented beverage list. Selecting a bar tier fills the inquiry. For valid Richmond Hill inputs, bar subtotal is rate × guests × hours. Room, staffing, taxes, and other charges are separate. Base ballroom rate is unpublished.
- **Palace venue options** shows all four spaces with capacities and **Choose this venue**. Common event form adds the optional bar package. FAQs cover inclusions, bar packages, estimates, minimum duration and availability.

### Décor Packages

- “Choose draping, lighting, stage details, and florals for your event.” Hero `hall-gold.webp`. Show **See what’s included**, **See the décor lookbook** and **Request décor pricing**.
- **What the Royal Décor Package includes:** Lighting & draping (LED lighting and draping in chosen colors), Stage & backdrop (stage setup and skirting, backdrop and paired throne chairs), Tables & florals (table runners, branch or floral centerpieces, white floral arrangements). Keep **Add to my plan** for each group.
- **Palace venue options** and selectable venues. Common event form adds optional décor colors/theme and checkboxes for the three priorities. Base rate, upgrades and access times are unpublished. FAQs cover colors, stage elements, centerpiece choices and pricing.

### Common banquet, ballroom and décor form fields

Preferred venue or Help me choose, required event type, event date, guest count, start time and end time, optional budget and notes, full name, email, phone and required contact consent. The event type list is Wedding, Engagement, Anniversary, Birthday, Corporate event, Baby or bridal shower, Graduation, Holiday party, Private dining, Other. Catering also offers Family gathering. Banquet seating choices are Banquet, Reception, Theater, Classroom, Other. Preserve form prefills from valid occasion/venue links. Live summaries show location, event, date/time, guests and any choices made.

### Reservations

- **Make time for the table** and “The restaurant takes reservations by phone. Prepare the details for your call.” Show the dining booths photo, branch status, **Call to reserve** and **Prepare a reservation request**.
- Required fields: full name, phone, email, guest count, preferred date and start time, plus contact consent. Optional occasion and accessibility/other requests. Show a summary then **Call to request a table**. Explicitly state that no table has been booked.

### Events & Offers

**Events & offers** and “See upcoming public events and offers for your selected location.” Include in order **Plate & drink combos**, **Upcoming events**, **Current offers**, and **Gift Cards**. The full upcoming list uses dated event cards with image and details links. Current campaigns and combo components match the homepage source. Gift cards open official checkout only when configured. Otherwise use **Call about gift cards**.

### Our Story

Show the brand heading, description and **Family hospitality in Queens**, using the mural dining room image, exact story above, and **Browse menu**. **Plan your visit** contains the address plus **Location details** and **Read Google reviews**. **Meet our chefs** renders only when actual profiles are configured and then displays image, name, title and biography. **Download our app** renders here only when at least one app link is available.

### Contact

**Talk to the restaurant**. Render the branch location card and **How can we help?** with public phone, email, approved branch contact numbers, configured WhatsApp, and public social links. Show **Prepare your inquiry** with full name, email, message and consent. Review and open an email draft or call. No form is sent by visiting or submitting the preview.

### Restaurant Help

**How can we help?** Include **Common questions** with a topic selector and an answer/action region, plus **Talk to a person** with **Contact the restaurant**.

| Topic | Answer subject and next action |
| --- | --- |
| Hours | Current branch-local hours and status → **View location**. |
| Menu and allergens | Review available dish information and speak to the restaurant about allergies and cross-contact → **Browse menu**. |
| Order online | Use the restaurant provider for availability and fulfillment → **Go to order options**. |
| Catering | Provide date, guest count and preferred fulfillment → **Catering**. |
| Banquets | Compare venues and contact the team for capacity, packages or availability → **Banquets**. |
| Reservations | The restaurant takes reservations by phone → **Reservation details**. |

### Careers

- **Hospitality starts with you.** Introduce location-based roles in restaurant service, kitchen, and banquets. Show `tables-mural.webp` with Richmond Hill, Queens and **Find open roles**.
- Search by keyword and restaurant location. Filter by department and employment type when configured, and support team filters and clear filters. Show location list, result count and empty states. A published job card can contain title, location, department, employment type, description, pay and apply link. Use the official hiring site when there are no local listings. There are currently no local job cards.
- **Explore our teams:** Kitchen (chaat, tandoor and food preparation, `dough.webp`), Dining room (guest service and hospitality, `dining-booths.webp`), Banquets & events (room setup and events, `hall-gold.webp`). Each team opens its related results.
- **Before you apply:** How do I apply for a role? Can I search more than one location? Use the current venue hiring link when local listings are unavailable.

## 7. Configuration and data fidelity

- **Source precedence:** For copy and section order use `index.html` plus its active homepage script. For public menu data, location details, availability, links, and marketing records use `restaurant-data.js` and valid branch overrides. Use `restaurant-page.js` for service-page layouts, exact FAQ answers, form fields and quotes. A legacy panel can reuse these facts, but must not introduce another active location, product, or price.
- **Data shape:** Use stable dish, category, event, section, branch and venue IDs. Prices in the existing data are in integer minor units. Preserve unknown/null values as unknown. Branch overrides can hide items or set prices, diet, ingredients, modifiers, nutrition, or allergens. The base menu currently has no configured serving nutrition, verified allergen matrices, or modifier lists.
- **Scheduling:** Use the branch’s IANA timezone and locale, including daylight savings. Support split/overnight opening hours, date exceptions and closures. Use branch-local marketing windows with inclusive start and exclusive end. Display only active, applicable campaigns and future events. Maintain configurability for section order, excluded sections, announcement, theme and day plan.
- **Provider and privacy boundaries:** Keep branch choice, bag and editor draft local in this implementation. The preview is separate from public browsing state. Clover handles actual orders and payments. Reservations use a phone call. Inquiry forms prepare review summaries and user-opened email drafts. Customer sign-in, tracked orders, payment, live venue availability, pricing confirmation and publishing require real connected services. Do not expose staff/customer records through public configuration.
- **Configuration tool:** `restaurant-admin.html` is a no-index, browser-local draft editor. Modules are Profile, Locations, Website builder, Menu, Marketing, Catering, Banquets and services, and Other content. Controls are Save local draft, Export draft, Open storefront preview, Add a sample location, and Reset local draft. `?preview=1` carries the saved draft through the public surfaces. Sample branches, draft data, and preview bag stay distinct from operating locations and public state.
- **Admin-only fixture:** The Add a sample location control inserts a separate Dallas, TX 75201 branch named **Sample location · demo only**, with Chicago timezone, split daily hours from 11:00 AM–2:00 PM and 5:00–9:00 PM, a sample Christmas closure, a $18.00 sample Tandoori Chicken price, and Pani Puri hidden. This fixture belongs to the local preview and is distinct from the three demo cards on Locations.
- **Accessibility and UX:** preserve semantic section names, labeled inputs, keyboard-operable tabs and controls, focus order/return, mobile and desktop actions, descriptive image alt text, empty states, and reduced motion. Use the existing exact destination URLs and local assets or licensed equivalents that describe the same subject. Use an actual dish photo only where the catalog marks it as such.
- **Deliverable checks:** verify all 14 public pages plus the separate admin preview, all homepage blocks in their default order, the seven menu tabs and 91 catalog entries, venue and event inquiry prefills, conditional and unavailable states, menu PDF, photo galleries, deep links, and the distinction between the preview bag and placing a real order.
- **Relevant source files:** [Homepage](index.html), [catalog and configuration](restaurant-data.js), [homepage runtime](restaurant-home.js), [service renderer](restaurant-page.js), [shared data and storefront logic](restaurant-core.js), [header markup](restaurant-header-markup.js), [header behavior](restaurant-header.js), [ordering and account actions](restaurant-ordering.js), [social and contact strip](restaurant-connect.js), [quick panels](royal-drawer.js), [configuration editor](restaurant-admin.html), and [integration contract](content/restaurant-platform-integration.md).

## Appendix A. Exact day-plan records

### Breakfast · Before opening

**Breakfast menu**

Richmond Hill opens at 11:30 AM. A separate breakfast menu is currently unpublished.

- Panel ID `breakfast`. Image `resimages/rip/entrance.webp`. Alt text “The entrance to Royal India Palace in Richmond Hill”.
- Palette **Ivory & Burgundy**. The configured palette key is `ivory`.

### Lunch · 11:30 AM · Doors open

**Lunch at the Palace**

Start with samosa chaat, settle in with Punjabi chole bhature, and finish with a mango lassi.

- Panel ID `lunch`. Image `resimages/rip/chole.webp`. Alt text “Punjabi chole bhature with fried bread and chickpeas”.
- Palette **Saffron Court**. The configured palette key is `saffron`.
- Linked dishes: Samosa Chaat, Punjabi Chole Bhature, Mango Lassi.
- Pairing: **Chole Bhature & Mango Lassi**.

### Pickup · Afternoon · Pickup

**Take it home**

Pick up tandoori dishes, curries, and naan on your way. Clover shows the ordering times available for pickup.

- Panel ID `pickup`. Image `resimages/rip/dishes-wine.webp`. Alt text “A spread of Palace dishes”.
- Palette **Jade Garden**. The configured palette key is `teal`.
- Linked dishes: Chicken Tikka, Dal Makhani, Butter Naan.

### Dinner · Evening · Dinner

**Dinner under the murals**

Share a tandoori platter, Punjabi curries, and warm naan in the dining room.

- Panel ID `dinner`. Image `resimages/rip/tables-mural.webp`. Alt text “Set tables beneath a hand-painted mural in the Palace dining room”.
- Palette **Emerald Salon**. The configured palette key is `emerald`.
- Linked dishes: Mixed Grill, Butter Chicken, Garlic Naan.
- Pairing: **Tandoori Chicken & Lime Soda**.

### Celebrations · Night · Dining until 11 PM

**Celebrate at the Palace**

Plan your celebration with a stage, draping, throne chairs, and a dance floor. The combined halls accommodate about 400 guests, depending on the layout.

- Panel ID `celebrations`. Image `resimages/rip/skylark2.webp`. Alt text “Skylark Hall set for a private celebration”.
- Palette **Garnet Velvet**. The configured palette key is `ruby`.

## Appendix B. Marketing records and dates

These are configuration records. Availability is driven by branch and date. Combo prices are unpublished.

### Plate and drink pairings

| Title and ID | Included dishes | Image |
| --- | --- | --- |
| Tandoori Chicken & Lime Soda · `tandoor-lime-combo` | Tandoori Chicken · Garlic Naan · Fresh Lime Soda | `resimages/rip/tandoori-chicken.webp` |
| Chole Bhature & Mango Lassi · `chole-lassi-combo` | Punjabi Chole Bhature · Mango Lassi | `resimages/rip/chole.webp` |
| Pani Puri & Masala Chai · `chaat-chai-combo` | Pani Puri · Masala Chai | `resimages/rip/pani-puri.webp` |

### Active campaign configuration

| Campaign and ID | Public copy | Configured action and image | Placement |
| --- | --- | --- | --- |
| Open every day · `open-daily` | The dining room is open daily from 11:30 AM to 11:00 PM. Order pickup or delivery on Clover. | **Order online** → Clover · `resimages/rip/dining-booths.webp` | Today’s Specials |
| House signatures · `house-plates` | Tandoori chicken, Punjabi chole bhature, samosa, pani puri and aloo tikki — plates the Palace is known for. | **See the menu** → `restaurant.html?view=menu` · `resimages/rip/tandoori-chicken.webp` | Today’s Specials |
| Holiday catering package · `holiday-catering` | Ask about the Palace holiday catering package for office lunches, family gatherings and celebrations. | **Plan catering** → Catering · `resimages/rip/dishes-wine.webp` | Today’s Specials and eligible for the hero |

There are no separately scheduled future offers in the base configuration. The “Holiday catering package” record has no configured end date in this snapshot. Represent any updated dates directly from the published configuration.

### Public events

| ISO date | Title | Image |
| --- | --- | --- |
| 2026-12-25 | Christmas | `resimages/rip/hall-gold.webp` |
| 2026-12-31 | New Year’s Eve | `resimages/rip/hall-banquet.webp` |
| 2027-01-18 | Martin Luther King Jr. Day | `resimages/rip/galaxy2.webp` |
| 2027-02-09 | Mardi Gras | `resimages/rip/buffet.webp` |
| 2027-02-14 | Valentine’s Day | `resimages/rip/dishes-wine.webp` |
| 2027-03-08 | International Women’s Day | `resimages/rip/skylark1.webp` |

All six entries are scoped to Richmond Hill and open the configured [official events listing](https://royalindiany.com/events). The website’s event cards supply dates. They do not infer event-specific hours from restaurant hours.

The Richmond Hill Christmas theme runs from 2026-12-25 00:00 until 2026-12-26 00:00 local time and has the announcement **Christmas at the Palace** linking to the official events listing. There are no standalone announcement records in the default configuration.

## Appendix C. Photo albums and testimonials

### Homepage gallery

#### Chef Stories

| Display title | Asset | Alt text | Caption detail |
| --- | --- | --- | --- |
| Preparing puri shells | `resimages/rip/dough.webp` | Small rounds of dough laid out for puri shells. | The crisp shells are the starting point for pani puri. |
| From the tandoor | `resimages/rip/tandoori-chicken.webp` | Tandoori chicken garnished with herbs and vegetables. | Yogurt and spices season the chicken before it roasts in the clay oven. |
| Folding the pastry | `resimages/rip/samosa.webp` | Golden samosas with chutney. | Folded pastry gives vegetable samosas their crisp shell. |

#### Dining Room

| Display title | Asset | Alt text | Caption detail |
| --- | --- | --- | --- |
| The dining room | `resimages/rip/tables-mural.webp` | Set dining tables beneath a colorful Punjabi mural. | — |
| Cricket mural booths | `resimages/rip/dining-booths.webp` | Dining booths beneath a mural of a cricket match. | — |
| Skyline mural booths | `resimages/rip/booths-skyline.webp` | Booth seating beside a New York City skyline mural. | — |

#### Banquet Halls

| Display title | Asset | Alt text | Caption detail |
| --- | --- | --- | --- |
| Galaxy Hall | `resimages/rip/galaxy2.webp` | Galaxy Hall prepared with round banquet tables. | — |
| Skylark Hall | `resimages/rip/skylark1.webp` | Tables and chairs arranged for an event in Skylark Hall. | — |
| Banquet setup | `resimages/rip/hall-banquet.webp` | A ballroom arranged for a banquet with round tables. | — |
| Gold-accented décor | `resimages/rip/hall-gold.webp` | Banquet tables and décor with gold accents. | — |
| A ballroom entrance | `resimages/rip/galaxy1.webp` | A wedding entrance in Galaxy Hall with low-lying fog. | — |
| Buffet service | `resimages/rip/buffet.webp` | A hall arranged with a buffet and a stage. | — |

#### Dishes

| Display title | Asset | Alt text | Caption detail |
| --- | --- | --- | --- |
| Tandoori chicken | `resimages/rip/tandoori-chicken.webp` | Tandoori chicken served with a vegetable garnish. | — |
| Chole bhature | `resimages/rip/chole.webp` | Punjabi chickpeas served with fried bhature. | — |
| Pani puri | `resimages/rip/pani-puri.webp` | Crisp puri shells with bowls of accompaniments. | — |
| Vegetable samosas | `resimages/rip/samosa.webp` | Golden vegetable samosas and dipping sauce. | — |
| Aloo tikki | `resimages/rip/aloo-tikki.webp` | Potato patties served with toppings. | — |
| A Palace spread | `resimages/rip/dishes-wine.webp` | An assortment of Indian dishes and drinks on a dining table. | — |

### Service page albums

| Page | Photos in order |
| --- | --- |
| Catering | `resimages/rip/dishes-wine.webp` — A spread of Palace dishes<br>`resimages/rip/buffet.webp` — Buffet setup for a celebration<br>`resimages/rip/tandoori-chicken.webp` — Tandoori chicken |
| Banquet | `resimages/rip/galaxy2.webp` — Galaxy Hall<br>`resimages/rip/skylark1.webp` — Skylark Hall<br>`resimages/rip/hall-banquet.webp` — Round tables set for a banquet |
| Ballroom | `resimages/rip/galaxy1.webp` — Wedding entrance at the Palace<br>`resimages/rip/skylark2.webp` — Skylark Hall prepared for an event<br>`resimages/rip/hall-banquet.webp` — Round-table reception setup |
| Décor | `resimages/rip/hall-gold.webp` — Gold accents and table settings<br>`resimages/rip/buffet.webp` — Draped stage backdrop<br>`resimages/rip/hall-banquet.webp` — Banquet table styling |

### Service testimonials

| Used on | Excerpt | Attribution | Occasion and source |
| --- | --- | --- | --- |
| Catering | “Royal Palace catered our wedding function, the food was so good” | Wedding catering guest | Wedding catering · [Superpages](https://www.superpages.com/richmond-hill-ny/indian-restaurants) |
| Catering | “The butter Chicken is amazing!” | Y. David | Restaurant buffet · [Palace website](https://royalindiany.com/) |
| Banquets, Ballroom, Décor | “I would recommend Royale Indian Palace for any occasion or just dining.” | Sandra Kishun | Birthday celebration · [Sulekha](https://us.sulekha.com/south-richmond-hill-ny/restaurants/royal-india-palace-1014562) |
| Banquets, Ballroom, Décor | “the food was excellent and also the service” | Angtengi Sherpa | Birthday celebration · [Sulekha](https://us.sulekha.com/south-richmond-hill-ny/restaurants/royal-india-palace-1014562) |

## Appendix D. Venue records and service FAQ answers

| ID | Venue | Approximate capacity | Amenities | Image |
| --- | --- | --- | --- | --- |
| `galaxy` | Galaxy Hall 1 | 200 | Stage, Dance floor, Flexible seating, Buffet setup, Outside catering options | `resimages/rip/galaxy2.webp` |
| `skylark` | Skylark Hall 2 | 200 | Private entrance, Stage, Dance floor, Private bar area, Buffet setup | `resimages/rip/skylark1.webp` |
| `cellar` | Royal Cellar | 100 | Private setting for smaller celebrations and meetings | Unpublished |
| `combined` | Galaxy + Skylark | 400 | Combined hall access, Large receptions and corporate events | `resimages/rip/hall-banquet.webp` |

### Catering

**Pricing & details at a glance** · [Palace service details](https://royalindiany.com/catering)

- **Tray sizes** — Half pan for about 20–35 guests and full pan for 60 or more at Richmond Hill.
- **Menu and fulfillment** — Indian and Indo-Chinese trays for pickup or a delivery request. Include your address for delivery.
- **Price and lead time** — Tray prices, delivery fees, service area, and minimum notice are unpublished. Your dish choices, date, and order size go into the quote.

| FAQ or guided-chat prompt | Answer shown to the guest |
| --- | --- |
| Which tray size should I choose? | Richmond Hill lists half pans for about 20–35 guests and full pans for 60 or more. Portion sizes vary by dish and how many dishes you serve. |
| How do pickup and delivery work? | Select pickup or request delivery. Include the delivery ZIP code and event time so the team can confirm service area, timing, and fees. |
| Are tray prices and lead times listed? | Tray prices, minimum notice, and delivery fees are unpublished. The quote depends on your dishes, tray sizes, event date, and fulfillment. |
| What about dietary needs? | Browse the menu, add dietary needs to your inquiry, and speak with the restaurant about ingredients and cross-contact before ordering. |

### Banquet

**Pricing & details at a glance** · [Palace service details](https://royalindiany.com/event-space)

- **Private rooms** — Four options ranging from approximately 100 to 400 guests. Capacity varies with seating, staging, and dance-floor layout.
- **Listed starting prices** — Room rental from $30 per person and venue with food from $60 per person. These are starting rates from the venue’s Eventective listing.
- **Rental and extras** — The listing describes a six-hour standard rental with furniture, linens, stage and backdrop, buffet setup, basic tableware, ice, and soft drinks. Specialty packages have their own terms.

| FAQ or guided-chat prompt | Answer shown to the guest |
| --- | --- |
| Which halls fit my guest count? | The Palace lists about 100 for the Royal Cellar, 200 each for Galaxy and Skylark, and 400 for the combined halls. Use the guest-count filter to compare them. |
| What are the starting prices? | The venue’s Eventective listing starts at $30 per person for room rental or $60 per person with food. The rate depends on the room, date, guest count, and package. |
| Can I use outside vendors? | The Eventective listing allows outside catering, alcohol, DJs, and décor for its room-rental options. The specific package and venue agreement set the terms. |
| What is confirmed with the inquiry? | The venue confirms the requested date, layout capacity, guest minimum, deposit, and any additional charges in the written quote or booking agreement. |

### Ballroom

**Pricing & details at a glance** · [Palace service details](https://royalindiany.com/ballroom-packages)

- **Minimum duration** — Two hours for the published ballroom package.
- **Included setup** — Round tables, chairs, white linens, colored napkins, tableware, buffet equipment, soft drinks, ice, setup, and cleanup.
- **Optional bar** — Beer & Wine $10, Premium $15, and Royal Premium $25 per person per hour. The base ballroom rate and staffing charges are unpublished.

| FAQ or guided-chat prompt | Answer shown to the guest |
| --- | --- |
| What comes with the ballroom? | The ballroom package includes furniture, linens, tableware, buffet setup and warmers, soda, ice, setup, and cleanup. The venue lists waitstaff, bar staff, and buffet staff for discussion during a tour. |
| What are the bar packages? | Beer & Wine is $10, Premium Open Bar is $15, and Royal Premium Open Bar is $25 per person per hour. The cards below list drinks for each tier. |
| Can I calculate a planning estimate? | Choose a bar tier and enter the guest count and start and end times. Your plan shows the published bar rate multiplied by guests and hours. Room rental, staff, tax, and other fees are separate from that calculation. |
| Is there a minimum or booking calendar? | The published ballroom package has a two-hour minimum. The site can prepare a request for your date, and the Palace confirms availability and base pricing. |

### Décor

**Pricing & details at a glance** · [Palace service details](https://royalindiany.com/menus)

- **Lighting and color** — LED lighting and draping in your choice of colors.
- **Stage and tables** — Stage setup, skirting, backdrop, two throne chairs, table runners, branch centerpieces, and floral arrangements.
- **Package price** — The Palace lists the Royal Décor Package inclusions. Base pricing, upgrades, and access times are unpublished.

| FAQ or guided-chat prompt | Answer shown to the guest |
| --- | --- |
| Can I choose my décor colors? | Yes. The Royal Décor Package lists draping in your choice of colors. Add your palette or theme to your plan. |
| What comes with the stage? | The package includes the stage setup, a stage skirt, a backdrop, and two throne chairs. |
| What are the centerpiece options? | The published package lists branch centerpieces, floral centerpieces, white floral arrangements, and table runners. |
| Are prices or upgrades listed? | The Palace publishes the essentials included in the Royal Décor Package. Base pricing, upgrade prices, and installation access times are unpublished. |

## Appendix E. Full storefront menu catalog

**91 items in 11 categories.** Preserve the order within each category and the stable IDs. All prices shown here are USD. A dash means the field is empty in the source. It does not mean the ingredient or allergen is absent. The descriptions and ingredients are the disclosed menu summaries. They are not complete recipes.

- **Signature** is the editorial feature order, starting at 1.
- **Homepage diet label** records the existing menu overlay classification for food. It is distinct from the explicit catalog dietary tags shown in the last column. The Drinks category has no diet badge.
- **Image** is shown only for the five rows with an actual dish photo. Where another catalog view uses a category image, label it as illustrative.
- **Allergen information from the menu** identifies what listed ingredients indicate or provides a question for the guest to confirm. The separate verified allergen field and serving nutrition are unset for all default dishes. Show the contact fallback and the unpublished nutrition state rather than inferring values.
- The bar listings here are the six storefront beverages. Beer, wine and spirits are handled through the [official drinks menu](https://royalindiany.com/drink-menu).

### Appetizers · 10

Category ID `appetizers`. Illustrative fallback image `resimages/rip/samosa.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Vegetable Samosa (2)**<br>`vegetable-samosa-2` | $5.00 | Pastry filled with seasoned potatoes and peas. | Potatoes, Green peas | Ask about wheat in the pastry. | Vegetarian | Signature 3<br>`resimages/rip/samosa.webp` |
| **Vegetable Pakora**<br>`vegetable-pakora` | $8.00 | Mixed vegetables fried in chickpea batter. | Mixed vegetables, Chickpea batter | — | Vegetarian | — |
| **Paneer Pakora**<br>`paneer-pakora` | $9.00 | Paneer fried in a crisp chickpea batter. | Paneer, Chickpea batter | Listed ingredients indicate milk. | Vegetarian | — |
| **Gobi Manchurian**<br>`gobi-manchurian` | $12.00 | Crisp cauliflower in an Indo-Chinese sauce. | Cauliflower, Indo-Chinese sauce | — | Vegetarian | — |
| **Aloo Tikki**<br>`aloo-tikki` | $6.00 | Crisp potato patties with tangy chutney. | Potatoes, Chutney | Ask about the patty binder and chutney ingredients. | Vegetarian | Signature 5<br>`resimages/rip/aloo-tikki.webp` |
| **Masala Fries**<br>`masala-fries` | $6.00 | Fries tossed in house seasoning. | Potatoes, House seasoning | — | Vegetarian | — |
| **Crispy Chicken Wings (6)**<br>`crispy-chicken-wings-6` | On request | Crisp wings with your choice of dipping sauce. | Chicken, Dipping sauce | — | Non-vegetarian | — |
| **Amritsari Fish Fry**<br>`amritsari-fish-fry` | $15.00 | Fish fried with an Amritsari spice coating. | Fish, Amritsari seasoning | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Tawa Fish**<br>`tawa-fish` | $18.00 | Pan-seared fish with herbs and seasoning. | Fish, Herbs | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Punjabi Chole Bhature**<br>`punjabi-chole-bhature` | $14.00 | Spiced chickpeas with puffed, fried bread. | Chickpeas, Bhature | Ask about wheat and milk in the bhature. | Vegetarian | Signature 2<br>`resimages/rip/chole.webp` |

### Chaat · 5

Category ID `chaat`. Illustrative fallback image `resimages/rip/pani-puri.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Pani Puri**<br>`pani-puri` | $8.00 | Crisp puris with spiced water, potatoes and chickpeas. | Puris, Spiced water, Potatoes, Chickpeas | Ask about wheat in the puri shells. | Vegetarian | Signature 4<br>`resimages/rip/pani-puri.webp` |
| **Aloo Tikki Chaat**<br>`aloo-tikki-chaat` | $8.00 | Potato patties topped with chickpeas, yogurt, chutneys and sev. | Potatoes, Chickpeas, Yogurt, Chutneys, Sev | Listed ingredients indicate milk. | Vegetarian | — |
| **Papri Chaat**<br>`papri-chaat` | $8.00 | Crisp wafers topped with potatoes, yogurt, chutneys and sev. | Wafers, Potatoes, Yogurt, Chutneys, Sev | Listed ingredients indicate milk. | Vegetarian | — |
| **Samosa Chaat**<br>`samosa-chaat` | $8.00 | A crisp samosa topped with chickpeas, yogurt, chutneys and sev. | Samosa, Chickpeas, Yogurt, Chutneys, Sev | Listed ingredients indicate milk. | Vegetarian | — |
| **Dahi Bhalla**<br>`dahi-bhalla` | $8.00 | Soft lentil dumplings with yogurt and chutneys. | Lentils, Yogurt, Chutneys | Listed ingredients indicate milk. | Vegetarian | — |

### Tandoori Specialties · 10

Category ID `tandoor`. Illustrative fallback image `resimages/rip/tandoori-chicken.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Tandoori Chicken**<br>`tandoori-chicken` | $16.00 | Clay-oven chicken with a yogurt and spice marinade. | Chicken, Yogurt, Spices | Listed ingredients indicate milk. | Non-vegetarian | Signature 1<br>`resimages/rip/tandoori-chicken.webp` |
| **Chicken Tikka**<br>`chicken-tikka` | $16.00 | Boneless chicken grilled in the tandoor. | Chicken, Spices | — | Non-vegetarian | — |
| **Chicken Malai**<br>`chicken-malai` | $17.00 | Grilled chicken with a mild cream and cheese marinade. | Chicken, Cream, Cheese | Listed ingredients indicate milk. | Non-vegetarian | — |
| **Seekh Kebab**<br>`seekh-kebab` | $16.00 | Grilled minced-meat kebabs with herbs. | Minced meat, Herbs, Spices | — | Non-vegetarian | — |
| **Malai Soy Chaap**<br>`malai-soy-chaap` | $16.00 | Soy chaap roasted in the tandoor. | Soy chaap, Cream, Spices | Listed ingredients indicate milk, soy. | Vegetarian | — |
| **Fish Tikka**<br>`fish-tikka` | $18.00 | Tandoor-grilled fish with a yogurt marinade. | Fish, Yogurt, Spices | Listed ingredients indicate milk, fish. | Non-vegetarian | — |
| **Salmon Tikka**<br>`salmon-tikka` | $22.00 | Grilled salmon in a spice marinade. | Salmon, Spices | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Tandoori Shrimp**<br>`tandoori-shrimp` | $20.00 | Tandoor-grilled shrimp with a yogurt marinade. | Shrimp, Yogurt, Spices | Listed ingredients indicate milk, crustacean shellfish. | Non-vegetarian | — |
| **Mixed Grill**<br>`mixed-grill` | $25.00 | A selection from the tandoor. | Tandoori chicken, Chicken tikka, Seekh kebab, Fish tikka | Listed ingredients indicate milk, fish. | Non-vegetarian | — |
| **Lamb Chops (5)**<br>`lamb-chops-5` | $40.00 | Spice-marinated chops roasted in the tandoor. | Lamb, Spices | — | Non-vegetarian | — |

### Signature Curries · 24

Category ID `curries`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Butter Chicken**<br>`butter-chicken` | $14.00 | — | Chicken, Creamy tomato sauce | Listed ingredients indicate milk. | Non-vegetarian | — |
| **Chicken Tikka Masala**<br>`chicken-tikka-masala` | $14.00 | — | Chicken, Creamy tomato sauce | — | Non-vegetarian | — |
| **Chicken Korma**<br>`chicken-korma` | $14.00 | — | Chicken, Cashews, Cream | Listed ingredients indicate milk, cashews. | Non-vegetarian | — |
| **Chicken Saag**<br>`chicken-saag` | $14.00 | — | Chicken, Spinach, Spices | — | Non-vegetarian | — |
| **Chicken Vindaloo**<br>`chicken-vindaloo` | $14.00 | — | Chicken, Tangy spice sauce | — | Non-vegetarian | — |
| **Chicken Masala**<br>`chicken-masala` | $14.00 | — | Chicken, Onion, Tomato | — | Non-vegetarian | — |
| **Chicken Curry**<br>`chicken-curry` | $14.00 | — | Chicken, Curry sauce | — | Non-vegetarian | — |
| **Lamb Masala**<br>`lamb-masala` | $16.00 | — | Lamb, Onion, Tomato | — | Non-vegetarian | — |
| **Lamb Korma**<br>`lamb-korma` | $16.00 | — | Lamb, Cashews, Cream | Listed ingredients indicate milk, cashews. | Non-vegetarian | — |
| **Lamb Saag**<br>`lamb-saag` | $16.00 | — | Lamb, Spinach, Spices | — | Non-vegetarian | — |
| **Lamb Vindaloo**<br>`lamb-vindaloo` | $16.00 | — | Lamb, Tangy spice sauce | — | Non-vegetarian | — |
| **Lamb Rogan Josh**<br>`lamb-rogan-josh` | $16.00 | — | Lamb, Kashmiri gravy | — | Non-vegetarian | — |
| **Lamb Tikka Masala**<br>`lamb-tikka-masala` | $16.00 | — | Lamb, Creamy tomato sauce | — | Non-vegetarian | — |
| **Goat Masala**<br>`goat-masala` | $16.00 | — | Goat, Onion, Tomato | — | Non-vegetarian | — |
| **Goat Korma**<br>`goat-korma` | $16.00 | — | Goat, Cashews, Cream | Listed ingredients indicate milk, cashews. | Non-vegetarian | — |
| **Goat Saag**<br>`goat-saag` | $16.00 | — | Goat, Spinach, Spices | — | Non-vegetarian | — |
| **Goat Vindaloo**<br>`goat-vindaloo` | $16.00 | — | Goat, Tangy spice sauce | — | Non-vegetarian | — |
| **Goat Curry**<br>`goat-curry` | $16.00 | — | Goat, Curry sauce | — | Non-vegetarian | — |
| **Fish Curry**<br>`fish-curry` | $16.00 | — | Catfish, Onion, Tomato | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Fish Tikka Masala**<br>`fish-tikka-masala` | $16.00 | — | Catfish, Creamy tomato sauce | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Fish Vindaloo**<br>`fish-vindaloo` | $16.00 | — | Catfish, Tangy spice sauce | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Shrimp Curry**<br>`shrimp-curry` | $16.00 | — | Shrimp, Onion, Tomato | Listed ingredients indicate crustacean shellfish. | Non-vegetarian | — |
| **Shrimp Tikka Masala**<br>`shrimp-tikka-masala` | $16.00 | — | Shrimp, Creamy tomato sauce | Listed ingredients indicate crustacean shellfish. | Non-vegetarian | — |
| **Shrimp Vindaloo**<br>`shrimp-vindaloo` | $16.00 | — | Shrimp, Tangy spice sauce | Listed ingredients indicate crustacean shellfish. | Non-vegetarian | — |

### Vegetarian Classics · 10

Category ID `veg`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Malai Kofta**<br>`malai-kofta` | $14.00 | — | Paneer, Potatoes, Creamy sauce | Listed ingredients indicate milk. | Vegetarian | Vegetarian |
| **Chana Masala**<br>`chana-masala` | $14.00 | — | Chickpeas, Onion, Tomato | — | Vegetarian | Vegetarian |
| **Dal Makhani**<br>`dal-makhani` | $14.00 | — | Black lentils, Butter, Cream | Listed ingredients indicate milk. | Vegetarian | Vegetarian |
| **Dal Tadka**<br>`dal-tadka` | $14.00 | — | Yellow lentils, Cumin, Garlic | — | Vegetarian | Vegetarian |
| **Aloo Gobi**<br>`aloo-gobi` | $14.00 | — | Potatoes, Cauliflower, Turmeric | — | Vegetarian | Vegetarian |
| **Punjabi Kadhi**<br>`punjabi-kadhi` | $14.00 | — | Yogurt, Pakoras, Spices | Listed ingredients indicate milk. | Vegetarian | Vegetarian |
| **Baingan Bharta**<br>`baingan-bharta` | $14.00 | — | Roasted eggplant, Onion, Spices | — | Vegetarian | Vegetarian |
| **Saag Paneer**<br>`saag-paneer` | $14.00 | — | Spinach, Paneer | Listed ingredients indicate milk. | Vegetarian | Vegetarian |
| **Paneer Tikka Masala**<br>`paneer-tikka-masala` | $14.00 | — | Paneer, Tomato sauce | Listed ingredients indicate milk. | Vegetarian | Vegetarian |
| **Paneer Makhani**<br>`paneer-makhani` | $14.00 | — | Paneer, Tomato sauce | Listed ingredients indicate milk. | Vegetarian | Vegetarian |

### Rice & Biryani · 6

Category ID `biryani`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Veg Biryani**<br>`veg-biryani` | $12.00 | — | Basmati rice, Mixed vegetables, Spices | — | Vegetarian | — |
| **Chicken Biryani**<br>`chicken-biryani` | $14.00 | — | Basmati rice, Chicken, Spices | — | Non-vegetarian | — |
| **Lamb Biryani**<br>`lamb-biryani` | $16.00 | — | Basmati rice, Lamb, Spices | — | Non-vegetarian | — |
| **Goat Biryani**<br>`goat-biryani` | $16.00 | — | Basmati rice, Goat, Spices | — | Non-vegetarian | — |
| **Shrimp Biryani**<br>`shrimp-biryani` | $16.00 | — | Basmati rice, Shrimp, Spices | Listed ingredients indicate crustacean shellfish. | Non-vegetarian | — |
| **Chicken Fried Rice**<br>`chicken-fried-rice` | $14.00 | Wok-tossed rice with chicken and vegetables. | Rice, Chicken, Vegetables, Soy sauce | Listed ingredients indicate soy. | Non-vegetarian | — |

### Indo-Chinese · 6

Category ID `indochinese`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Chili Paneer**<br>`chili-paneer` | $14.00 | — | Paneer, Peppers, Onion, Indo-Chinese spices | Listed ingredients indicate milk. | Vegetarian | — |
| **Chili Mushroom**<br>`chili-mushroom` | $14.00 | — | Mushroom, Peppers, Onion, Indo-Chinese spices | — | Vegetarian | — |
| **Chili Chicken**<br>`chili-chicken` | $14.00 | — | Chicken, Peppers, Onion, Indo-Chinese spices | — | Non-vegetarian | — |
| **Chili Fish**<br>`chili-fish` | $15.00 | — | Fish, Peppers, Onion, Indo-Chinese spices | Listed ingredients indicate fish. | Non-vegetarian | — |
| **Chili Shrimp**<br>`chili-shrimp` | $18.00 | — | Shrimp, Peppers, Onion, Indo-Chinese spices | Listed ingredients indicate crustacean shellfish. | Non-vegetarian | — |
| **Veg Hakka Noodles**<br>`veg-hakka-noodles` | $12.00 | Stir-fried vegetable noodles. The restaurant also lists a chicken option. | Noodles, Vegetables, Indo-Chinese spices | — | Vegetarian | — |

### Soups · 3

Category ID `soups`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Vegetable Soup**<br>`vegetable-soup` | $5.00 | Mixed vegetables in a light broth. | Mixed vegetables, Broth | — | Vegetarian | — |
| **Tomato Soup**<br>`tomato-soup` | $6.00 | Creamy tomato soup with mild spices. | Tomato, Spices | — | Vegetarian | — |
| **Chicken Soup**<br>`chicken-soup` | $7.00 | Chicken in a savory broth. | Chicken, Broth | — | Non-vegetarian | — |

### Breads · 7

Category ID `breads`. Illustrative fallback image `resimages/rip/chole.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Butter Naan**<br>`butter-naan` | $2.00 | — | Naan, Butter | Listed ingredients indicate milk. | Vegetarian | — |
| **Garlic Naan**<br>`garlic-naan` | $3.00 | — | Naan, Garlic | — | Vegetarian | — |
| **Keema Naan**<br>`keema-naan` | $4.00 | — | Naan, Minced meat | — | Non-vegetarian | — |
| **Onion Kulcha**<br>`onion-kulcha` | $4.00 | — | Kulcha, Onion | — | Vegetarian | — |
| **Roti**<br>`roti` | $2.00 | — | — | — | Vegetarian | — |
| **Aloo Paratha**<br>`aloo-paratha` | $4.00 | — | Paratha, Potatoes | — | Vegetarian | — |
| **Gobhi Paratha**<br>`gobhi-paratha` | $4.00 | — | Paratha, Cauliflower | — | Vegetarian | — |

### Desserts · 4

Category ID `desserts`. Illustrative fallback image `resimages/rip/dishes-wine.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Gulab Jamun (2)**<br>`gulab-jamun-2` | $4.00 | Milk dumplings in rose syrup. | Milk, Rose syrup | Listed ingredients indicate milk. | Vegetarian | — |
| **Ras Malai (2)**<br>`ras-malai-2` | $4.00 | Soft paneer patties in sweetened milk. | Paneer, Milk | Listed ingredients indicate milk. | Vegetarian | — |
| **Kheer**<br>`kheer` | $4.00 | Rice pudding with cardamom and nuts. | Rice, Cardamom, Nuts | The menu lists nuts. Ask which kinds. | Vegetarian | — |
| **Gajar Halwa**<br>`gajar-halwa` | $4.00 | Slow-cooked grated carrot with cardamom. | Carrots, Milk, Nuts, Cardamom | Listed ingredients indicate milk. The menu lists nuts. Ask which kinds. | Vegetarian | — |

### Drinks · 6

Category ID `bar`. Illustrative fallback image `resimages/rip/dining-booths.webp`.

| Dish and ID | Price | Public description | Listed key ingredients | Menu allergen clues / questions | Homepage diet label | Tags and actual photo |
| --- | --- | --- | --- | --- | --- | --- |
| **Masala Chai**<br>`masala-chai` | $1.50 | — | — | — | — | — |
| **Mango Lassi**<br>`mango-lassi` | $1.50 | — | — | — | — | — |
| **Salt Lassi**<br>`salt-lassi` | $3.50 | — | — | — | — | — |
| **Soft Drinks**<br>`soft-drinks` | $2.50 | — | — | — | — | — |
| **Fresh Lime Soda**<br>`fresh-lime-soda` | $4.00 | — | — | — | — | — |
| **Club Soda (1 L)**<br>`club-soda-1-l` | $4.00 | — | — | — | — | — |
