/* Reserve a table, for final-pages.html: the page guests plan their table on.
   It opens like Catering and Banquets: a photograph, then the table as one sentence. Below it the days, the times and
   the part of the dining room, and beside them a card that fills in as they choose.
   Times come from the opening hours in restaurant-data.js. The restaurant takes reservations by phone, so the page ends
   in a call, and nothing here books a table. What a guest tells the ask bar is filled in as well. */
(() => {
  const R = window.Restaurant, Planner = window.RestaurantPlanner, KEPT = 'royal-india-final-table';
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const SEATS = [['skyline', 'Skyline booths', 'booths-skyline'], ['falls', 'Waterfall booths', 'dining-booths'], ['long', 'Long tables', 'tables-mural']];
  const OCCASIONS = ['Birthday', 'Anniversary', 'Engagement', 'Graduation', 'Business dinner', 'Family dinner'];
  const PARTS = [['Lunch', 0, 900], ['Afternoon', 900, 1020], ['Dinner', 1020, 2880]]; // minutes after midnight
  const COUNTS = { two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, twelve: 12 };
  const DAYS = 14, STEP = 30, MANY = 20;

  const nowThere = branch => { const [date, time] = new Intl.DateTimeFormat('en-CA', { timeZone: branch.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date()).split(', '); return { date, minute: Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5)) }; };
  const show = (date, how) => new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', ...how }).format(new Date(date + 'T12:00:00Z'));
  const clock = minute => { const hour = Math.floor(minute / 60) % 24; return `${hour % 12 || 12}:${String(minute % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`; };
  // Every half hour the dining room is open, the last one half an hour before it closes, and nothing already past
  function timesOn(branch, date, now = nowThere(branch)) {
    return (R.intervals(branch, date) || []).flatMap(([from, to]) => { const list = []; for (let at = Math.ceil(from / STEP) * STEP; at <= to - STEP; at += STEP) if (date > now.date || date === now.date && at > now.minute) list.push(at); return list; });
  }
  // What a typed sentence says about the table
  function read(text, branch) {
    const now = nowThere(branch), found = Planner.understand(text, { today: now.date }), said = {};
    const people = text.match(/\b(\d{1,3})\s*(?:people|persons?|guests|adults|of us)\b/i) || text.match(/\b(?:table|party|for|of)\s+(?:for\s+|of\s+)?(\d{1,3})\b(?!\s*(?::|am\b|pm\b|[ap]\.m))/i);
    const word = text.match(new RegExp(`\\b(?:for|of|are)\\s+(${Object.keys(COUNTS).join('|')})\\b`, 'i'));
    if (people) said.people = Number(people[1]); else if (word) said.people = COUNTS[word[1].toLowerCase()];
    if (/\b(?:tonight|today)\b/i.test(text)) said.date = now.date; else if (found.date) said.date = found.date;
    const loose = text.match(/\b(?:at|around|by)\s+(1[0-2]|[1-9])(?::([0-5]\d))?\b(?!\s*(?:people|guests|[ap]\.?m))/i); // "at 7" for a table means the evening
    if (found.time) said.minute = Number(found.time.slice(0, 2)) * 60 + Number(found.time.slice(3)); else if (loose) said.minute = (Number(loose[1]) % 12 + 12) * 60 + Number(loose[2] || 0);
    if (said.people === 0 || said.people > 400) delete said.people;
    return said;
  }

  function reservations(main) {
    const branch = R.branch, data = R.data;
    let now = nowThere(branch);
    let saved = {};
    try { saved = JSON.parse(sessionStorage.getItem(KEPT)) || {}; } catch { /* Start with an empty table. */ }
    const firstDay = () => timesOn(branch, now.date, now).length ? now.date : Planner.addDays(now.date, 1);
    const table = { people: 2, date: firstDay(), minute: null, seat: '', occasion: '', ...saved };
    if (!timesOn(branch, table.date, now).length) Object.assign(table, { date: firstDay(), minute: null });
    const person = { name: '', phone: '', email: '', notes: '', agree: false };
    let ready = false;

    const dayWord = date => date === now.date ? (now.minute < 960 ? 'today' : 'tonight') : date === Planner.addDays(now.date, 1) ? 'tomorrow' : show(date, { weekday: 'long', month: 'short', day: 'numeric' });
    const seatName = () => SEATS.find(([id]) => id === table.seat)?.[1] || '';
    const peopleWord = () => `${table.people} ${table.people === 1 ? 'person' : 'people'}`;

    main.className = 'sx ev rv3';
    main.innerHTML = `<section class="sx-hero" data-service="reservations" aria-labelledby="rv3Title">
        <div class="sx-hero-photo"><img src="resimages/rip/booths-skyline.webp" alt="Booths beside the painted New York skyline at Royal India Palace" fetchpriority="high"></div>
        <div class="sx-hero-copy"><h1 id="rv3Title">Make time for the table</h1><p>The restaurant takes reservations by phone. Plan your table here, then make one short call.</p>
          <div class="sx-row"><a class="sx-btn sx-gold" href="#rv3Plan">Choose a time</a><a class="sx-btn" href="${e(branch.reservationUrl)}">Call to reserve</a></div></div>
        <div class="sx-invite"><h2>Your table</h2><p class="ev-ask" data-part="sentence"></p></div></section>
      <section class="sx-band sx-wrap rv3-plan" id="rv3Plan" aria-label="Plan your table"><div class="rv3-steps">
          <section aria-labelledby="rv3Days"><h2 id="rv3Days">Pick a day</h2><div class="rv3-days" role="group" aria-labelledby="rv3Days" data-part="days"></div></section>
          <section aria-labelledby="rv3Times" id="rv3Time"><h2 id="rv3Times">Pick a time</h2><div data-part="times"></div></section>
          <section aria-labelledby="rv3Seats"><h2 id="rv3Seats">Where would you like to sit?</h2><p class="rv3-note">We can’t promise a spot. Ask for it when you call.</p><div class="rv3-seats" role="group" aria-labelledby="rv3Seats" data-part="seats"></div></section>
        </div>
        <aside class="rv3-card" aria-labelledby="rv3Card"><h2 id="rv3Card">Your table</h2><dl data-part="summary"></dl><div data-part="finish"></div></aside></section>
      <section class="sx-band sx-wrap rv3-more" aria-labelledby="rv3More"><header class="sx-head"><h2 id="rv3More">Before you come</h2><p>${e(R.address(branch).replace(/, United States$/, ''))}<br>${e(R.status(branch).label)}</p></header>
        <ul>${[['entrance', 'Find the door', 'Directions to ' + branch.street, R.mapUrl(branch, true), ' target="_blank" rel="noopener"'],
          ['dishes-wine', 'Know what you’ll order', 'See the whole menu first', 'restaurant.html?view=menu', ''],
          ['hall-banquet', 'Bigger than a table?', 'Halls for 100 to 400 guests', 'restaurant.html?view=banquets', '']]
          .map(([photo, title, line, url, attrs]) => `<li><a href="${e(url)}"${attrs}><span class="rv3-photo"><img src="resimages/rip/${photo}.webp" alt="" loading="lazy"></span><b>${title}</b><span>${e(line)}</span></a></li>`).join('')}</ul></section>`;

    const part = name => main.querySelector(`[data-part="${name}"]`);
    const keep = () => { try { sessionStorage.setItem(KEPT, JSON.stringify(table)); } catch { /* Lasts for this page. */ } };
    function drawSentence() {
      const times = timesOn(branch, table.date, now), days = Array.from({ length: DAYS }, (_, i) => Planner.addDays(now.date, i)).filter(date => timesOn(branch, date, now).length);
      if (!days.includes(table.date)) days.push(table.date);
      part('sentence').innerHTML = `<span>A table for</span> <span class="ev-keep"><span class="ev-num"><button type="button" data-people="-1" aria-label="Fewer people"${table.people < 2 ? ' disabled' : ''}>−</button><input type="number" inputmode="numeric" min="1" max="400" value="${table.people}" data-set="people" aria-label="People"><button type="button" data-people="1" aria-label="More people">+</button></span></span>
        <select class="ev-blank is-set" data-set="date" aria-label="Day">${days.map(date => `<option value="${date}"${date === table.date ? ' selected' : ''}>${e(dayWord(date))}</option>`).join('')}</select>
        <span class="ev-keep"><span>at</span> <select class="ev-blank${table.minute == null ? '' : ' is-set'}" data-set="minute" aria-label="Time"><option value="">a time</option>${times.map(at => `<option value="${at}"${at === table.minute ? ' selected' : ''}>${clock(at)}</option>`).join('')}</select></span>
        <span class="ev-keep"><span>for</span> <select class="ev-blank${table.occasion ? ' is-set' : ''}" data-set="occasion" aria-label="Occasion (optional)"><option value="">no occasion</option>${OCCASIONS.map(name => `<option value="${name}"${name === table.occasion ? ' selected' : ''}>${/^[AE]/.test(name) ? 'an' : 'a'} ${name.toLowerCase()}</option>`).join('')}</select></span>`;
    }
    function drawDays() {
      const last = Planner.addDays(now.date, DAYS - 1), later = table.date > last;
      part('days').innerHTML = Array.from({ length: DAYS }, (_, i) => Planner.addDays(now.date, i)).map((date, i) => {
        const open = timesOn(branch, date, now).length;
        return `<button type="button" data-day="${date}" aria-pressed="${date === table.date}"${open ? '' : ' disabled'} aria-label="${e(show(date, { weekday: 'long', month: 'long', day: 'numeric' }))}${open ? '' : ', no times left'}"><span>${i ? show(date, { weekday: 'short' }) : 'Today'}</span><b>${Number(date.slice(8))}</b><small>${show(date, { month: 'short' })}</small></button>`;
      }).join('') + `<label class="rv3-later${later ? ' is-set' : ''}"><span>${later ? e(show(table.date, { weekday: 'long', month: 'long', day: 'numeric' })) : 'A later date'}</span>${icon('nav-events')}<input type="date" min="${now.date}" value="${later ? table.date : ''}" data-set="date" aria-label="A later date"></label>`;
    }
    function drawTimes() {
      const times = timesOn(branch, table.date, now);
      part('times').innerHTML = times.length ? PARTS.map(([name, from, to]) => [name, times.filter(at => at >= from && at < to)]).filter(([, list]) => list.length)
        .map(([name, list]) => `<div class="rv3-part" role="group" aria-label="${name}"><h3>${name}</h3><div>${list.map(at => `<button type="button" data-minute="${at}" aria-pressed="${at === table.minute}">${clock(at)}</button>`).join('')}</div></div>`).join('')
        : '<p class="rv3-note">No times are left on this day. Please pick another one.</p>';
    }
    function drawSeats() {
      part('seats').innerHTML = SEATS.map(([id, name, photo]) => `<button type="button" data-seat="${id}" aria-pressed="${id === table.seat}"><span class="rv3-photo"><img src="resimages/rip/${photo}.webp" alt="" loading="lazy"></span><b>${name}</b></button>`).join('');
    }
    function drawSummary() {
      const row = (name, value, empty) => `<div${value ? '' : ' class="is-empty"'}><dt>${name}</dt><dd>${e(value || empty)}</dd></div>`;
      part('summary').innerHTML = row('For', peopleWord()) + row('On', show(table.date, { weekday: 'long', month: 'long', day: 'numeric' })) + row('At', table.minute == null ? '' : clock(table.minute), 'Pick a time') + (table.seat ? row('In', seatName()) : '') + (table.occasion ? row('Occasion', table.occasion) : '')
        + (table.people >= MANY ? `<p>For ${table.people}, a private hall may suit you better. <a href="restaurant.html?view=banquets">See the halls</a></p>` : '');
    }
    const details = () => [['Location', branch.name], ['Full name', person.name], ['Phone', person.phone], ['Email', person.email], ['Guest count', table.people], ['Preferred date', show(table.date, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })], ['Preferred start time', clock(table.minute)], ['Seating', seatName()], ['Occasion', table.occasion], ['Requests', person.notes]].filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`).join('\n');
    function drawFinish() {
      const status = R.status(branch);
      part('finish').innerHTML = ready
        ? `<div class="rv3-ready" tabindex="-1" role="status"><p class="rv3-say">“Hello, I’d like a table for ${table.people} on ${e(show(table.date, { weekday: 'long', month: 'long', day: 'numeric' }))} at ${clock(table.minute)}${table.seat ? ', in the ' + e(seatName().toLowerCase()) + ' if you can' : ''}. The name is ${e(person.name)}.”</p>
            ${person.notes ? `<p>Also mention: ${e(person.notes)}</p>` : ''}<a class="sx-btn sx-solid" href="${e(branch.reservationUrl)}">${icon('phone')}Call ${e(branch.phoneLabel)}</a>
            <div class="rv3-two"><button type="button" class="sx-btn" data-copy>Copy the details</button><button type="button" class="sx-btn" data-change>Change something</button></div>
            <p>Your request is ready to discuss by phone. No table has been booked.${status.state === 'closed' ? ' ' + e(status.label) + '.' : ''}</p></div>`
        : `<form class="rv3-form" novalidate><div class="rv3-two"><label><span>Full name</span><input name="name" autocomplete="name" maxlength="100" required value="${e(person.name)}"></label>
            <label><span>Phone</span><input name="phone" type="tel" autocomplete="tel" maxlength="30" required value="${e(person.phone)}"></label></div>
            <label><span>Email</span><input name="email" type="email" autocomplete="email" maxlength="150" required value="${e(person.email)}"></label>
            <label><span>Accessibility and other requests</span><input name="notes" maxlength="1200" placeholder="Optional" value="${e(person.notes)}"></label>
            <label class="rv3-agree"><input type="checkbox" name="agree"${person.agree ? ' checked' : ''} required><span>I agree to be contacted about this request.</span></label>
            <p class="rv3-missing" role="alert"></p>
            <button type="submit" class="sx-btn sx-solid">Review request</button><p>Availability is confirmed directly by the restaurant.</p></form>`;
    }
    function draw(changed = true) { // the drawn parts follow the table; the form keeps what was typed
      const held = main.contains(document.activeElement) ? document.activeElement : null, again = held && ['day', 'minute', 'seat', 'people', 'set'].find(key => held.dataset[key] !== undefined), box = held?.closest('[data-part]')?.dataset.part;
      const value = again && held.dataset[again];
      drawSentence(); drawDays(); drawTimes(); drawSeats(); drawSummary();
      if (ready && changed) { ready = false; drawFinish(); }
      if (again) part(box)?.querySelector(`[data-${again}="${value}"]`)?.focus({ preventScroll: true });
      keep();
    }
    function change(next) {
      Object.assign(table, next);
      table.people = Math.min(400, Math.max(1, Math.round(table.people) || 1));
      if (next.date && table.minute != null && !timesOn(branch, table.date, now).includes(table.minute)) table.minute = null;
      draw();
    }
    drawFinish(); draw(false);

    main.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const { day, minute, seat, people } = button.dataset;
      if (day) change({ date: day });
      else if (minute) change({ minute: Number(minute) });
      else if (seat) change({ seat: table.seat === seat ? '' : seat });
      else if (people) change({ people: table.people + Number(people) });
      else if (button.hasAttribute('data-change')) { ready = false; drawFinish(); main.querySelector('.rv3-form input').focus(); }
      else if (button.hasAttribute('data-copy')) {
        const done = text => { button.textContent = text; setTimeout(() => { button.textContent = 'Copy the details'; }, 2200); };
        (navigator.clipboard?.writeText(details()) || Promise.reject()).then(() => done('Copied'), () => done('Copying is blocked here'));
      }
    });
    main.addEventListener('change', event => {
      const name = event.target.dataset.set, value = event.target.value;
      if (name === 'people') change({ people: Number(value) });
      else if (name === 'date' && value) { if (value >= now.date) change({ date: value }); else draw(false); }
      else if (name === 'minute') change({ minute: value === '' ? null : Number(value) });
      else if (name === 'occasion') change({ occasion: value });
    });
    main.addEventListener('input', event => { const { name, value, type, checked } = event.target; if (event.target.closest('.rv3-form') && name in person) person[name] = type === 'checkbox' ? checked : value.trimStart(); });
    main.addEventListener('submit', event => {
      event.preventDefault();
      const form = event.target, missing = form.querySelector('.rv3-missing');
      if (table.minute == null) { missing.textContent = 'Pick a time first.'; document.querySelector('#rv3Time').scrollIntoView({ block: 'center' }); part('times').querySelector('button')?.focus({ preventScroll: true }); return; }
      const wrong = [...form.elements].find(field => field.willValidate && (!field.validity.valid || field.required && field.type !== 'checkbox' && !field.value.trim()));
      if (wrong) { missing.textContent = { name: 'Please add your full name.', phone: 'Please add a phone number.', email: 'Please add a valid email address.', agree: 'Please agree to be contacted about this request.' }[wrong.name] || 'Please check this answer.'; wrong.focus(); return; }
      ready = true;
      drawFinish();
      main.querySelector('.rv3-ready').focus({ preventScroll: true });
    });
    // "Table for 6 on Saturday at 8" in the ask bar or the chat fills the page in too
    const heard = text => { const said = read(text, branch), next = {}; if (said.people) next.people = said.people; if (said.date >= now.date) next.date = said.date; if (said.minute != null && timesOn(branch, next.date || table.date, now).includes(said.minute)) next.minute = said.minute; if (Object.keys(next).length) change(next); };
    document.addEventListener('final:said', event => heard(event.detail));
    document.addEventListener('submit', event => { if (event.target.matches?.('#palaceChat .sx-say')) heard(event.target.elements.message?.value || ''); }, true);
    document.addEventListener('click', event => { const say = event.target.closest?.('#palaceChat [data-chat-say]'); if (say) heard(say.dataset.chatSay); }, true);
    // A page left open overnight offers only what is still ahead
    document.addEventListener('visibilitychange', () => { if (document.hidden) return; const then = nowThere(branch); if (then.date === now.date && then.minute - now.minute < STEP) return; now = then; if (!timesOn(branch, table.date, now).length) table.date = firstDay(); if (!timesOn(branch, table.date, now).includes(table.minute)) table.minute = null; draw(false); });
  }

  window.RestaurantViews = { ...window.RestaurantViews, reservations };
  window.finalTable = { timesOn, read, clock };

  /* palace.js runs on these pages too, and would draw the older table block over the combo section on Offers */
  const offers = window.RestaurantOffers;
  window.final?.continueChat?.(); // a conversation begun on another page goes on here: final.js
  if (offers) {
    const { mountTables } = offers;
    offers.mountTables = (host, options) => { if (!host.classList.contains('sx-meals')) mountTables(host, options); };
  }
})();
