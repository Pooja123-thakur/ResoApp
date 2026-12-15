/* The chat button at the bottom right of every page.

   It opens the Palace host (restaurant-concierge.js), who helps with the whole restaurant and starts from the
   page, or the part of the homepage, the guest is looking at. On a service page it opens that service's agent
   (restaurant-planner.js). The host brings in an agent when the guest talks about an event, and the agents
   answer everyday questions through the host.
   Anything with data-chat="catering", "banquets", "ballroom" or "decor" opens that agent too. */
window.RestaurantChat = (() => {
  const R = window.Restaurant, data = R.data, Planner = window.RestaurantPlanner;
  const concierge = window.RestaurantConcierge.create();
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
  const SERVICES = { catering: 'Catering', banquets: 'A banquet hall', ballroom: 'A ballroom reception', decor: 'Décor' };

  document.body.insertAdjacentHTML('beforeend', `
    <div class="chat sx" id="palaceChat">
      <p class="chat-hello" hidden><button type="button" class="chat-hello-open" data-chat-open></button><button type="button" class="chat-hello-x" aria-label="Dismiss this message">×</button></p>
      <button type="button" class="chat-button" data-chat-open aria-expanded="false" aria-controls="chatPanel" aria-label="Chat with the Palace">${mark}<span>Chat</span></button>
      <div class="chat-panel" id="chatPanel" role="dialog" aria-label="Chat with the Palace" tabindex="-1" inert>
        <div class="chat-view" data-view="agent" hidden></div>
        <div class="chat-view" data-view="host" hidden></div>
      </div>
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
  const pagePlace = onHome ? 'welcome' : PAGES[new URLSearchParams(location.search).get('view') || 'locations'] || 'welcome';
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
    ['#rooms-reserve', 'reserve'], ['#gallery', 'menu'], ['.sx-tables', 'tables', viewedFeast], ['.sx-combos', 'combos', viewedCombo],
    ['#upcoming', () => ({ offersEventsTab: 'calendar', offersGiftCardsTab: 'gift-cards' })[tabOf('#upcoming')] || 'offers'], ['.sx-rewards', 'rewards'], ['#plan-events', 'planning'],
    ['#palace-gallery', () => ({ photosHallsTab: 'halls', photosDiningTab: 'reserve' })[tabOf('#palace-gallery')] || 'menu'], ['#reviews', 'reviews'], ['#contact', 'visit']
  ];
  // Inside the full-screen menu: the dish whose details are open, or else the menu on show.
  function lookInMenu() {
    const id = find('#bookMenuPage [data-row-details][aria-expanded="true"]')?.dataset.rowDetails;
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
  const addButton = (attrs, name) => `<button type="button" class="chat-add" ${attrs} aria-label="Add ${e(name)} to your bag"><span>Add</span></button>`;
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
      const name = menuAssist ? 'MenuAssist' : 'Palace host';
      inHost('#hostTitle').textContent = name;
      inHost('.sx-log').setAttribute('aria-label', `Conversation with ${menuAssist ? name : 'the ' + name}`);
    }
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
  let turn = 0;
  const inHost = selector => views.host.querySelector(selector);
  function bubble(text, who) {
    const log = inHost('.sx-log'), line = document.createElement('p');
    line.className = 'sx-line sx-' + who;
    line.textContent = text;
    log.append(line);
    log.scrollTo?.({ top: log.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
    return line;
  }
  async function say(said) {
    const id = ++turn, log = inHost('.sx-log'), reply = inHost('.sx-reply');
    const hadFocus = panel.contains(document.activeElement) && !document.activeElement.matches('input,.chat-close');
    reply.innerHTML = '';
    log.querySelectorAll('.sx-typing').forEach(old => old.remove());
    const dots = document.createElement('p');
    dots.className = 'sx-line sx-agent-line sx-typing';
    dots.setAttribute('aria-hidden', 'true');
    dots.innerHTML = '<i></i><i></i><i></i>';
    log.append(dots);
    log.scrollTo?.({ top: log.scrollHeight });
    await new Promise(resolve => setTimeout(resolve, calm() ? 0 : Math.min(900, 340 + said.text.length * 4)));
    dots.remove();
    if (id !== turn) return;
    const line = bubble(said.text, 'agent-line'), items = drawItems(said);
    if (items) log.append(items);
    reply.innerHTML = (said.total == null ? '' : `<button type="button" class="sx-btn sx-solid chat-all" data-chat-say="Add it all to my bag">Add it all · ${money(said.total)}</button>`) + drawLinks(said.links) + drawAsks(said.asks) + drawServices(said.services);
    reply.hidden = !reply.children.length;
    [...reply.children].forEach((chip, index) => chip.style.setProperty('--i', index));
    if (hadFocus) reply.hidden ? log.focus({ preventScroll: true }) : reply.focus({ preventScroll: true });
    // Keep the start of a long answer in view.
    const top = log.scrollTop + line.getBoundingClientRect().top - log.getBoundingClientRect().top - 14;
    log.scrollTo?.({ top, behavior: calm() ? 'auto' : 'smooth' });
  }
  const showTopic = () => { inHost('#hostTopic').textContent = concierge.topic; };
  function openHost() {
    const [place, looking] = lookAround();
    if (!hostReady) {
      hostReady = true;
      views.host.innerHTML = `<div class="chat-hold"><section class="sx-agent" aria-labelledby="hostTitle">
        <header class="sx-agent-head"><span class="sx-agent-mark" aria-hidden="true">${mark}</span>
          <div><h2 id="hostTitle">Palace host</h2><p>Virtual assistant for <span id="hostTopic"></span></p></div>${closeButton}</header>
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
    const [place, looking] = lookAround();
    concierge.look(place, looking);
    showTopic();
    bubble(text, 'guest-line');
    const said = concierge.reply(text);
    if (said.handOver) return handOver(said.handOver, text);
    if (said.unknown) {
      const id = ++turn, live = await Planner.askLive({ service: 'host', message: text, page: place });
      if (id !== turn) return;
      if (live) return say({ text: live });
    }
    say(said);
  }
  // Takes the guest's own words along, so the agent does not ask for what they already said.
  function handOver(id, text) {
    if (pageService && id !== pageService) {
      session.set('palace-chat-said', text);
      location.href = route(id) + '#planner';
      return;
    }
    inHost('.sx-reply').innerHTML = '';
    bubble(`That’s one for our ${Planner.AGENTS[id].name}.`, 'agent-line');
    open(id);
    planner.hear(text);
  }

  chat.addEventListener('click', event => {
    const target = event.target.closest('button,a');
    if (!target) return;
    if (target.hasAttribute('data-chat-open')) open(root.classList.contains('book-open') ? '' : !views.agent.hidden ? service : views.host.hidden ? pageService : ''); // back to whoever was talking
    else if (target.hasAttribute('data-chat-close')) close();
    else if (target.hasAttribute('data-chat-host')) { open(); panel.focus({ preventScroll: true }); }
    else if (target.hasAttribute('data-chat-say')) { if (views.host.hidden) return; hear(target.dataset.chatSay); }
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
    const assist = event.target.closest('[data-menu-assist]');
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

  return { open, close, attach };
})();
