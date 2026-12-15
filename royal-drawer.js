/* Royal India Palace: right-side info panel shared by every theme.
   Links that would leave for royalindiany.com, the Clover store, Google Maps or the jobs page
   open this panel instead, filled with the site's own content (menu, drinks, halls, catering,
   events, reviews, visit). Each theme picks a skin:
     <script src="royal-drawer.js" data-skin="noir" data-scope="all" defer></script>
   data-scope="all" also routes in-page CTAs (Order, Reserve, Catering, Visit…) to the panel,
   for themes whose own sections still carry placeholder copy.
   Only classes prefixed rpx- and the html class rpx-open are used. */
(() => {
  'use strict';
  const me = document.currentScript;
  const SKIN = (me && me.dataset.skin) || 'fiesta';
  const SCOPE = (me && me.dataset.scope) || 'external';
  const EVENT_DETAILS = me?.hasAttribute('data-event-details');
  const BASE = me ? me.src.replace(/[^/]*$/, '') : '';
  const IMG = BASE + 'resimages/rip/';

  /* ---------- content from royalindiany.com ---------- */
  const S = {
    name: 'Royal India Palace',
    street: '118-06 Atlantic Ave', city: 'South Richmond Hill, NY 11419',
    phone: '(718) 846-1800', tel: 'tel:+17188461800',
    email: 'royalindiamgmt@gmail.com',
    hours: 'Open daily · 11:30 AM – 11:00 PM',
    clover: 'https://royalindiapalace.cloveronline.com/',
    maps: 'https://www.google.com/maps/search/?api=1&query=118-06+Atlantic+Ave+South+Richmond+Hill+NY+11419',
    embed: 'https://www.google.com/maps?q=118-06+Atlantic+Ave,+South+Richmond+Hill,+NY+11419&output=embed',
    instagram: 'https://www.instagram.com/royalindiaqueens',
    facebook: 'https://www.facebook.com/61591272161763',
    jobs: 'https://tmt.spotapps.co/job-listings?spot_id=792595',
  };

  const MENU = [
    { id: 'appetizers', name: 'Appetizers', items: [
      ['Vegetable Samosa (2)', 5], ['Vegetable Pakora', 8], ['Paneer Pakora', 9], ['Gobi Manchurian', 12],
      ['Aloo Tikki', 6], ['Masala Fries', 6], ['Crispy Chicken Wings (6)', null], ['Amritsari Fish Fry', 15],
      ['Tawa Fish', 18], ['Punjabi Chole Bhature', 14]] },
    { id: 'chaat', name: 'Chaat', note: '$8 each', items: [
      ['Pani Puri', 8], ['Aloo Tikki Chaat', 8], ['Papri Chaat', 8], ['Samosa Chaat', 8], ['Dahi Bhalla', 8]] },
    { id: 'tandoor', name: 'Tandoori Specialties', items: [
      ['Tandoori Chicken', 16], ['Chicken Tikka', 16], ['Chicken Malai', 17], ['Seekh Kebab', 16],
      ['Malai Soy Chaap', 16], ['Fish Tikka', 18], ['Salmon Tikka', 22], ['Tandoori Shrimp', 20],
      ['Mixed Grill', 25, 'Tandoori chicken, chicken tikka, seekh kebab, fish tikka'], ['Lamb Chops (5)', 40]] },
    { id: 'curries', name: 'Signature Curries', items: [
      ['Chicken', 14, 'Butter Chicken · Tikka Masala · Korma · Saag · Vindaloo · Masala · Curry'],
      ['Lamb', 16, 'Masala · Korma · Saag · Vindaloo · Rogan Josh · Tikka Masala'],
      ['Goat', 16, 'Masala · Korma · Saag · Vindaloo · Curry'],
      ['Fish (catfish)', 16, 'Curry · Tikka Masala · Vindaloo'],
      ['Shrimp', 16, 'Curry · Tikka Masala · Vindaloo']] },
    { id: 'veg', name: 'Vegetarian Classics', note: '$14 each', items: [
      ['Malai Kofta', 14], ['Chana Masala', 14], ['Dal Makhani', 14], ['Dal Tadka', 14], ['Aloo Gobi', 14],
      ['Punjabi Kadhi', 14], ['Baingan Bharta', 14], ['Saag Paneer', 14], ['Paneer Tikka Masala', 14], ['Paneer Makhani', 14]] },
    { id: 'biryani', name: 'Rice & Biryani', items: [
      ['Veg Biryani', 12], ['Chicken Biryani', 14], ['Lamb Biryani', 16], ['Goat Biryani', 16],
      ['Shrimp Biryani', 16], ['Chicken Fried Rice', 14]] },
    { id: 'indochinese', name: 'Indo-Chinese', items: [
      ['Chili Paneer', 14], ['Chili Mushroom', 14], ['Chili Chicken', 14], ['Chili Fish', 15],
      ['Chili Shrimp', 18], ['Veg Hakka Noodles', 12, 'Chicken option available']] },
    { id: 'soups', name: 'Soups', items: [['Vegetable Soup', 5], ['Tomato Soup', 6], ['Chicken Soup', 7]] },
    { id: 'breads', name: 'Breads', items: [
      ['Butter Naan', 2], ['Garlic Naan', 3], ['Keema Naan', 4], ['Onion Kulcha', 4], ['Roti', 2],
      ['Aloo Paratha', 4], ['Gobhi Paratha', 4]] },
    { id: 'desserts', name: 'Desserts', note: '$4 each', items: [
      ['Gulab Jamun (2)', 4], ['Ras Malai (2)', 4], ['Kheer', 4], ['Gajar Halwa', 4]] },
  ];

  const DRINKS = [
    { id: 'beverages', name: 'Beverages', items: [
      ['Masala Chai', 1.5], ['Mango Lassi', 1.5], ['Salt Lassi', 3.5], ['Soft Drinks', 2.5],
      ['Fresh Lime Soda', 4], ['Club Soda (1 L)', 4]] },
    { id: 'beer', name: 'Beer', note: '$7', items: [['Corona · Taj Mahal · Stella Artois · Modelo · Heineken', 7]] },
    { id: 'wine', name: 'Wine', note: '$8', items: [['Pinot Grigio · Chardonnay · Moscato · Rosé · Cabernet Sauvignon · Merlot', 8]] },
    { id: 'spirits', name: 'Spirits', items: [
      ["Jameson · Tito's · Grey Goose · Jose Cuervo · Jack Daniel's", 12],
      ['Hennessy · Casamigos · Teremana · Black Label · Chivas', 15]] },
  ];

  const FEATURED = [
    ['Tandoori Chicken', 16, 'tandoori-chicken'], ['Punjabi Chole Bhature', 14, 'chole'],
    ['Vegetable Samosa (2)', 5, 'samosa'], ['Pani Puri', 8, 'pani-puri'],
  ];

  const HALLS = [
    { name: 'Galaxy Hall 1', guests: 'About 200 guests', img: 'galaxy2',
      text: 'Stage, dance floor, flexible tables and a buffet setup. In-house or outside catering.' },
    { name: 'Skylark Hall 2', guests: 'About 200 guests', img: 'skylark1',
      text: 'Private entrance, stage, dance floor, private bar, buffet setup and flexible seating.' },
    { name: 'Royal Cellar', guests: 'About 100 guests', img: null,
      text: 'The most intimate room: birthdays, showers, engagements, meetings and small receptions.' },
    { name: 'Galaxy + Skylark', guests: 'About 400 guests', img: 'hall-banquet',
      text: 'Both halls together for large receptions, cultural celebrations, corporate events and fundraisers.' },
  ];

  const BAR = [
    ['Beer & Wine', 10, ''], ['Premium', 15, "Tanqueray, Jack Daniel's, Jameson, Bulleit"],
    ['Royal Premium', 25, 'Adds Grey Goose and Woodford Reserve'],
  ];

  const EVENTS = [
    ['Christmas', '2026-12-25'], ["New Year's Eve", '2026-12-31'], ['MLK Day', '2027-01-18'],
    ['Mardi Gras', '2027-02-09'], ["Valentine's Day", '2027-02-14'], ["International Women's Day", '2027-03-08'],
  ];

  const REVIEWS = [
    ['BreakingR', 'The food was delicious and the service was great! Highly recommend if you are in the mood for comfort Indian food'],
    ['Y. David', 'Best Indian buffet on Atlantic ave. The butter Chicken is amazing!'],
    ['Mya G', 'The food was amazing and inexpensive! The service was great.'],
  ];

  /* ---------- helpers ---------- */
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const money = n => n == null ? 'Ask' : '$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const ext = (href, label, cls = 'rpx-btn rpx-btn-line') =>
    `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener" data-rpx-pass>${label}<span class="rpx-ext" aria-hidden="true">↗</span></a>`;
  const call = (cls = 'rpx-btn') => `<a class="${cls}" href="${S.tel}" data-rpx-pass>Call ${S.phone}</a>`;
  const go = (tab, label) => `<button type="button" class="rpx-link" data-rpx-go="${tab}">${label} <span aria-hidden="true">→</span></button>`;
  const head = (kicker, title, lede) =>
    `<div class="rpx-hero rpx-in"><p class="rpx-kicker">${kicker}</p><h2 class="rpx-title" id="rpx-title">${title}</h2>${lede ? `<p class="rpx-lede">${lede}</p>` : ''}</div>`;
  const list = cats => cats.map(c => `
    <section class="rpx-cat rpx-in" id="rpx-cat-${c.id}">
      <h3 class="rpx-h3"><span>${c.name}</span>${c.note ? `<small>${c.note}</small>` : ''}</h3>
      <ul class="rpx-list">${c.items.map(([n, p, d]) => `
        <li><span class="rpx-item"><b>${esc(n)}</b>${d ? `<em>${esc(d)}</em>` : ''}</span><span class="rpx-dots" aria-hidden="true"></span><span class="rpx-price">${money(p)}</span></li>`).join('')}
      </ul>
    </section>`).join('');
  const chips = cats => `<div class="rpx-chips rpx-in" role="list">${cats.map(c =>
    `<button type="button" role="listitem" class="rpx-chip" data-rpx-jump="rpx-cat-${c.id}">${c.name}</button>`).join('')}</div>`;
  const hallCards = () => `<div class="rpx-halls">${HALLS.map(h => `
    <article class="rpx-hall rpx-in">${h.img ? `<img src="${IMG + h.img}.webp" alt="" loading="lazy">` : `<div class="rpx-hall-orn" aria-hidden="true"><img src="${IMG}logo.webp" alt="" loading="lazy"></div>`}
      <div><p class="rpx-kicker">${h.guests}</p><h3 class="rpx-h3"><span>${h.name}</span></h3><p>${h.text}</p></div>
    </article>`).join('')}</div>`;

  function inquiryForm(kind, topic = '') {
    // data-planner sends every event request to the shared planner instead of a form in this panel.
    if (me?.hasAttribute('data-planner')) {
      const view = kind === 'catering' ? 'catering' : /décor/i.test(topic) ? 'decor' : /ballroom/i.test(topic) ? 'ballroom' : 'banquets';
      const agent = { catering: 'catering', banquets: 'banquet', ballroom: 'ballroom', decor: 'décor' }[view];
      return `<div class="rpx-in"${topic ? ' id="rpx-inquiry" tabindex="-1"' : ''}>
        <h3 class="rpx-h3"><span>Plan it with the ${agent} agent</span></h3>
        <p>Answer a few quick questions and your plan fills itself in.</p>
        <div class="rpx-actions"><a class="rpx-btn" href="restaurant.html?view=${view}#planner" data-rpx-pass>Start planning</a></div>
      </div>`;
    }
    const spaces = ['Not sure yet', ...HALLS.map(h => h.name)];
    const types = kind === 'catering'
      ? ['Holiday party', 'Wedding', 'Birthday', 'Corporate', 'Religious or cultural', 'Other']
      : ['Wedding', 'Reception', 'Engagement', 'Birthday', 'Shower', 'Corporate', 'Cultural celebration', 'Other'];
    return `
    <form class="rpx-form rpx-in" data-rpx-form="${kind}"${topic ? ` id="rpx-inquiry" tabindex="-1" data-topic="${esc(topic)}"` : ''}>
      <h3 class="rpx-h3"><span>${topic ? esc(topic) + ' inquiry' : kind === 'catering' ? 'Catering inquiry' : 'Event inquiry'}</span></h3>
      <label>Your name<input name="name" autocomplete="name" required></label>
      <label>Phone<input name="phone" type="tel" autocomplete="tel" required></label>
      <label>Event date<input name="date" type="date"></label>
      <label>Guests<input name="guests" type="number" min="1" max="${kind === 'catering' ? 2000 : 400}" inputmode="numeric"></label>
      <label class="rpx-wide">Event type<select name="type">${types.map(t => `<option>${t}</option>`).join('')}</select></label>
      ${kind === 'catering' ? '' : `<label class="rpx-wide">Preferred space<select name="space">${spaces.map(t => `<option>${t}</option>`).join('')}</select></label>`}
      <label class="rpx-wide">${kind === 'catering' ? 'Menu ideas or notes' : 'Catering & bar preference'}<textarea name="notes" rows="3"></textarea></label>
      <button class="rpx-btn rpx-wide" type="submit">Write the email</button>
      <p class="rpx-fine rpx-wide">This opens your email app with the details filled in, addressed to ${S.email}. Nothing is sent until you press send.</p>
    </form>`;
  }

  /* ---------- views ---------- */
  const VIEWS = {
    order: { tab: 'Order', render: () => `
      ${head('Order online', 'Take us home with you', 'Pickup orders go through our Clover store. Pick your favorites here, then check out on Clover, or call and we’ll have it ready.')}
      <div class="rpx-grid rpx-in">${FEATURED.map(([n, p, img]) => `
        <figure class="rpx-dish"><img src="${IMG + img}.webp" alt="" loading="lazy" width="400" height="400"><figcaption><b>${n}</b><span class="rpx-price">${money(p)}</span></figcaption></figure>`).join('')}
      </div>
      <div class="rpx-actions rpx-in">${ext(S.clover, 'Check out on Clover', 'rpx-btn')}${call('rpx-btn rpx-btn-line')}</div>
      <p class="rpx-fine rpx-in">${S.hours}. Clover opens in a new tab, so this page stays where you left it.</p>
      <div class="rpx-in">${go('menu', 'Browse the full menu')}${go('drinks', 'Drinks & bar')}</div>` },

    menu: { tab: 'Menu', render: () => `
      ${head('Food menu', 'Traditional & fusion', 'North Indian, tandoor, chaat and Indo-Chinese, with prices as listed by the restaurant.')}
      ${chips(MENU)}${list(MENU)}
      <div class="rpx-actions rpx-in">${ext(S.clover, 'Order for pickup', 'rpx-btn')}${go('drinks', 'See the drink menu')}</div>` },

    drinks: { tab: 'Drinks', render: () => `
      ${head('Drink menu', 'Chai to Casamigos', 'From masala chai and lassi to beer, wine and top-shelf spirits.')}
      ${list(DRINKS)}
      <div class="rpx-in">${go('halls', 'Open bar packages for events')}</div>` },

    reserve: { tab: 'Reserve', render: () => `
      ${head('Reservations', 'Make some memories', 'We take reservations by phone. Call us and tell us the day, time and how many are coming.')}
      <div class="rpx-card rpx-big rpx-in">
        <p class="rpx-kicker">Call to reserve</p>
        <a class="rpx-phone" href="${S.tel}" data-rpx-pass>${S.phone}</a>
        <p>${S.hours}</p>
      </div>
      <div class="rpx-card rpx-in">
        <h3 class="rpx-h3"><span>Groups &amp; parties</span></h3>
        <p>Book your private dining space, from an intimate room for 100 to both ballrooms for 400.</p>
        ${go('halls', 'See the event spaces')}
      </div>
      <figure class="rpx-photo rpx-in"><img src="${IMG}dining-booths.webp" alt="Booths in the dining room under a cricket mural" loading="lazy"></figure>` },

    halls: { tab: 'Halls', render: () => `
      ${head('Event space', 'Find the perfect space for your event', 'Family-owned for two generations, with more than 20 years of banquets, from gatherings of 100 to galas of 500.')}
      ${hallCards()}
      <section class="rpx-card rpx-in" id="rpx-packages">
        <h3 class="rpx-h3"><span>Ballroom package</span><small>2-hour minimum</small></h3>
        <p>Round tables, chairs, white linen, coloured napkins, plates, silverware, glassware, serving utensils, buffet setup and warmers, soft drinks, ice, wait, bar and buffet staff, setup and cleanup.</p>
      </section>
      <section class="rpx-cat rpx-in">
        <h3 class="rpx-h3"><span>Open bar</span><small>per person, per hour</small></h3>
        <ul class="rpx-list">${BAR.map(([n, p, d]) => `<li><span class="rpx-item"><b>${n}</b>${d ? `<em>${d}</em>` : ''}</span><span class="rpx-dots" aria-hidden="true"></span><span class="rpx-price">$${p}</span></li>`).join('')}</ul>
      </section>
      <section class="rpx-card rpx-in">
        <h3 class="rpx-h3"><span>Royal Décor Package</span></h3>
        <p>LED lighting, draping in any colour, His &amp; Her thrones, stage setup and skirt, tree-branch centrepieces, table runners, white flower arrangements, flower centrepieces and a backdrop.</p>
      </section>
      ${inquiryForm('event')}` },

    catering: { tab: 'Catering', render: () => `
      ${head('Catering', 'Catering made easy', 'Expertly crafted catering for parties, family events and the holidays. Ask about our special holiday catering package.')}
      <figure class="rpx-photo rpx-in"><img src="${IMG}buffet.webp" alt="Buffet line set up beside the stage in a banquet hall" loading="lazy"></figure>
      <div class="rpx-card rpx-in">
        <h3 class="rpx-h3"><span>What we handle</span></h3>
        <p>Catering, staffing, tables and chairs, linens, buffet setup and décor, at our halls or for your own gathering.</p>
      </div>
      ${inquiryForm('catering')}
      <div class="rpx-actions rpx-in">${call()}</div>` },

    events: { tab: 'Events', render: () => {
      const today = new Date(); today.setHours(0, 0, 0, 0);
      const up = EVENTS.map(([n, d]) => [n, new Date(d + 'T12:00:00')]).filter(([, d]) => d >= today);
      return `
      ${head('Upcoming events', 'Celebrate at the Palace', 'Holiday hours are 11 AM – 11 PM.')}
      <ol class="rpx-events">${up.length ? up.map(([n, d]) => `
        <li class="rpx-in"><span class="rpx-date"><b>${d.toLocaleDateString('en-US', { day: 'numeric' })}</b>${d.toLocaleDateString('en-US', { month: 'short' })}</span>
          <span><b>${n}</b><em>${d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })} · 11 AM – 11 PM</em></span></li>`).join('')
        : `<li class="rpx-in"><span><b>New dates coming soon</b><em>Call ${S.phone} to ask what’s on.</em></span></li>`}
      </ol>
      <div class="rpx-card rpx-in"><h3 class="rpx-h3"><span>Turn moments into memories</span></h3><p>Planning your own celebration? Our halls seat up to 400.</p>${go('halls', 'Plan an event')}</div>`; } },

    visit: { tab: 'Visit', render: () => `
      ${head('Visit us', 'Atlantic Avenue, Queens', 'A family-run Indian restaurant and banquet hall in South Richmond Hill.')}
      <div class="rpx-map rpx-in"><iframe title="Map of Royal India Palace" data-src="${S.embed}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>
      <dl class="rpx-facts rpx-in">
        <div><dt>Address</dt><dd>${S.street}<br>${S.city}</dd></div>
        <div><dt>Hours</dt><dd>${S.hours}</dd></div>
        <div><dt>Phone</dt><dd><a href="${S.tel}" data-rpx-pass>${S.phone}</a></dd></div>
        <div><dt>Email</dt><dd><a href="mailto:${S.email}" data-rpx-pass>${S.email}</a></dd></div>
      </dl>
      <div class="rpx-actions rpx-in">${ext(S.maps, 'Get directions', 'rpx-btn')}${call('rpx-btn rpx-btn-line')}</div>
      <figure class="rpx-photo rpx-in"><img src="${IMG}entrance.webp" alt="The Royal India Palace awning on Atlantic Avenue" loading="lazy"></figure>
      <div class="rpx-in">${go('reviews', 'What guests say')}${go('jobs', 'We’re hiring')}</div>
      <div class="rpx-social rpx-in">${ext(S.instagram, 'Instagram', 'rpx-link')}${ext(S.facebook, 'Facebook', 'rpx-link')}</div>` },

    reviews: { tab: null, parent: 'visit', render: () => `
      ${head('Reviews', 'Five stars on Google', 'A few words from guests, as shown on the restaurant’s site.')}
      ${REVIEWS.map(([who, q]) => `<blockquote class="rpx-quote rpx-in"><span class="rpx-stars" aria-label="5 out of 5 stars">★★★★★</span><p>“${esc(q)}”</p><cite>${esc(who)}</cite></blockquote>`).join('')}
      <div class="rpx-in">${go('visit', 'Plan your visit')}</div>` },

    jobs: { tab: null, parent: 'visit', render: () => `
      ${head('Careers', 'We are hiring', 'Bring your talent to our kitchen.')}
      <figure class="rpx-photo rpx-in"><img src="${IMG}dough.webp" alt="Puri shells ready in the kitchen" loading="lazy"></figure>
      <div class="rpx-card rpx-in"><p>Open roles and applications are handled on our jobs page.</p>
        <div class="rpx-actions">${ext(S.jobs, 'See open roles', 'rpx-btn')}${call('rpx-btn rpx-btn-line')}</div></div>` },
  };

  if (EVENT_DETAILS) {
    const sections = {
      halls: { label: 'Event Spaces', topic: 'Event space', url: 'https://royalindiany.com/event-space' },
      catering: { label: 'Catering', topic: 'Catering', url: 'https://royalindiany.com/catering' },
      ballroom: { label: 'Ballroom Packages', topic: 'Ballroom package', url: 'https://royalindiany.com/ballroom-packages' },
      decor: { label: 'Décor Packages', topic: 'Décor package', url: 'https://royalindiany.com/menus' },
    };
    const eventView = (id, title, lede, content) => {
      const section = sections[id];
      return `
        ${head('Banquets &amp; Events', title, lede)}
        <nav class="rpx-event-switch rpx-in" aria-label="Event planning">${Object.entries(sections).map(([key, item]) =>
          `<button type="button" data-rpx-go="${key}" aria-current="${key === id}">${item.label}</button>`).join('')}</nav>
        <div class="rpx-actions rpx-event-actions rpx-in">
          <button class="rpx-btn" type="button" data-rpx-jump="rpx-inquiry">${id === 'halls' ? 'Ask about availability' : 'Request package details'}</button>
          ${ext(section.url, 'Official details')}
        </div>
        ${content}
        ${inquiryForm(id === 'catering' ? 'catering' : 'event', section.topic)}`;
    };
    const photo = (name, alt) => `<figure class="rpx-photo rpx-event-photo rpx-in"><img src="${IMG + name}.webp" alt="${alt}" loading="lazy"></figure>`;
    const inclusions = (title, groups) => `
      <section class="rpx-card rpx-in">
        <h3 class="rpx-h3">${title}</h3>
        <dl class="rpx-event-groups">${groups.map(([label, description]) =>
          `<div><dt>${label}</dt><dd>${description}</dd></div>`).join('')}</dl>
      </section>`;

    Object.assign(VIEWS, {
      halls: { tab: 'Halls', render: () => eventView('halls', 'Explore event spaces',
        'Compare four layouts, from intimate celebrations for about 100 guests to joined ballrooms for about 400.', `
        ${hallCards()}
        ${inclusions('Plan your setup', [
          ['Venue', 'Ask about room rental, flexible seating, stage and dance floor.'],
          ['Service', 'Discuss staffing, linens, buffet service, catering and décor with the venue team.'],
        ])}`) },
      catering: { tab: 'Catering', render: () => eventView('catering', 'Catering packages',
        'The Palace offers pickup catering in two tray sizes. Request a quote for your menu and event date.', `
        ${photo('buffet', 'Buffet service set up in a Royal India Palace hall')}
        ${inclusions('Pickup tray sizes', [
          ['Half pan', 'Serves approximately 20–35 people.'],
          ['Full pan', 'Serves 60 or more people.'],
        ])}
        ${inclusions('Plan your order', [
          ['Menu &amp; pricing', 'Tell the team how many guests you’re feeding and which dishes you’d like. Prices are available by inquiry.'],
          ['Holiday catering', 'Ask about dates and details for the holiday package.'],
        ])}
        <div class="rpx-actions rpx-in">${ext('https://tmt.spotapps.co/catering?spot_id=792595', 'Official catering inquiry')}</div>`) },
      ballroom: { tab: null, parent: 'halls', render: () => eventView('ballroom', 'Ballroom packages',
        'A two-hour minimum applies. Ask which staffing options are available when you tour.', `
        ${photo('hall-banquet', 'Ballroom arranged for a banquet at Royal India Palace')}
        ${inclusions('What the ballroom package includes', [
          ['Room &amp; table setup', 'Round tables, chairs, white tablecloths and your choice of napkin color.'],
          ['Dining &amp; buffet', 'Place settings, glasses, serving utensils, buffet equipment, soft drinks and ice.'],
          ['Event service', 'Setup and cleanup. Ask about wait, bar and buffet staff.'],
        ])}
        <section class="rpx-card rpx-in">
          <h3 class="rpx-h3">Open bar options</h3>
          <p class="rpx-fine">Published rates per person, per hour</p>
          <ul class="rpx-event-prices">${BAR.map(([name, price, details], i) =>
            `<li><div><b>${esc(name)}</b><p>${esc(i === 0 ? 'Beer includes Taj Mahal, Corona and Modelo. White wines include Chardonnay, Pinot Grigio and Sauvignon Blanc.' : i === 2 ? 'Includes the other tiers and adds Grey Goose and Woodford Reserve.' : details)}</p></div><strong>${money(price)}</strong></li>`).join('')}</ul>
        </section>`) },
      decor: { tab: null, parent: 'halls', render: () => eventView('decor', 'Décor packages',
        'Coordinate the stage, lighting, draping and table accents with your event colors.', `
        ${photo('hall-gold', 'Gold-accented banquet setup at Royal India Palace')}
        ${inclusions('Royal décor package inclusions', [
          ['Stage &amp; backdrop', 'Stage setup and skirting, paired throne chairs and a backdrop.'],
          ['Lighting &amp; draping', 'LED accent lighting and draping in your preferred color.'],
          ['Tables &amp; florals', 'Table runners, branch or floral centerpieces and white flower arrangements.'],
        ])}`) },
    });
  }
  const ALIAS = { packages: ['halls', 'rpx-packages'], decor: ['halls', 'rpx-packages'], about: ['visit'] };

  /* ---------- link routing ---------- */
  function fromUrl(href) {
    let u; try { u = new URL(href, location.href); } catch { return null; }
    if (!/^https?:$/.test(u.protocol)) return null;
    const h = u.hostname.replace(/^www\./, ''), p = u.pathname.toLowerCase();
    if (h.endsWith('cloveronline.com')) return 'order';
    if (h.endsWith('spotapps.co')) return 'jobs';
    if (h === 'maps.google.com' || (/^google\./.test(h) && p.startsWith('/maps'))) return 'visit';
    if (/^google\./.test(h) && p === '/search' && /royal.?india/i.test(decodeURIComponent(u.search))) return 'reviews';
    if (h === 'royalindiany.com') {
      if (/drink|bar/.test(p)) return 'drinks';
      if (/menu/.test(p)) return 'menu';
      if (/cater/.test(p)) return 'catering';
      if (/package|decor/.test(p)) return 'packages';
      if (/event-space|space|private|group|party|ballroom|hall/.test(p)) return 'halls';
      if (/event/.test(p)) return 'events';
      if (/reserv/.test(p)) return 'reserve';
      if (/order/.test(p)) return 'order';
      if (/job|career/.test(p)) return 'jobs';
      return 'visit';
    }
    return null;
  }
  const RULES = [
    [/cater|quote/i, 'catering'],
    [/private|banquet|events?\b|hall|wedding|durbar|ballroom|enquire|inquir/i, 'halls'],
    [/reserv|book a table|book seats|\btable\b/i, 'reserve'],
    [/order|\bbag\b|pickup|takeout|to go/i, 'order'],
    [/drink|\bbar\b/i, 'drinks'],
    [/menu|signature/i, 'menu'],
    [/visit|direction|find us|location|riverside|main street|hours/i, 'visit'],
    [/review|kind words/i, 'reviews'],
  ];
  function fromText(a) {
    const t = (a.getAttribute('aria-label') || a.textContent || '').replace(/\s+/g, ' ').trim();
    if (!t || t.length > 40) return null;
    for (const [re, v] of RULES) if (re.test(t)) return v;
    return null;
  }
  function route(a) {
    if (a.hasAttribute('data-rpx-pass') || a.closest('.rpx')) return null;
    if (a.dataset.rp) return a.dataset.rp;
    const href = a.getAttribute('href') || '';
    if (/^https?:/i.test(href) || href.startsWith('//')) return fromUrl(href);
    if (SCOPE === 'all' && href.startsWith('#') && href !== '#top' && !href.startsWith('#i-')) return fromText(a);
    return null;
  }

  /* ---------- build ---------- */
  let root, panel, body, tabs, lastFocus = null, current = null, closeTimer = 0;
  function build() {
    if (!document.querySelector('link[data-rpx-css]')) {
      const l = document.createElement('link');
      l.rel = 'stylesheet'; l.href = BASE + 'royal-drawer.css'; l.dataset.rpxCss = '';
      document.head.appendChild(l);
    }
    root = document.createElement('div');
    root.className = 'rpx'; root.dataset.skin = SKIN; root.hidden = true;
    root.innerHTML = `
      <div class="rpx-scrim" data-rpx-close></div>
      <aside class="rpx-panel" role="dialog" aria-modal="true" aria-labelledby="rpx-title" tabindex="-1" data-lenis-prevent>
        <div class="rpx-orn" aria-hidden="true"></div>
        <header class="rpx-head">
          <span class="rpx-brand"><img src="${IMG}logo.webp" alt="" width="40" height="40"><span>Royal India<br>Palace</span></span>
          <button type="button" class="rpx-x" data-rpx-close aria-label="Close panel"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
        </header>
        <nav class="rpx-tabs" aria-label="Royal India Palace info">${Object.entries(VIEWS).filter(([, v]) => v.tab).map(([k, v]) =>
          `<button type="button" class="rpx-tab" data-rpx-go="${k}">${v.tab}</button>`).join('')}</nav>
        <div class="rpx-body"></div>
        <footer class="rpx-foot"><a class="rpx-btn" href="${S.tel}" data-rpx-pass>Call ${S.phone}</a><span>${S.hours}</span></footer>
      </aside>`;
    document.body.appendChild(root);
    panel = root.querySelector('.rpx-panel');
    body = root.querySelector('.rpx-body');
    tabs = root.querySelector('.rpx-tabs');
    const edge = () => tabs.classList.toggle('is-end', tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 4);
    tabs.addEventListener('scroll', edge, { passive: true }); addEventListener('resize', edge);
    requestAnimationFrame(edge);

    root.addEventListener('click', e => {
      const t = e.target.closest('[data-rpx-close],[data-rpx-go],[data-rpx-jump]');
      if (!t) return;
      if (t.hasAttribute('data-rpx-close')) return close();
      if (t.dataset.rpxGo) {
        const isEventSwitch = t.closest('.rpx-event-switch');
        if (isEventSwitch && t.dataset.rpxGo === current) return;
        show(t.dataset.rpxGo);
        if (isEventSwitch) body.querySelector('.rpx-event-switch [aria-current="true"]')?.focus({ preventScroll: true });
        return;
      }
      const sec = root.querySelector('#' + t.dataset.rpxJump);
      if (sec) {
        if (sec.matches('.rpx-form')) sec.focus({ preventScroll: true });
        body.scrollTo({ top: sec.offsetTop - body.offsetTop - 8, behavior: calm() ? 'auto' : 'smooth' });
      }
    });
    root.addEventListener('submit', e => {
      const f = e.target.closest('[data-rpx-form]');
      if (!f) return;
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const kind = f.dataset.rpxForm === 'catering' ? 'Catering' : 'Event';
      const topic = f.dataset.topic;
      const subj = `${topic || kind} inquiry: ${d.type || ''}${d.date ? ' on ' + d.date : ''}`;
      const lines = [
        `Hello Royal India Palace,`, ``, `I'd like to ask about ${kind === 'Catering' ? 'catering' : 'an event at the Palace'}.`, ``,
        `Name: ${d.name}`, `Phone: ${d.phone}`, d.date ? `Date: ${d.date}` : null, d.guests ? `Guests: ${d.guests}` : null,
        topic ? `Topic: ${topic}` : null, `Event type: ${d.type}`, d.space ? `Preferred space: ${d.space}` : null, d.notes ? `Notes: ${d.notes}` : null,
        ``, `Thank you!`,
      ].filter(x => x !== null);
      location.href = `mailto:${S.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join('\n'))}`;
    });
    root.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.stopPropagation(); close(); return; }
      if (e.key !== 'Tab') return;
      const f = [...panel.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,iframe,[tabindex="0"]')].filter(el => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.dataset.motion === 'off' || document.body.dataset.motion === 'off' ||
    document.documentElement.classList.contains('no-motion') || document.body.classList.contains('no-motion');

  function show(id) {
    let anchor = null;
    if (EVENT_DETAILS && id === 'packages') id = 'ballroom';
    if (!VIEWS[id] && ALIAS[id]) [id, anchor] = ALIAS[id];
    const v = VIEWS[id] || VIEWS.order;
    current = VIEWS[id] ? id : 'order';
    root.dataset.view = current;
    root.classList.toggle('rpx-event-details', Boolean(EVENT_DETAILS) && ['halls', 'catering', 'ballroom', 'decor'].includes(current));
    body.innerHTML = `<div class="rpx-view">${v.render()}</div>`;
    body.querySelectorAll('.rpx-in').forEach((el, i) => el.style.setProperty('--i', Math.min(i, 12)));
    const tabId = v.tab ? current : v.parent;
    tabs.querySelectorAll('.rpx-tab').forEach(b => {
      const on = b.dataset.rpxGo === tabId;
      b.setAttribute('aria-current', on ? 'true' : 'false');
      if (on) b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
    });
    const map = body.querySelector('iframe[data-src]');
    if (map) map.src = map.dataset.src;
    body.scrollTo({ top: 0, behavior: 'instant' });
    if (anchor) requestAnimationFrame(() => {
      const sec = body.querySelector('#' + anchor);
      if (sec) body.scrollTo({ top: sec.offsetTop - body.offsetTop - 8 });
    });
  }

  function closeHostMenus() {
    document.querySelectorAll('[aria-expanded="true"][aria-controls]').forEach(btn => {
      if (btn.closest('.rpx')) return;
      const id = btn.getAttribute('aria-controls');
      if (!/drawer|menu|nav|sheet|panel/i.test(id) || /^rpx/.test(id)) return;
      const box = document.getElementById(id);
      const x = box && box.querySelector('[id*="lose" i],[class*="close" i],button[aria-label*="close" i]');
      (x || btn).click();
    });
  }

  function open(id, trigger) {
    if (!root) build();
    clearTimeout(closeTimer);
    const wasOpen = !root.hidden && root.classList.contains('is-open');
    if (!wasOpen) {
      lastFocus = document.activeElement;
      if (EVENT_DETAILS && trigger) {
        const disclosure = trigger.closest('#banquetNav');
        if (disclosure) {
          lastFocus = disclosure.querySelector('summary');
          disclosure.open = false;
        } else if (trigger.closest('#drawer')) {
          lastFocus = document.getElementById('menuBtn') || lastFocus;
        }
      }
      closeHostMenus();
      root.hidden = false;
      root.classList.toggle('is-calm', calm());
    }
    show(id || 'order');
    if (!wasOpen) {
      document.documentElement.classList.add('rpx-open');
      void root.offsetWidth;
      root.classList.add('is-open');
      setTimeout(() => panel.focus({ preventScroll: true }), 30);
    } else {
      panel.focus({ preventScroll: true });
    }
  }

  function close() {
    if (!root || root.hidden) return;
    root.classList.remove('is-open');
    document.documentElement.classList.remove('rpx-open');
    closeTimer = setTimeout(() => {
      root.hidden = true;
      const map = root.querySelector('iframe[src]');
      if (map) map.removeAttribute('src');
    }, calm() ? 0 : 620);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  /* Capture phase, so a theme's own handlers on the same link don't also run. */
  window.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href], [data-rp]');
    if (!a) return;
    const id = route(a);
    if (id) {
      e.preventDefault(); e.stopImmediatePropagation();
      open(id, a);
      return;
    }
    // Any other outside link (Instagram, Facebook…) opens in a new tab, so the page itself never navigates away.
    const href = a.getAttribute('href') || '';
    if (/^https?:/i.test(href) && !a.closest('.rpx')) {
      try {
        if (new URL(href, location.href).origin !== location.origin && !a.target) { a.target = '_blank'; a.rel = 'noopener'; }
      } catch { /* ignore */ }
    }
  }, true);

  window.RoyalPanel = { open, close };
  const hash = location.hash.match(/^#rp-(\w+)/);
  if (hash) addEventListener('load', () => open(hash[1]));
})();
