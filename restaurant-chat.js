/* The chat button at the bottom right of every page.

   It opens the Palace host (restaurant-concierge.js), who helps with the whole restaurant and starts from the
   page, or the part of the homepage, the guest is looking at. On a service page it opens that service's agent
   (restaurant-planner.js). The host brings in an agent when the guest talks about an event, and the agents
   answer everyday questions through the host.

   In the menu and the bag, and whenever something is added, MenuAssist takes over (restaurant-order-agent.js)
   and sees the order through. Pages that do not load that file keep the host everywhere.
   data-order-start opens MenuAssist at the next step, and data-order-ask="..." asks it a question.

   Anything with data-chat="catering", "banquets", "ballroom" or "decor" opens that agent too. */
window.RestaurantChat = (() => {
  const R = window.Restaurant, data = R.data, Planner = window.RestaurantPlanner;
  const concierge = window.RestaurantConcierge.create();
  const agent = window.RestaurantOrder?.create(); // MenuAssist, on the pages that load it
  const root = document.documentElement;
  const info = window.RestaurantServices?.info || {};
  const find = selector => document.querySelector(selector);
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';
  const session = {
    get(key) { try { return sessionStorage.getItem(key); } catch { return null; } },
    set(key, value) { try { sessionStorage.setItem(key, value); } catch { /* Private browsing: forget it. */ } }
  };
  const mark = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm7 11c0 2.7-1.3 4-4 4 2.7 0 4 1.3 4 4 0-2.7 1.3-4 4-4-2.7 0-4-1.3-4-4Z"/></svg>';
  // A covered dish, for MenuAssist.
  const dome = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4.2a1.5 1.5 0 0 1 1.4 2A8 8 0 0 1 20 14H4a8 8 0 0 1 6.6-7.8A1.5 1.5 0 0 1 12 4.2ZM3 15.8h18v1.7H3Z"/></svg>';
  const SERVICES = { catering: 'Catering', banquets: 'A banquet hall', ballroom: 'A ballroom reception', decor: 'Décor' };

  document.body.insertAdjacentHTML('beforeend', `
    <div class="chat sx" id="palaceChat">
      <p class="chat-hello" hidden><button type="button" class="chat-hello-open" data-chat-open></button><button type="button" class="chat-hello-x" aria-label="Dismiss this message">×</button></p>
      <button type="button" class="chat-button" data-chat-open aria-expanded="false" aria-controls="chatPanel" aria-label="Chat with the Palace">${mark}<span>Chat</span></button>
      <div class="chat-panel" id="chatPanel" role="dialog" aria-label="Chat with the Palace" tabindex="-1" inert>
        <div class="chat-view" data-view="agent" hidden></div>
        <div class="chat-view" data-view="host" hidden></div>
        ${agent ? '<div class="chat-view" data-view="order" hidden></div>' : ''}
      </div>
      ${agent ? '<div class="oa-note" role="status"></div>' : ''}
    </div>`);
  const chat = find('#palaceChat'), panel = chat.querySelector('.chat-panel');
  const button = chat.querySelector('.chat-button'), hello = chat.querySelector('.chat-hello');
  const views = Object.fromEntries([...panel.children].map(view => [view.dataset.view, view]));
  const closeButton = '<button type="button" class="chat-close" data-chat-close aria-label="Close chat"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  let pageService = '', service = '', planner = null, opener = null, hostReady = false;

  /* ---------- where the guest is ---------- */
  const PAGES = { menu: 'menu', offers: 'offers', events: 'calendar', rewards: 'rewards', 'gift-cards': 'gift-cards', reservations: 'reserve', contact: 'visit', locations: 'visit', help: 'visit',
    about: 'about', careers: 'careers', bag: 'bag', catering: 'catering', banquets: 'planning', ballroom: 'planning', decor: 'planning', celebrate: 'planning', 'my-events': 'planning' };
  const onHome = Boolean(find('#homeHeroTitle'));
  const pageView = new URLSearchParams(location.search).get('view') || 'locations';
  const pagePlace = onHome ? 'welcome' : PAGES[pageView] || 'welcome';
  // The combo section: a sharing table, or a plate with its drink.
  const chosenMeal = () => { const [, type, id] = /^(feast|combo)-tab-(.+)$/.exec(find('.sx-meals [data-meal][aria-pressed="true"]')?.id) || []; return id && { type, id }; };
  const viewedFeast = () => {
    const feast = R.feastsFor()[find('.sx-tables [data-feast][aria-selected="true"]')?.dataset.feast];
    return feast && { type: 'feast', id: feast.id };
  };
  const viewedCombo = () => {
    const combo = R.combosFor()[find('.sx-combo.is-on')?.dataset.combo];
    return combo && { type: 'combo', id: combo.id };
  };
  const viewedDish = () => { const id = find('#sigFeat [data-add]')?.dataset.add; return id && { type: 'dish', id }; };
  const tabOf = name => find(name + ' [role="tab"][aria-selected="true"]')?.id;
  // In page order. The last one across the middle of the screen wins, so a card inside a section beats the section.
  const PARTS = [
    ['#signature', 'dish', viewedDish], ['#rooms-bar', 'drinks'], ['#rooms-dining', 'menu'], ['#rooms-counter', 'tandoor'], ['#experiences', 'halls'], ['#rooms-catering', 'catering'],
    ['#rooms-reserve', 'reserve'], ['#gallery', 'menu'], ['.sx-meals', () => chosenMeal()?.type === 'combo' ? 'combos' : 'tables', chosenMeal], ['.sx-tables', 'tables', viewedFeast], ['.sx-combos', 'combos', viewedCombo],
    ['#upcoming', () => ({ offersEventsTab: 'calendar', offersGiftCardsTab: 'gift-cards' })[tabOf('#upcoming')] || 'offers'], ['.sx-rewards', 'rewards'], ['#plan-events', 'planning'],
    ['#palace-gallery', () => ({ photosHallsTab: 'halls', photosDiningTab: 'reserve' })[tabOf('#palace-gallery')] || 'menu'], ['#reviews', 'reviews'], ['#contact', 'visit']
  ];
  // Inside the full-screen menu: the dish whose details are open, or else the menu on show.
  function lookInMenu() {
    // The first dish is open beside the list before anyone picks one, so only a picked dish counts.
    const id = find('#bkInfo[data-chosen]') && find('#bookMenuPage [data-row-details][aria-expanded="true"]')?.dataset.rowDetails;
    if (id) return ['menu-dish', { type: 'dish', id }];
    return [{ bar: 'drinks', offers: 'combos' }[find('#bookKitchens [aria-selected="true"]')?.dataset.kitchen] || 'menu'];
  }
  function lookAround() {
    if (root.classList.contains('book-open')) return lookInMenu();
    const middle = innerHeight * .5;
    let seen = [pagePlace];
    PARTS.forEach(([selector, place, looking]) => {
      const box = find(selector)?.getBoundingClientRect();
      if (box && box.height && box.top <= middle && box.bottom > middle) seen = [typeof place === 'function' ? place() : place, looking?.() || undefined];
    });
    return seen;
  }

  /* ---------- drawing an answer ---------- */
  const photoOf = dish => dish.dishPhoto ? dish.image : dish.samplePhoto;
  const dishName = dish => onHome ? `<button type="button" class="chat-item-name" data-open-menu data-dish="${e(dish.id)}" aria-haspopup="dialog">${e(dish.name)}</button>`
    : `<a class="chat-item-name" href="${e(route('menu') + '&dish=' + dish.id)}" data-rpx-pass>${e(dish.name)}</a>`;
  const item = (photo, name, line, add) => `<li class="chat-item">${photo ? `<img src="${e(photo)}" alt="" width="64" height="64">` : ''}<div>${name}<small>${line}</small></div>${add}</li>`;
  const addButton = (attrs, name) => `<button type="button" class="chat-add" ${attrs} aria-label="Add ${e(name)} to your order"><span>Add</span></button>`;
  function drawItems(said) {
    const dishes = new Map(R.menuFor().map(dish => [dish.id, dish])), together = said.total != null; // a whole meal is added in one tap
    const rows = [
      ...(said.feasts || []).map(({ id, n }) => {
        const feast = R.feastsFor().find(entry => entry.id === id);
        return item(`resimages/${feast.image}.webp`, `<b class="chat-item-name">${n > 1 ? n + ' × ' : ''}${e(feast.title)}</b>`, `${money(feast.price * n)} · feeds ${feast.serves * n}`, together ? '' : addButton(`data-chat-feast="${e(id)}" data-n="${n}"`, feast.title));
      }),
      ...(said.combos || []).map(id => {
        const combo = R.combosFor().find(entry => entry.id === id);
        return item(combo.image, `<b class="chat-item-name">${e(combo.title)}</b>`, money(combo.items.reduce((sum, dish) => sum + (dish.price || 0), 0)), addButton(`data-chat-combo="${e(id)}"`, combo.title));
      }),
      ...(said.dishes || []).map(({ id, n }) => {
        const dish = dishes.get(id), photo = photoOf(dish);
        return item(photo && `resimages/${photo}.webp`, (n > 1 ? `<span class="chat-n">${n} ×</span> ` : '') + dishName(dish), dish.price == null ? 'Ask for the price' : money(dish.price * n), together || dish.price == null ? '' : addButton(`data-chat-dish="${e(id)}" data-n="${n}"`, dish.name));
      })
    ];
    if (!rows.length) return null;
    const box = document.createElement('div');
    box.className = 'chat-items' + (together ? ' is-meal' : '');
    box.innerHTML = `<ul>${rows.join('')}</ul>`;
    return box;
  }
  function drawLinks(links = []) {
    return links.filter(link => link.url).map(({ label, url, menu, category }) => menu && onHome
      ? `<button type="button" class="sx-chip chat-go" data-open-menu data-cat="${e(category || '')}" aria-haspopup="dialog">${e(label)}</button>`
      : `<a class="sx-chip chat-go" href="${e(url)}"${/^https:/.test(url) ? ' target="_blank" rel="noopener"' : ''} data-rpx-pass>${e(label)}</a>`).join('');
  }
  const drawServices = (ids = []) => ids.map(id => `<a class="sx-chip" href="${e(route(id))}#planner" data-chat="${id}" data-rpx-pass>${e(SERVICES[id])}</a>`).join('');
  const drawAsks = (asks = []) => asks.map(text => `<button type="button" class="sx-chip" data-chat-say="${e(text)}">${e(text)}</button>`).join('');

  /* ---------- the event agents ---------- */
  function showView(name) {
    Object.entries(views).forEach(([id, view]) => { view.hidden = id !== name; });
  }
  // The agents and the event pages share one plan. An agent starts from it, and only what changes in the chat goes back.
  function sharePlan(holder) {
    const Cart = window.RestaurantEventCart;
    if (!Cart) return;
    const plan = Cart.plan, hall = plan.place === 'hall' && Cart.hallOf(plan);
    const occasion = plan.occasion && Planner.understand(plan.occasion, { today: Cart.today() }).occasion;
    R.write('event-plan', { ...(R.read('event-plan', null) || {}), ...(occasion ? { occasion } : {}), ...(plan.date ? { date: plan.date } : {}), ...(plan.occasion || plan.date ? { guests: plan.guests } : {}), ...(hall ? { hall: hall.name } : {}) });
    let last = null;
    holder.addEventListener('planner:change', event => {
      const now = Cart.fromChat(event.detail.plan), before = last;
      last = now;
      if (!before) return;
      const changes = Object.fromEntries(Object.entries(now).filter(([key, value]) => before[key] !== value));
      if (Object.keys(changes).length) Cart.set(changes);
    });
  }
  function mountAgent(id, options = {}) {
    const holder = document.createElement('div');
    holder.className = 'chat-hold';
    views.agent.replaceChildren(holder);
    service = id;
    sharePlan(holder);
    planner = Planner.mount(holder, { service: id, info: info[id],
      // Lets an event agent answer "are you open now?" or "how much is butter chicken?" without losing the plan.
      aside(text, sure) {
        const said = concierge.aside(text, sure);
        if (!said) return null;
        const extra = document.createElement('div');
        extra.className = 'chat-extra';
        const items = drawItems({ ...said, total: undefined }), links = drawLinks(said.links);
        if (items) extra.append(items);
        if (links) extra.insertAdjacentHTML('beforeend', `<p class="chat-extra-links">${links}</p>`);
        return { text: said.text.replace(/ How many are eating\?$/, ''), extra: extra.childElementCount ? extra : null };
      }, ...options });
    const head = holder.querySelector('.sx-agent-head');
    head.insertAdjacentHTML('beforeend', closeButton);
    head.querySelector('p').insertAdjacentHTML('beforeend', ' · <button type="button" class="sx-quiet" data-chat-host>Ask something else</button>');
    return planner;
  }

  /* ---------- opening and closing ---------- */
  const isOpen = () => chat.classList.contains('is-open');
  function open(id, { menuAssist = false } = {}) {
    quiet();
    if (!isOpen()) opener = document.activeElement;
    if (id && id !== service) mountAgent(id);
    if (id) { showView('agent'); planner.start(); }
    else {
      showView('host');
      openHost();
      const name = menuAssist ? 'MenuAssist' : agent ? 'AI Assist' : 'Palace host';
      inHost('#hostTitle').textContent = name;
      inHost('.sx-log').setAttribute('aria-label', `Conversation with ${menuAssist || agent ? name : 'the ' + name}`);
    }
    show();
  }
  function show(name) {
    quiet();
    if (!isOpen() && document.activeElement !== opener) opener = document.activeElement;
    if (name) showView(name);
    if (isOpen()) return;
    chat.classList.add('is-open');
    root.classList.add('chat-open');
    panel.inert = false;
    button.setAttribute('aria-expanded', 'true');
    panel.focus({ preventScroll: true });
  }
  function close() {
    if (!isOpen()) return;
    chat.classList.remove('is-open');
    root.classList.remove('chat-open');
    panel.inert = true;
    button.setAttribute('aria-expanded', 'false');
    const target = opener && opener !== document.body && opener.isConnected && !panel.contains(opener) && !hello.contains(opener) ? opener : button;
    target.focus({ preventScroll: true });
  }

  /* ---------- the host ---------- */
  const turns = { host: 0, order: 0 };
  const inHost = selector => views.host.querySelector(selector);
  const viewName = view => view === views.order ? 'order' : 'host';
  function bubble(text, who, view = views.host) {
    const log = view.querySelector('.sx-log'), line = document.createElement('p');
    line.className = 'sx-line sx-' + who;
    line.textContent = text;
    log.append(line);
    log.scrollTo?.({ top: log.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
    return line;
  }
  async function say(said, view = views.host) {
    const name = viewName(view), id = ++turns[name], log = view.querySelector('.sx-log'), reply = view.querySelector('.sx-reply');
    const hadFocus = panel.contains(document.activeElement) && !document.activeElement.matches('input,.chat-close');
    reply.innerHTML = '';
    log.querySelectorAll('.sx-typing').forEach(old => old.remove());
    // A note about a dish on screen gives way to the next one.
    if (said.quiet) while (log.lastElementChild?.matches('.is-quiet')) log.lastElementChild.remove();
    const pause = async length => {
      const dots = document.createElement('p');
      dots.className = 'sx-line sx-agent-line sx-typing';
      dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = '<i></i><i></i><i></i>';
      log.append(dots);
      log.scrollTo?.({ top: log.scrollHeight });
      await new Promise(resolve => setTimeout(resolve, calm() ? 0 : Math.min(900, 340 + length * 4)));
      dots.remove();
      return id === turns[name];
    };
    const text = said.text || said.then || '';
    if (!await pause(text.length)) return;
    const line = bubble(text, 'agent-line', view), items = drawItems(said);
    if (said.quiet) line.classList.add('is-quiet');
    if (items) log.append(items);
    // MenuAssist answers, then asks the next thing it needs.
    if (said.text && said.then) {
      if (!await pause(0)) return;
      bubble(said.then, 'agent-line', view);
    }
    if (said.ticket) drawTicket(log); else if (said.bill) drawBill(log);
    const links = (said.links || []).filter(link => !(link.menu && root.classList.contains('book-open')));
    reply.innerHTML = (said.total == null ? '' : `<button type="button" class="sx-btn sx-solid chat-all" data-chat-say="Add it all to my order">Add it all · ${money(said.total)}</button>`) + drawLinks(links) + drawAsks(said.asks) + drawServices(said.services)
      + (agent && view === views.host && R.bag.length && links.some(link => /view=bag/.test(link.url)) ? '<button type="button" class="sx-chip" data-order-start>Finish with MenuAssist</button>' : '');
    reply.hidden = !reply.children.length;
    [...reply.children].forEach((chip, index) => chip.style.setProperty('--i', index));
    if (view === views.order) paintStrip();
    if (hadFocus) reply.hidden ? log.focus({ preventScroll: true }) : reply.focus({ preventScroll: true });
    // Keep the start of a long answer in view.
    const top = log.scrollTop + line.getBoundingClientRect().top - log.getBoundingClientRect().top - 14;
    log.scrollTo?.({ top, behavior: calm() ? 'auto' : 'smooth' });
  }
  const showTopic = () => { const topic = inHost('#hostTopic'); if (topic) topic.textContent = concierge.topic; };
  function openHost() {
    const [place, looking] = lookAround();
    if (!hostReady) {
      hostReady = true;
      views.host.innerHTML = `<div class="chat-hold"><section class="sx-agent" aria-labelledby="hostTitle">
        <header class="sx-agent-head"><span class="sx-agent-mark" aria-hidden="true">${mark}</span>
          <div><h2 id="hostTitle">${agent ? 'AI Assist' : 'Palace host'}</h2><p>${agent ? 'Ask about anything on this website' : 'Virtual assistant for <span id="hostTopic"></span>'}</p></div>${closeButton}</header>
        <div class="sx-log" role="log" tabindex="0"></div>
        <div class="sx-reply" role="group" aria-label="Suggestions" tabindex="-1"></div>
        <form class="sx-say"><label class="rp-sr-only" for="hostInput">Ask anything about the Palace</label>
          <input id="hostInput" name="message" maxlength="400" autocomplete="off" placeholder="Ask me anything">
          <button type="submit" class="sx-btn sx-solid">Send</button></form></section></div>`;
      const form = inHost('form');
      form.addEventListener('submit', event => {
        event.preventDefault();
        const text = form.elements.message.value.trim();
        if (!text) return;
        form.elements.message.value = '';
        hear(text);
      });
      say(concierge.open(place, looking));
    } else {
      const fresh = concierge.open(place, looking, true); // null when the guest is still in the same place
      if (fresh) say(fresh);
    }
    showTopic();
  }
  async function hear(text) {
    if (window.RestaurantMenu?.browseRequest?.(text)) return;
    const [place, looking] = lookAround();
    concierge.look(place, looking);
    showTopic();
    bubble(text, 'guest-line');
    if (agent && ORDERING.test(text)) {
      inHost('.sx-reply').innerHTML = '';
      bubble('MenuAssist takes the orders. Here it is.', 'agent-line');
      return openOrder(text);
    }
    const said = concierge.reply(text);
    if (said.handOver) return handOver(said.handOver, text);
    if (said.unknown) {
      const id = ++turns.host, live = await Planner.askLive({ service: 'host', message: text, page: place });
      if (id !== turns.host) return;
      if (live) return say({ text: live });
    }
    say(said);
  }
  // Takes the guest's own words along, so the agent does not ask for what they already said.
  function handOver(id, text, view = views.host) {
    if (pageService && id !== pageService) {
      session.set('palace-chat-said', text);
      location.href = route(id) + '#planner';
      return;
    }
    view.querySelector('.sx-reply').innerHTML = '';
    bubble(`That’s one for our ${Planner.AGENTS[id].name}.`, 'agent-line', view);
    open(id);
    planner.hear(text);
  }

  /* ---------- MenuAssist, who takes the order ---------- */
  const ORDERING = /\border (?:online|ahead|food|now|something|dinner|lunch|takeout|delivery|pickup)\b|\b(?:place|start|make|finish|complete) (?:an |my |the )?order\b|^\W*(?:i(?:'d|’d)? (?:want|like|would like) to |can i |help me )?order\W*$|\bcheck ?out\b/i;
  const orderPage = ['menu', 'bag'].includes(pagePlace);
  const ordering = () => Boolean(agent) && (onHome || orderPage || root.classList.contains('book-open'));
  // What the button says on each page: the guest's question, then the offer to help.
  const ASKS = {
    order: ['Hungry?', 'Let me help!'], bag: ['Ready to order?', 'Let me help!'],
    offers: ['Want the best deal?', 'Let me find it!'], calendar: ['What’s coming up?', 'Let me show you!'],
    rewards: ['What could you earn?', 'Let me show you!'], 'gift-cards': ['Need a gift?', 'Let me help!'],
    reserve: ['Need a table?', 'Let me help!'], visit: ['Coming to see us?', 'Let me help!'],
    about: ['Curious about us?', 'Just ask me!'], careers: ['Want to join us?', 'Let me help!'],
    catering: ['Feeding a crowd?', 'Let me help!'], banquets: ['Looking for a hall?', 'Let me help!'],
    ballroom: ['Planning a reception?', 'Let me help!'], decor: ['Dreaming up décor?', 'Let me help!'],
    planning: ['Planning a party?', 'Let me help!'], help: ['Got a question?', 'Let me help!'], welcome: ['Need a hand?', 'Let me help!']
  };
  const inOrder = selector => views.order.querySelector(selector);
  const note = chat.querySelector('.oa-note');
  let queued = null, stale = false, orderReady = false, seenBag = agent?.snapshot(), dismissed = 0, noteTimer;

  function readyOrder() {
    if (orderReady) return false;
    orderReady = true;
    views.order.innerHTML = `<div class="chat-hold"><section class="sx-agent oa" aria-labelledby="assistTitle">
      <header class="sx-agent-head"><span class="sx-agent-mark" aria-hidden="true">${dome}</span>
        <div><h2 id="assistTitle">MenuAssist</h2><p>Takes your order · <button type="button" class="sx-quiet" data-chat-host>Ask something else</button></p></div>${closeButton}</header>
      <div class="oa-strip" hidden></div>
      <div class="sx-log" role="log" tabindex="0" aria-label="Conversation with MenuAssist"></div>
      <div class="sx-reply" role="group" aria-label="Suggestions" tabindex="-1"></div>
      <form class="sx-say"><label class="rp-sr-only" for="orderInput">Type a dish, an answer or a question</label>
        <input id="orderInput" name="message" maxlength="400" autocomplete="off" placeholder="Type a dish or a question">
        <button type="submit" class="sx-btn sx-solid">Send</button></form></section></div>`;
    inOrder('form').addEventListener('submit', event => {
      event.preventDefault();
      const field = event.target.elements.message, text = field.value.trim();
      if (!text) return;
      field.value = '';
      hearOrder(text);
    });
    paintStrip();
    return true;
  }
  // The order so far, always in view above the conversation.
  function paintStrip() {
    const strip = orderReady && inOrder('.oa-strip');
    if (!strip) return;
    const order = agent.order, photos = order.lines.filter(line => line.photo).slice(-4);
    strip.hidden = !order.count;
    const bill = inOrder('.oa-bill'); // a bill further up the conversation stays true
    if (bill && !order.count) bill.remove(); else if (bill && !bill.contains(document.activeElement)) bill.innerHTML = billHTML(order);
    if (!order.placed) inOrder('.oa-ticket')?.remove();
    if (!order.count) return;
    strip.innerHTML = `<span class="oa-photos" aria-hidden="true">${photos.map(line => `<img src="${e(line.photo)}" alt="" width="40" height="40">`).join('')}</span>
      <p>${order.count} ${order.count === 1 ? 'item' : 'items'}<b>${money(order.total)}</b></p>
      ${agent.step === 'review' || order.placed ? '' : `<button type="button" data-chat-say="${order.done ? 'What’s in my order?' : 'Finish my order'}">${order.done ? 'See my order' : 'Finish my order'}</button>`}`;
  }
  const billRows = order => order.rows.map(([label, value, change]) => `<div><dt>${e(label)}</dt><dd>${e(value)}${order.placed ? '' : ` <button type="button" data-chat-say="${e(change)}" aria-label="Change: ${e(label)}">Change</button>`}</dd></div>`).join('');
  function card(log, css, html) {
    log.querySelectorAll('.oa-card').forEach(old => old.remove()); // only the latest is live
    const box = document.createElement('div');
    box.className = 'oa-card ' + css;
    box.innerHTML = html;
    log.append(box);
  }
  const billHTML = order => `<ul>${order.lines.map(line => `<li>${line.photo ? `<img src="${e(line.photo)}" alt="" width="52" height="52">` : '<span></span>'}
      <div><b>${e(line.name)}</b>${line.note ? `<small>${e(line.note)}</small>` : ''}</div>
      <span class="oa-count"><button type="button" data-oa-step="-1" data-key="${e(line.key)}" aria-label="One fewer ${e(line.name)}">−</button><i>${line.quantity}</i><button type="button" data-oa-step="1" data-key="${e(line.key)}" aria-label="One more ${e(line.name)}">+</button></span>
      <em>${money(line.price)}</em></li>`).join('')}</ul>
      ${order.rows.length ? `<dl>${billRows(order)}</dl>` : ''}
      <p class="oa-total"><span>Total before tax</span><b>${money(order.total)}</b></p>
      ${agent.step === 'review' ? `<button type="button" class="sx-btn sx-solid" data-chat-say="Place order">Place order · ${money(order.total)}</button>` : ''}`;
  const drawBill = log => card(log, 'oa-bill', billHTML(agent.order));
  function drawTicket(log) {
    const order = agent.order;
    card(log, 'oa-ticket', `<p class="oa-ticket-title">${e(R.data.name)}</p>
      <ul>${order.lines.map(line => `<li><span>${line.quantity} × ${e(line.name)}${line.note ? `<small>${e(line.note)}</small>` : ''}</span><em>${money(line.price)}</em></li>`).join('')}</ul>
      <dl>${billRows(order)}</dl>
      <p class="oa-total"><span>Total before tax</span><b>${money(order.total)}</b></p>
      <p class="oa-honest">This is a preview. Nothing has been sent to the kitchen, and nothing was charged.</p>
      <div class="oa-hand">${order.byPhone || !order.orderUrl ? '' : `<a class="sx-btn sx-solid" href="${e(order.orderUrl)}" target="_blank" rel="noopener" data-rpx-pass>Open the ordering page</a>`}
        ${order.phone ? `<a class="sx-btn ${order.byPhone ? 'sx-solid' : 'sx-gold'}" href="tel:${e(order.phone)}">Call ${e(order.phoneLabel)}</a>` : ''}
        <button type="button" class="sx-btn sx-gold" data-oa-copy>Copy my order</button></div>`);
  }
  // Opens MenuAssist. `text` is what the guest just said or tapped.
  function openOrder(text = '') {
    hideNote();
    const first = readyOrder(), [, looking] = root.classList.contains('book-open') ? lookInMenu() : [];
    show('order');
    if (first && !queued && !text) say(looking ? { ...agent.open(looking), ...onDish(looking.id) } : agent.open(), views.order);
    else if (queued || stale || first) {
      const said = queued || agent.open(looking);
      agent.open(looking, true);
      if (text) bubble([said.text, said.then].filter(Boolean).join(' '), 'agent-line', views.order); else say(said, views.order);
    }
    queued = null;
    stale = false;
    if (text) hearOrder(text);
  }
  const onDish = id => { const said = agent.viewing(id); return said ? { ...said, quiet: false, text: 'Hungry? Let me help! You’re looking at ' + said.text, then: undefined } : {}; };
  async function hearOrder(text) {
    if (window.RestaurantMenu?.browseRequest?.(text)) return;
    bubble(text, 'guest-line', views.order);
    const said = agent.reply(text);
    seenBag = agent.snapshot(); // what it just did needs no second message
    paintStrip();
    if (said.handOver) return handOver(said.handOver, text, views.order);
    if (said.unknown) {
      const id = ++turns.order, live = await Planner.askLive({ service: 'order', message: text, page: 'menu' });
      if (id !== turns.order) return;
      if (live) { say({ ...said, text: live, links: [] }, views.order); return; }
    }
    say(said, views.order);
  }

  /* Anything added on the page gets a message: in the conversation when it is open, or else on a small card
     beside the chat button, with the next question ready to tap. */
  function hideNote() { clearTimeout(noteTimer); if (note) { note.classList.remove('is-on'); note.inert = true; } }
  function foldNote() {
    if (note.matches(':hover') || note.contains(document.activeElement)) { noteTimer = setTimeout(foldNote, 3000); return; }
    hideNote();
  }
  function showNote(said, change) {
    if (dismissed > 1) return;
    quiet();
    const first = change.feasts[0] || change.dishes[0], line = agent.order.lines.find(item => item.key === first.key);
    note.innerHTML = `${line?.photo ? `<img src="${e(line.photo)}" alt="" width="76" height="76">` : ''}<div><p class="oa-note-who">MenuAssist</p><p>${e(said.text)}</p>${said.then ? `<p class="oa-note-ask">${e(said.then)}</p>` : ''}
      <p class="oa-note-chips">${said.asks.slice(0, 4).map(ask => `<button type="button" data-order-ask="${e(ask)}">${e(ask)}</button>`).join('')}</p></div>
      <button type="button" class="oa-note-x" aria-label="Close this message">×</button>`;
    note.inert = false;
    note.classList.remove('is-on');
    void note.offsetWidth;
    note.classList.add('is-on');
    clearTimeout(noteTimer);
    noteTimer = setTimeout(foldNote, 14000);
  }
  function noticeBag() {
    const dialog = find('dialog[open]');
    if (dialog && dialog.id !== 'bagDrawer') { dialog.addEventListener('close', noticeBag, { once: true }); return; }
    const change = agent.difference(seenBag), added = change.dishes.length || change.feasts.length;
    seenBag = agent.snapshot();
    paintStrip();
    if (dialog || !added) { agent.changed(); stale = orderReady; return; }
    if (isOpen() && views.order.hidden) { stale = true; return; } // the host or an event agent is talking
    const said = agent.picked(change);
    if (isOpen()) { say(said, views.order); return; }
    queued = said;
    showNote(said, change);
  }
  if (agent) {
    hideNote();
    let bagTimer;
    document.addEventListener('restaurant:bag', () => { clearTimeout(bagTimer); bagTimer = setTimeout(noticeBag, 60); });
    // The button asks the question that fits the page. On the homepage and in the menu it takes the order.
    const [asks, offers] = ordering() ? ASKS[pagePlace === 'bag' ? 'bag' : 'order'] : ASKS[pageView] || ASKS[pagePlace] || ASKS.welcome;
    chat.classList.add('has-ask');
    chat.classList.toggle('is-order', ordering());
    button.innerHTML = `${ordering() ? dome : mark}<span class="ask"><span class="ask-q">${e(asks)}</span> <span class="ask-a">${e(offers)} <i aria-hidden="true">✨</i></span></span><span class="ask-short" aria-hidden="true">${ordering() ? 'Order' : 'Ask'}</span>`;
    button.setAttribute('aria-label', `${asks} ${offers}${ordering() ? ' Order with MenuAssist' : ''}`);
    button.addEventListener('animationend', event => { if (event.target === button) chat.classList.add('is-in'); });
    // It folds to a circle while the guest reads down a page or a list, and opens again on the way up.
    // On the homepage it never folds.
    let inBook = false;
    const wide = matchMedia('(min-width:761px)'); // there it has a row of its own in the menu
    new MutationObserver(() => {
      const now = root.classList.contains('book-open');
      if (now !== inBook) chat.classList.remove('is-slim');
      inBook = now;
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
    const depths = new WeakMap();
    document.addEventListener('scroll', event => {
      const box = event.target === document ? document.scrollingElement : event.target;
      if (!box || inBook && wide.matches || (inBook ? box.id !== 'bookMenuPage' : onHome || event.target !== document)) return;
      const now = box.scrollTop, before = depths.get(box) ?? 0;
      if (Math.abs(now - before) < 12 && now > 60) return;
      depths.set(box, now);
      chat.classList.toggle('is-slim', now > 60 && now > before);
    }, { capture: true, passive: true });
    document.addEventListener('click', event => {
      const target = event.target.closest('button,a');
      if (!target) return;
      const { orderCombo, orderFeast, orderAsk, oaStep, rowDetails } = target.dataset;
      if (orderCombo || orderFeast) {
        const done = orderFeast ? R.addFeast(orderFeast, 1) : R.combosFor().find(combo => combo.id === orderCombo)?.items.every(dish => R.add(dish.id, 1));
        const words = target.textContent;
        target.textContent = done ? 'Added' : 'Not available';
        target.classList.toggle('done', Boolean(done));
        setTimeout(() => { target.textContent = words; target.classList.remove('done'); }, 1600);
      } else if (orderAsk) openOrder(orderAsk);
      else if (target.hasAttribute('data-order-start')) { target.closest('dialog[open]')?.close(); openOrder('Finish my order'); }
      else if (target.classList.contains('oa-note-x')) { dismissed++; hideNote(); button.focus({ preventScroll: true }); }
      else if (oaStep) {
        const line = R.bag.find(item => item.key === target.dataset.key);
        if (!line) return;
        const { key, oaStep: step } = target.dataset;
        R.update(key, Math.min(99, line.quantity + Number(step)));
        seenBag = agent.snapshot();
        agent.changed();
        if (!R.bag.length) { say(agent.open(), views.order); inOrder('.oa-card')?.remove(); return; }
        const box = inOrder('.oa-bill');
        box.innerHTML = billHTML(agent.order);
        ([...box.querySelectorAll(`[data-oa-step="${step}"]`)].find(item => item.dataset.key === key) || box.querySelector('[data-oa-step]'))?.focus({ preventScroll: true });
        paintStrip();
      } else if (target.hasAttribute('data-oa-copy')) {
        const done = text => { target.textContent = text; setTimeout(() => { target.textContent = 'Copy my order'; }, 2200); };
        (navigator.clipboard?.writeText(agent.summary()) || Promise.reject()).then(() => done('Copied'), () => done('Copying is blocked here'));
      } else if (rowDetails && isOpen() && !views.order.hidden) { // they opened a dish while talking
        const said = agent.viewing(rowDetails);
        if (said) say(said, views.order);
      }
    });
  }

  chat.addEventListener('click', event => {
    const target = event.target.closest('button,a');
    if (!target) return;
    if (target.hasAttribute('data-chat-open') && agent && pageService) open(pageService);
    else if (target.hasAttribute('data-chat-open') && agent && (ordering() || !pageService && (queued || orderReady && R.bag.length && !views.order.hidden))) openOrder();
    else if (target.hasAttribute('data-chat-open')) open(root.classList.contains('book-open') ? '' : !views.agent.hidden ? service : views.host.hidden ? pageService : ''); // back to whoever was talking
    else if (target.hasAttribute('data-chat-close')) close();
    else if (target.hasAttribute('data-chat-host')) { open(); panel.focus({ preventScroll: true }); }
    else if (target.hasAttribute('data-chat-say')) { if (agent && !views.order.hidden) hearOrder(target.dataset.chatSay); else if (!views.host.hidden) hear(target.dataset.chatSay); }
    else if (target.classList.contains('chat-hello-x')) { quiet(); button.focus({ preventScroll: true }); }
    else if (target.matches('.chat-add')) {
      const { chatDish, chatFeast, chatCombo } = target.dataset, n = Number(target.dataset.n) || 1;
      const added = chatDish ? R.add(chatDish, n) : chatFeast ? R.addFeast(chatFeast, n) : R.combosFor().find(combo => combo.id === chatCombo)?.items.every(dish => R.add(dish.id, 1));
      target.firstElementChild.textContent = added ? 'Added' : 'Not added';
      target.classList.toggle('is-done', Boolean(added));
      setTimeout(() => { target.firstElementChild.textContent = 'Add'; target.classList.remove('is-done'); }, 1800);
      if (added && !views.host.hidden) say(concierge.added(chatDish ? { type: 'dish', id: chatDish } : chatFeast ? { type: 'feast', id: chatFeast } : { type: 'combo', id: chatCombo }));
    }
  });
  document.addEventListener('click', event => {
    if (event.target.closest('[data-chat-site]')) { open(); panel.focus({ preventScroll: true }); return; } // AI Assist, in the bar at the foot of every page
    const assist = event.target.closest('[data-menu-assist]');
    if (assist && agent) {
      assist.closest('dialog[open]')?.close();
      openOrder(assist.dataset.menuAssist ? `What allergens are listed for ${assist.dataset.menuAssist}?` : 'Can you help me with an allergy?');
      return;
    }
    if (assist) {
      assist.closest('dialog[open]')?.close();
      open('', { menuAssist: true });
      const input = inHost('#hostInput');
      const dish = assist.dataset.menuAssist;
      input.value ||= dish ? `What ingredients and allergens are listed for ${dish}?` : 'Can you help me with allergens listed on the menu?';
      panel.focus({ preventScroll: true });
      return;
    }
    const link = event.target.closest('[data-chat]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const id = link.dataset.chat;
    if (!Planner.AGENTS[id] || pageService && id !== pageService) return; // follow the link to that service's page
    event.preventDefault();
    open(id);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !isOpen() || find('dialog[open]')) return;
    event.preventDefault(); // one Escape closes the chat, the next one the menu under it
    close();
  });
  // A link into the menu gives way to the menu. The conversation is kept.
  document.addEventListener('click', event => {
    const link = event.target.closest('[data-open-menu]');
    if (!link || !isOpen()) return;
    close();
    if (!chat.contains(link)) link.focus({ preventScroll: true });
  }, true);

  /* ---------- invitations ----------
     A short line beside the button that fits what is on screen. At most three in a visit, once for each place,
     and none after the guest opens the chat or dismisses one. It never opens the chat by itself. */
  let helloTimer, hideTimer, invitation = '';
  const invited = new Set((session.get('palace-chat-invited') || '').split(',').filter(Boolean));
  function quiet() {
    clearTimeout(helloTimer);
    clearTimeout(hideTimer);
    hello.hidden = true;
    session.set('palace-chat-hello', '1');
  }
  function fold() {
    if (hello.matches(':hover') || hello.contains(document.activeElement)) { hideTimer = setTimeout(fold, 3000); return; }
    hello.hidden = true;
  }
  function inviteSoon(wait) {
    clearTimeout(helloTimer);
    if (agent) return; // the button already asks
    if (session.get('palace-chat-hello') || invited.size >= 3) return;
    helloTimer = setTimeout(() => {
      if (isOpen() || !hello.hidden || document.hidden || root.matches('.book-open,.menu-open') || find('dialog[open]')) return;
      const place = pageService || lookAround()[0];
      if (invited.has(place)) return;
      invited.add(place);
      session.set('palace-chat-invited', [...invited].join());
      hello.querySelector('.chat-hello-open').textContent = pageService ? invitation : concierge.invite(place);
      hello.hidden = false;
      clearTimeout(hideTimer);
      hideTimer = setTimeout(fold, 9000);
    }, wait);
  }
  let settle;
  addEventListener('scroll', () => {
    clearTimeout(settle);
    settle = setTimeout(() => {
      if (!isOpen()) { if (!pageService) inviteSoon(4000); return; }
      if (views.host.hidden || !hostReady) return;
      concierge.look(...lookAround());
      showTopic();
    }, 250);
  }, { passive: true });

  // Called by a service page. Returns the planner, so the page can add plans and halls to the conversation.
  function attach(id, options) {
    pageService = id;
    mountAgent(id, options);
    showView('agent');
    const said = session.get('palace-chat-said');
    session.set('palace-chat-said', '');
    if (said) { open(id); planner.hear(said); }
    else if (location.hash === '#planner' || location.hash === '#service-chat') open(id);
    else { invitation = `I’m your ${Planner.AGENTS[id].name}. Shall we start your plan?`; inviteSoon(3500); }
    return planner;
  }
  // A link to this same page with #planner only changes the hash.
  addEventListener('hashchange', () => { if (pageService && location.hash === '#planner') open(pageService); });
  setTimeout(() => { if (!pageService) inviteSoon(3500); });

  // The line shown over AI Assist: about the part of the site on screen.
  const hint = () => { const place = lookAround()[0]; return place === 'welcome' ? 'Ask me anything about the Palace.' : concierge.invite(place); };

  return { open, close, attach, ...(agent ? { hint } : {}) };
})();
