/* One event planner for catering, banquets, ballroom and décor.
   Each service has its own agent. All of them fill in the same plan, which the guest can edit at any time.

   The agents run in the page. They ask the planning questions, read dates, guest counts and similar details
   from typed messages, and answer from the published service information.

   To connect a live AI service, set agentEndpoint in restaurant-plans.js to an HTTPS address. Typed messages
   the page cannot place are then sent there as POST { service, message, plan } and the service replies with
   { reply }. The Palace host sends service "host" and the page instead of a plan. Keep the AI provider's key on that server, never in this file. */
(() => {
  const MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
  const DAYS = ['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
  const OCCASIONS = [
    ['Wedding', /wedding|reception|shaadi|nikah/i, 'A wedding'],
    ['Engagement', /engage|sangeet|mehndi|roka/i, 'An engagement party'],
    ['Anniversary', /anniversar/i, 'An anniversary'],
    ['Birthday', /birthday|sweet (?:16|sixteen)|quincea/i, 'A birthday'],
    ['Baby or bridal shower', /shower/i, 'A shower'],
    ['Corporate event', /corporate|office|company|conference|meeting|fundrais/i, 'A corporate event'],
    ['Graduation', /graduat/i, 'A graduation party'],
    ['Holiday party', /holiday|christmas|new year|diwali|eid\b/i, 'A holiday party'],
    ['Family gathering', /family|reunion|get.?together/i, 'A family gathering'],
    ['Other', /\bother\b/i, 'A celebration']
  ];
  const pad = value => String(value).padStart(2, '0');
  const isoDay = date => date.toISOString().slice(0, 10);
  const atNoon = day => new Date(day + 'T12:00:00Z');
  const addDays = (day, count) => { const date = atNoon(day); date.setUTCDate(date.getUTCDate() + count); return isoDay(date); };
  const daysBetween = (from, to) => Math.round((atNoon(to) - atNoon(from)) / 864e5);
  function realDay(year, month, day) {
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? isoDay(date) : '';
  }

  /* Reads planning details from a typed message. `today` is the restaurant's local date. */
  function understand(text, { today, venues = [], step } = {}) {
    const found = {};
    let rest = ' ' + text.trim() + ' ';
    const take = (pattern, use) => {
      const match = rest.match(pattern);
      if (!match) return;
      if (use(match) !== false) rest = rest.replace(match[0], ' ');
    };
    take(/[^\s@]+@[^\s@]+\.[a-z]{2,}/i, match => { found.email = match[0].replace(/[.,;]+$/, ''); });
    take(/\d{4}-\d{2}-\d{2}/, match => { const [y, m, d] = match[0].split('-').map(Number); found.date = realDay(y, m, d); });
    take(/(?:\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/, match => { found.phone = match[0].trim(); });
    const upcoming = (month, day, year) => {
      if (year) return realDay(year < 100 ? 2000 + year : year, month, day);
      const base = Number(today.slice(0, 4)), first = realDay(base, month, day);
      return first && first < today ? realDay(base + 1, month, day) : first;
    };
    const names = MONTHS.map(name => name.slice(0, 3) + '(?:' + name.slice(3) + ')?').join('|');
    const monthOf = word => MONTHS.findIndex(name => name.startsWith(word.slice(0, 3).toLowerCase())) + 1;
    if (!found.date) take(new RegExp('\\b(' + names + '|sept)\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,?\\s+(20\\d{2}))?\\b', 'i'), m => { found.date = upcoming(monthOf(m[1]), +m[2], +m[3]); });
    if (!found.date) take(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?(' + names + '|sept)\\b\\.?(?:,?\\s+(20\\d{2}))?', 'i'), m => { found.date = upcoming(monthOf(m[2]), +m[1], +m[3]); });
    if (!found.date) take(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{4}|\d{2}))?\b/, m => { found.date = upcoming(+m[1], +m[2], +m[3]); });
    if (!found.date) take(/\btomorrow\b/i, () => { found.date = addDays(today, 1); });
    if (!found.date) take(new RegExp('\\b(?:next|this|on)\\s+(' + DAYS.join('|') + ')\\b', 'i'), m => {
      const gap = (DAYS.indexOf(m[1].toLowerCase()) - atNoon(today).getUTCDay() + 7) % 7 || 7;
      found.date = addDays(today, gap);
    });
    if (found.date === '') delete found.date;
    take(/\b(1[0-2]|0?[1-9])(?::([0-5]\d))?\s*([ap])\.?m\b\.?/i, m => { found.time = pad(+m[1] % 12 + (/p/i.test(m[3]) ? 12 : 0)) + ':' + (m[2] || '00'); });
    if (!found.time) take(/\b([01]?\d|2[0-3]):([0-5]\d)\b/, m => { found.time = pad(m[1]) + ':' + m[2]; });
    if (!found.time) take(/\bnoon\b/i, () => { found.time = '12:00'; });
    take(/\b(\d{1,2})\s*(?:hours?|hrs?)\b/i, m => { found.hours = +m[1]; });
    take(/\b(\d{1,2},\d{3}|\d{1,4})\s*(?:\+\s*)?(?:guests?|people|persons?|pax|heads?|attendees|of us)\b/i, m => { found.guests = +m[1].replace(',', ''); });
    if (!found.guests) take(/\b(?:for|about|around|roughly|expecting)\s+(?:about\s+|around\s+)?(\d{1,4})\b/i, m => { found.guests = +m[1]; });
    if (step === 'zip') take(/\b\d{5}\b/, m => { found.zip = m[0]; });
    if (!found.guests && step === 'guests') take(/\b(\d{1,4})\b/, m => { found.guests = +m[1]; });
    if (!found.hours && step === 'hours') take(/\b(\d{1,2})\b/, m => { found.hours = +m[1]; });
    if (found.guests === 0) delete found.guests;
    const occasion = OCCASIONS.find(([, pattern]) => pattern.test(text));
    if (occasion) found.occasion = occasion[0];
    const both = /\b(?:both|combined)\b/i.test(text) || (/galaxy/i.test(text) && /skylark/i.test(text));
    const venue = both ? venues.find(item => item.id === 'combined')
      : venues.find(item => item.id !== 'combined' && new RegExp(item.id, 'i').test(text));
    if (venue) found.hall = venue.name;
    if (/\bdeliver/i.test(text)) found.fulfil = 'Delivery';
    else if (/\bpick.?up\b/i.test(text)) found.fulfil = 'Pickup';
    return found;
  }

  const AGENTS = {
    catering: { label: 'Catering', name: 'catering agent', steps: ['occasion', 'guests', 'date', 'time', 'fulfil', 'zip', 'plan'],
      hello: 'I look after trays, menus, pickup and delivery.',
      occasions: ['Corporate event', 'Family gathering', 'Wedding', 'Birthday', 'Holiday party', 'Other'],
      askPlan: 'Which menu sounds right? You can choose the dishes next.' },
    banquets: { label: 'Banquets', name: 'banquet agent', steps: ['occasion', 'guests', 'date', 'time', 'hours', 'hall', 'plan'],
      hello: 'I look after the halls, from 100 guests to 400.',
      occasions: ['Wedding', 'Birthday', 'Engagement', 'Corporate event', 'Baby or bridal shower', 'Other'],
      askPlan: 'Would you like the hall on its own, or with our kitchen?' },
    ballroom: { label: 'Ballroom', name: 'ballroom agent', steps: ['occasion', 'guests', 'date', 'time', 'hours', 'hall', 'plan'],
      hello: 'I look after receptions: the ballroom, the buffet and the bar.',
      occasions: ['Wedding', 'Engagement', 'Anniversary', 'Birthday', 'Corporate event', 'Other'],
      askPlan: 'What would you like to pour?' },
    decor: { label: 'Décor', name: 'décor agent', steps: ['occasion', 'date', 'guests', 'hall', 'plan'],
      hello: 'I look after draping, lighting, the stage and florals.',
      occasions: ['Wedding', 'Engagement', 'Birthday', 'Baby or bridal shower', 'Anniversary', 'Other'],
      askPlan: 'How much of the room should we dress?' }
  };

  // Sends a typed message to the live AI service, when one is connected. Returns '' otherwise.
  async function askLive(payload) {
    let url;
    try { url = new URL(globalThis.Restaurant.data.agentEndpoint); } catch { return ''; }
    if (url.protocol !== 'https:') return '';
    try {
      const response = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(20000), body: JSON.stringify(payload) });
      const result = response.ok ? await response.json() : null;
      return typeof result?.reply === 'string' ? result.reply.slice(0, 1200) : '';
    } catch { return ''; }
  }

  /* `host` receives the conversation.
     `aside(text, sure)` answers questions that are not about the event, as { text, extra } or null.
     Nothing is said until start() or choose() is called. */
  function mount(host, { service, info = { questions: [] }, query = new URLSearchParams(), aside = () => null }) {
    const R = window.Restaurant, data = R.data;
    const agent = AGENTS[service];
    const plans = data.servicePlans?.[service] || [];
    const branch = R.branch;
    const venues = (data.venues || []).filter(venue => !venue.branchId || venue.branchId === branch?.id);
    const today = R.status(branch).date || isoDay(new Date());
    const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
    const money = minor => R.money(minor).replace(/\.00$/, '');
    const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
    const dayLabel = (day, weekday = true) => new Intl.DateTimeFormat('en-US', { ...(weekday ? { weekday: 'long' } : {}), month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(atNoon(day));
    const timeLabel = time => new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' }).format(new Date('2000-01-01T' + time + ':00Z'));

    // The event is remembered across the four services on this device.
    const saved = R.read('event-plan', null);
    const plan = { ...(saved && typeof saved === 'object' ? saved : {}) };
    plan.picks = Object.fromEntries(Object.entries(plan.picks || {}).filter(([id, pick]) => data.servicePlans?.[id]?.some(item => item.id === pick)));
    delete plan.extras;
    if (plan.date && plan.date < today) delete plan.date;
    const wanted = OCCASIONS.find(([name]) => name === query.get('occasion'));
    if (wanted) plan.occasion = wanted[0];
    const wantedHall = venues.find(venue => venue.id === query.get('venue'));
    if (wantedHall) plan.hall = wantedHall.name;

    const planOf = (id = service) => (data.servicePlans?.[id] || []).find(item => item.id === plan.picks[id]);
    const capacityOf = name => venues.find(venue => venue.name === name)?.capacity || 0;
    const largest = Math.max(0, ...venues.map(venue => venue.capacity || 0));
    const usesHall = service !== 'catering';
    const answered = step => {
      if (step === 'plan') return service in plan.picks;
      if (step === 'zip') return plan.fulfil !== 'Delivery' || plan.zip !== undefined;
      return plan[step] !== undefined;
    };
    const services = () => Object.keys(AGENTS).filter(id => planOf(id));
    // The price comes from the shared plan (restaurant-event-cart.js), on the pages that load it.
    function estimate() {
      const Cart = globalThis.RestaurantEventCart;
      if (!Cart) return [];
      const bill = Cart.price(Cart.tidy({ ...Cart.plan, ...Cart.fromChat(plan) }));
      return bill.total ? [['Total before tax', money(bill.total)], ['To pay today', money(bill.deposit)]] : [];
    }
    function store() {
      R.write('event-plan', plan);
      host.dispatchEvent(new CustomEvent('planner:change', { bubbles: true, detail: { plan } }));
    }

    host.innerHTML = `
      <section class="sx-agent" id="service-chat" aria-labelledby="agentTitle">
        <header class="sx-agent-head">
          <span class="sx-agent-mark" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M11 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm7 11c0 2.7-1.3 4-4 4 2.7 0 4 1.3 4 4 0-2.7 1.3-4 4-4-2.7 0-4-1.3-4-4Z"/></svg></span>
          <div><h2 id="agentTitle">${e(agent.name[0].toUpperCase() + agent.name.slice(1))}</h2><p>Virtual assistant</p></div>
          <button type="button" class="sx-quiet" data-restart>Start over</button>
        </header>
        <div class="sx-log" role="log" aria-label="Conversation with the ${e(agent.name)}" tabindex="0"></div>
        <div class="sx-reply" tabindex="-1" role="group" aria-label="Your answer"></div>
        <form class="sx-say">
          <label class="rp-sr-only" for="agentInput">Type an answer or ask a question</label>
          <input id="agentInput" name="message" maxlength="400" autocomplete="off" placeholder="Type an answer or ask a question">
          <button type="submit" class="sx-btn sx-solid">Send</button>
        </form>
      </section>`;
    const log = host.querySelector('.sx-log'), reply = host.querySelector('.sx-reply');
    const sayForm = host.querySelector('.sx-say'), input = sayForm.elements.message;

    /* ---------- conversation ---------- */
    let turn = 0, current = '';
    const pause = ms => new Promise(resolve => setTimeout(resolve, calm() ? 0 : ms));
    const toEnd = () => log.scrollTo?.({ top: log.scrollHeight, behavior: calm() ? 'auto' : 'smooth' });
    function bubble(text, who) {
      const line = document.createElement('p');
      line.className = 'sx-line sx-' + who;
      line.textContent = text;
      log.append(line);
      toEnd();
      return line;
    }
    // Shows a short typing pause, then the message. Returns false when a newer turn has started.
    async function say(text, id = turn) {
      const dots = document.createElement('p');
      dots.className = 'sx-line sx-agent-line sx-typing';
      dots.setAttribute('aria-hidden', 'true');
      dots.innerHTML = '<i></i><i></i><i></i>';
      log.append(dots);
      toEnd();
      await pause(Math.min(900, 340 + text.length * 5));
      dots.remove();
      if (id !== turn) return false;
      bubble(text, 'agent-line');
      return true;
    }
    function controls(html) {
      const hadFocus = reply.contains(document.activeElement) || document.activeElement === document.body && reply.dataset.active === '1';
      reply.innerHTML = html;
      [...reply.querySelectorAll('.sx-chip,.sx-card,.sx-field')].forEach((item, index) => item.style.setProperty('--i', index));
      if (hadFocus) reply.focus({ preventScroll: true });
      reply.dataset.active = '';
      toEnd();
    }
    const chip = (label, value = label, attrs = '') => `<button type="button" class="sx-chip" data-value="${e(value)}" ${attrs}>${e(label)}</button>`;
    const unsure = label => `<button type="button" class="sx-chip sx-chip-soft" data-unsure>${e(label)}</button>`;

    const fitting = () => venues.filter(venue => !plan.guests || !venue.capacity || venue.capacity >= plan.guests);
    const questions = {
      occasion: () => ['What are we celebrating?', agent.occasions.map(name => chip(name)).join('')],
      guests: () => ['How many guests are you expecting? A close guess is fine.',
        `<div class="sx-field sx-stepper"><button type="button" data-bump="-10" aria-label="10 fewer guests">−</button>
          <label><span class="rp-sr-only">Guest count</span><input type="number" min="1" max="10000" inputmode="numeric" value="${plan.guests || (service === 'catering' ? 30 : 150)}"></label>
          <button type="button" data-bump="10" aria-label="10 more guests">+</button><button type="button" class="sx-btn sx-solid" data-confirm>That’s about right</button></div>`],
      date: () => ['What date do you have in mind?',
        `<div class="sx-field"><label><span class="rp-sr-only">Event date</span><input type="date" min="${today}" value="${e(plan.date || '')}"></label>
          <button type="button" class="sx-btn sx-solid" data-confirm>Use this date</button></div>${unsure('I’m flexible')}`],
      time: () => [service === 'catering' ? 'What time should the food be ready?' : 'What time should it start?',
        (service === 'catering' ? ['12:00', '13:00', '17:00', '18:30'] : ['12:00', '15:00', '18:00', '19:00']).map(time => chip(timeLabel(time), time)).join('') +
        `<div class="sx-field"><label><span class="rp-sr-only">Another time</span><input type="time" value="${e(plan.time || '')}"></label><button type="button" class="sx-btn" data-confirm>Use this time</button></div>${unsure('Not sure yet')}`],
      hours: () => ['How long will you need the hall?' + (service === 'ballroom' ? ' The ballroom starts at two hours.' : ''),
        [2, 3, 4, 5, 6].map(hours => chip(hours + ' hours', hours)).join('')],
      fulfil: () => ['Will you pick it up, or should we bring it to you?', chip('I’ll pick it up', 'Pickup') + chip('Request delivery', 'Delivery')],
      zip: () => ['What’s the delivery ZIP code? The kitchen confirms the area, timing and fee.',
        `<div class="sx-field"><label><span class="rp-sr-only">ZIP code</span><input type="text" inputmode="numeric" autocomplete="postal-code" maxlength="10" value="${e(plan.zip || '')}" placeholder="11419"></label>
          <button type="button" class="sx-btn sx-solid" data-confirm>Use this ZIP</button></div>${unsure('I’ll share it later')}`],
      hall: () => {
        const fits = fitting();
        if (!fits.length) return [`Our largest setup lists about ${largest} guests. I’ll ask the venue team what’s possible for ${plan.guests}.`, unsure('Ask the venue team')];
        const best = plan.guests ? Math.min(...fits.map(venue => venue.capacity || Infinity)) : 0;
        const top = fits.filter(venue => venue.capacity === best).map(venue => venue.name);
        return [best ? `For ${plan.guests} guests I’d look at ${top.join(' or ')} first. Which one do you like?` : 'Which hall do you like?',
          fits.map(venue => `<button type="button" class="sx-card" data-value="${e(venue.name)}">${venue.image ? `<img src="${e(venue.image)}" alt="" loading="lazy">` : ''}<span><b>${e(venue.name)}</b>${venue.capacity ? `<small>About ${venue.capacity} guests</small>` : ''}</span></button>`).join('') + unsure('Help me choose')];
      },
      plan: () => {
        return [agent.askPlan, plans.map(item => `<button type="button" class="sx-card sx-card-plan" data-value="${e(item.id)}"><span><b>${e(item.name)}</b><small>${e(item.price)}</small></span></button>`).join('')];
      },
    };
    const acks = {
      occasion: value => ({ Wedding: 'Congratulations!', Engagement: 'Congratulations!', Other: 'Lovely.' })[value] || 'Lovely.',
      guests: value => usesHall && value > largest ? `${value} guests is a big one.` : `${value} guests, noted.`,
      date: value => value ? `${dayLabel(value)}. The Palace will confirm the date is open.` : 'No problem, we can settle the date together.',
      time: value => value ? `${timeLabel(value)} it is.` : 'We can settle the time later.',
      hours: value => `${value} hours.`,
      fulfil: value => value === 'Delivery' ? 'We’ll ask the kitchen about delivery.' : 'Pickup is easy.',
      zip: value => value ? 'Got it.' : 'That’s fine.',
      hall: value => value ? `${value} is a good choice.` : 'I’ll have the venue team suggest one.',
      plan: value => `${plans.find(entry => entry.id === value).name} it is.`
    };
    const nextStep = () => agent.steps.find(step => !answered(step));

    async function ask(step, lead = '') {
      const id = ++turn;
      current = step;
      const [text, html] = questions[step]();
      if (reply.contains(document.activeElement)) reply.dataset.active = '1';
      reply.innerHTML = '';
      if (await say([lead, text].filter(Boolean).join(' '), id)) controls(html);
    }
    function set(step, value) {
      if (step === 'plan') { if (value === undefined) delete plan.picks[service]; else plan.picks[service] = value; }
      else plan[step] = value;
      if (step === 'guests' && plan.hall && capacityOf(plan.hall) && capacityOf(plan.hall) < value) {
        const old = plan.hall;
        delete plan.hall;
        return value > largest ? '' : `${old} lists about ${capacityOf(old)} guests, so let’s find you more room.`;
      }
      if (step === 'hall' && plan.guests && capacityOf(value) && capacityOf(value) < plan.guests) {
        delete plan.hall;
        return `${value} lists about ${capacityOf(value)} guests, which is tight for ${plan.guests}.`;
      }
      return '';
    }
    function settle(step, value) {
      const warning = set(step, value);
      store();
      const lead = warning || acks[step](value);
      const next = nextStep();
      if (next) ask(next, lead); else review(lead);
    }
    function answer(step, value, label) {
      bubble(label, 'guest-line');
      settle(step, value);
    }

    function summary() {
      const rows = [['Location', branch?.name], ['Occasion', plan.occasion], ['Guests', plan.guests],
        ['Date', plan.date ? dayLabel(plan.date) : 'Flexible'], ['Start time', plan.time && timeLabel(plan.time)],
        ...(services().some(id => id !== 'catering') ? [['Hall', plan.hall || 'Please recommend one'], ['Length', plan.hours && plan.hours + ' hours']] : [])];
      services().forEach(id => {
        const how = id === 'catering' && plan.fulfil ? ', ' + plan.fulfil.toLowerCase() + (plan.fulfil === 'Delivery' && plan.zip ? ' to ' + plan.zip : '') : '';
        rows.push([AGENTS[id].label, planOf(id).name + how]);
      });
      estimate().forEach(([label, value]) => rows.push([label, value]));
      return rows.filter(([, value]) => value);
    }
    async function review(lead = '') {
      const id = ++turn;
      current = '';
      if (reply.contains(document.activeElement)) reply.dataset.active = '1';
      reply.innerHTML = '';
      if (!await say((lead ? lead + ' ' : '') + 'Your plan is ready. See the full price, make any changes, and book it online.', id)) return;
      const rows = summary();
      const body = rows.map(([label, value]) => label + ': ' + value).join('\n');
      const subject = [plan.occasion || 'Event', 'request for', plan.date ? dayLabel(plan.date, false) : 'a flexible date'].join(' ');
      const others = Object.keys(AGENTS).filter(id => id !== service && !planOf(id) && !(service === 'catering' && id === 'banquets' && planOf('ballroom')));
      controls(`<dl class="sx-field sx-review">${rows.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
        <div class="sx-field sx-send">
          <a class="sx-btn sx-solid" href="restaurant.html?view=celebrate&amp;step=place${R.preview ? '&amp;preview=1' : ''}" data-rpx-pass>See the price &amp; book</a>
          ${branch?.email ? `<a class="sx-btn" href="mailto:${e(branch.email)}?subject=${encodeURIComponent(subject)}&amp;body=${encodeURIComponent(body)}">Email my plan</a>` : ''}
          ${branch?.phone ? `<a class="sx-btn" href="tel:${e(branch.phone)}">Call ${e(branch.phoneLabel || branch.phone)}</a>` : ''}
          <small>Emailing opens your own email app with the plan filled in.</small>
        </div>
        ${others.length ? `<div class="sx-field sx-add"><span>Planning more for this event?</span>${others.map(id => `<a class="sx-chip" href="restaurant.html?view=${id}${R.preview ? '&amp;preview=1' : ''}#planner" data-chat="${id}" data-rpx-pass>${e(AGENTS[id].label)}</a>`).join('')}</div>` : ''}`);
    }

    /* ---------- typed messages ---------- */
    const policyText = () => 'You pay a deposit to hold your date, and it comes off the final bill. The exact amount and the refund dates are shown before you pay.';
    function lookUp(text) {
      if (/deposit|refund|cancel/i.test(text)) return policyText();
      const topic = /\b(price|prices|cost|rates?|budget|fees?|estimate|how much)\b/i.test(text) ? 'price' : text;
      return info.questions.find(([, , matches]) => matches.test(topic))?.[1];
    }
    const isQuestion = text => /\?|^\s*(?:how|what|which|when|where|can|could|do|does|is|are|will|would|tell)\b/i.test(text);
    async function hear(text) {
      bubble(text, 'guest-line');
      const found = understand(text, { today, venues, step: current });
      const asked = isQuestion(text);
      const notes = [];
      if (found.date && found.date < today) { delete found.date; notes.push('That date has passed.'); }
      if (found.hours && service === 'ballroom' && found.hours < 2) { found.hours = 2; notes.push('The ballroom starts at two hours.'); }
      const named = plans.find(item => text.toLowerCase().includes(item.name.toLowerCase()));
      if (named) found.plan = named.id;
      const usable = Object.entries(found).filter(([step]) => agent.steps.includes(step));
      if (!asked || usable.length > 1) usable.forEach(([step, value]) => { const warning = set(step, value); if (warning) notes.push(warning); });
      if (found.email || found.phone) notes.push('You can give your contact details when you book.');
      const used = (!asked || usable.length > 1) && usable.length || found.email || found.phone;
      if (used) store();
      let lead = notes.join(' ');
      if (asked || !used) {
        const id = ++turn;
        reply.innerHTML = '';
        const other = /deposit|refund/i.test(text) ? null : aside(text, true) || !lookUp(text) && aside(text);
        if (other) { // everyday questions: answer, then pick the plan up again
          if (!await say(other.text, id)) return;
          if (other.extra) { log.append(other.extra); toEnd(); }
          const step = current && !used && !answered(current) ? current : nextStep();
          if (step) ask(step, [...notes, 'Now, about your event.'].join(' ')); else review(lead);
          return;
        }
        const known = lookUp(text) || await askLive({ service, message: text, plan });
        if (id !== turn) return;
        lead = [lead, known || (asked ? `I don’t have that one written down. The Palace can answer at ${branch?.phoneLabel || 'the restaurant'}.` : 'I didn’t catch that.')].filter(Boolean).join(' ');
      } else if (!lead) {
        lead = usable.length > 1 ? 'Got all of that.' : usable.length ? acks[usable[0][0]](usable[0][1]) : 'Got it.';
      }
      const next = current && !used && !answered(current) ? current : nextStep();
      if (next) ask(next, lead); else review(lead);
    }
    sayForm.addEventListener('submit', event => {
      event.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      input.value = '';
      hear(text);
    });

    function confirmField(button) {
      const field = button.closest('.sx-field').querySelector('input');
      if (!field.value || !field.reportValidity()) { field.focus(); return; }
      if (current === 'guests') answer('guests', Number(field.value), field.value + (field.value === '1' ? ' guest' : ' guests'));
      else if (current === 'date') answer('date', field.value, dayLabel(field.value));
      else if (current === 'time') answer('time', field.value, timeLabel(field.value));
      else answer('zip', field.value.trim(), field.value.trim());
    }
    reply.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.bump) {
        const field = reply.querySelector('input');
        field.value = Math.max(1, Math.min(10000, (Number(field.value) || 0) + Number(button.dataset.bump)));
        return;
      }
      if (button.hasAttribute('data-confirm')) return confirmField(button);
      if (button.hasAttribute('data-unsure')) return answer(current, null, button.textContent);
      if (button.dataset.value === undefined) return;
      const value = current === 'hours' ? Number(button.dataset.value) : button.dataset.value;
      answer(current, value, (button.querySelector('b') || button).textContent);
    });
    reply.addEventListener('keydown', event => {
      if (event.key !== 'Enter' || !event.target.matches('input')) return;
      event.preventDefault();
      confirmField(reply.querySelector('[data-confirm]'));
    });
    host.querySelector('[data-restart]').addEventListener('click', () => {
      ['occasion', 'guests', 'date', 'time', 'hours', 'hall', 'fulfil', 'zip'].forEach(step => { delete plan[step]; });
      plan.picks = {};
      log.textContent = '';
      store();
      start();
    });

    async function start() {
      const id = ++turn;
      const known = [plan.occasion && (OCCASIONS.find(([name]) => name === plan.occasion)[2]).toLowerCase(),
        plan.guests && 'for ' + plan.guests + ' guests', plan.date && 'on ' + dayLabel(plan.date, false)].filter(Boolean).join(' ');
      if (!await say(`Welcome to the Palace. I’m the ${agent.name}. ${agent.hello}`, id)) return;
      const next = nextStep();
      const lead = known ? `I have your plan so far: ${known}.` : '';
      if (next) ask(next, lead); else review(lead);
    }
    // For when the guest acts first: greet them in the log, and let their choice lead the conversation.
    let awake = false;
    function wake() {
      awake = true;
      if (!log.querySelector('.sx-line:not(.sx-typing)')) bubble(`Welcome to the Palace. I’m the ${agent.name}. ${agent.hello}`, 'agent-line');
    }
    store();
    return {
      start() { if (!awake) { awake = true; start(); } },
      hear(text) { wake(); turn++; hear(text); },
      choose(step, value) {
        wake();
        const label = step === 'plan' ? plans.find(item => item.id === value)?.name : value;
        if (label) answer(step, value, label);
      },
      get plan() { return plan; }
    };
  }

  globalThis.RestaurantPlanner = { mount, understand, askLive, AGENTS, addDays, daysBetween };
})();
