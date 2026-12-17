/* Homepage welcome note. Pages with a slot show it in the page until dismissed.
   Customer accounts are not connected yet, so the window offers what works today. Set accountUrl in restaurant-data.js
   and it leads with the real sign-in page. The reward figures come from restaurant-plans.js. */
(() => {
  const R = window.Restaurant, data = R.data, root = document.documentElement, rewards = data.rewards;
  const slot = document.querySelector('#palaceWelcome');
  const SHOW_AFTER = 1400, STAY = 20000, KEY = slot ? 'palace-welcome-dismissed' : 'palace-welcome';
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const secure = value => /^https:\/\//.test(value || '') ? value : '';
  const ico = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const back = rewards ? `${money(rewards.back)} back on every ${money(rewards.spend)}` : '';

  const note = document.createElement('aside');
  note.className = 'welcome';
  if (slot) note.classList.add('welcome-inline');
  note.setAttribute('aria-label', 'Join the Palace');
  note.inert = true;
  note.innerHTML = `<div><p class="welcome-title">Join the Palace</p><p>${back ? `${e(rewards.name)} gives you ${back}.` : 'Rewards, orders and event plans in one place.'}</p>
      <button type="button" class="welcome-go" aria-haspopup="dialog" aria-controls="welcomeDialog">Sign In / Join</button></div>
    <button type="button" class="welcome-x" aria-label="Close this message">${ico('x')}</button>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'welcome-dialog';
  dialog.id = 'welcomeDialog';
  dialog.setAttribute('aria-labelledby', 'welcomeTitle');
  (slot || document.body).append(note);
  document.body.append(dialog);

  function paint() {
    const branch = R.branch, account = secure(branch?.accountUrl || data.accountUrl);
    const join = branch?.email && rewards ? `mailto:${branch.email}?subject=${encodeURIComponent('Join ' + rewards.name)}&body=${encodeURIComponent(`Hello,\n\nI’d like to join ${rewards.name}.\n\nName: \nPhone: `)}` : '';
    const way = (icon, name, text, url) => url ? `<li><a href="${e(url)}" data-rpx-pass>${ico(icon)}<b>${e(name)}</b><small>${e(text)}</small>${ico('arrow')}</a></li>` : '';
    dialog.innerHTML = `<form method="dialog" class="welcome-close"><button type="submit" aria-label="Close sign in" autofocus>${ico('x')}</button></form>
      <div class="welcome-in">
        <div class="welcome-side"><img src="resimages/rip/logo.webp" width="1400" height="1008" alt="Royal India Palace">${back ? `<p>${e(rewards.name)}: ${back}</p>` : ''}</div>
        <div class="welcome-main"><h2 id="welcomeTitle">Sign In / Join</h2>
          <p>${account ? 'Open your Palace account, or join in a minute.' : 'Earn rewards, order ahead and keep your event plans in one place.'}</p>
          <ul>${way('user', 'Sign in or create an account', 'Opens the Palace’s account page', account)}${way('nav-rewards', `Join ${rewards?.name}`, `${back}. Send your name and phone number by email.`, join)}${way('bag', 'Order online', 'Pickup or delivery, on the Palace’s ordering page', secure(branch?.orderUrl))}${way('nav-my-events', 'My Royal Events', 'Your saved event plan on this device', 'restaurant.html?view=my-events' + (R.preview ? '&preview=1' : ''))}</ul>
          ${account ? '' : '<p class="welcome-fine">Online accounts are not connected on this site yet. The options above work today.</p>'}</div>
      </div>`;
  }
  paint();
  document.addEventListener('restaurant:branch', paint);

  let timer = 0;
  const remember = () => {
    try { sessionStorage.setItem(KEY, '1'); } catch { /* The note can still be dismissed on this page. */ }
  };
  const hide = () => {
    clearTimeout(timer);
    note.classList.remove('is-on');
    note.inert = true;
    if (slot) { slot.hidden = true; remember(); }
  };
  const busy = () => document.hidden || root.matches('.book-open,.menu-open,.chat-open,.footer-in-view,.rpx-open') || document.querySelector('dialog[open]');
  const leave = () => { if (note.matches(':hover') || note.contains(document.activeElement)) timer = setTimeout(leave, 4000); else hide(); };
  function show() {
    if (busy()) { timer = setTimeout(show, 1000); return; } // waits for the guest to finish what is open
    remember();
    note.inert = false;
    note.classList.add('is-on');
    timer = setTimeout(leave, STAY);
  }
  let seen = false;
  try { seen = Boolean(sessionStorage.getItem(KEY)); } catch { /* Treated as a first visit. */ }
  if (!seen && slot) {
    slot.hidden = false;
    note.inert = false;
    note.classList.add('is-on');
  } else if (!seen) timer = setTimeout(show, SHOW_AFTER);

  note.querySelector('.welcome-x').addEventListener('click', hide);
  const joinButton = note.querySelector('.welcome-go');
  joinButton.addEventListener('click', () => {
    if (!slot) hide();
    dialog.showModal();
    dialog.scrollTop = 0;
  });
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    const trigger = slot && !slot.hidden ? joinButton : document.querySelector('#customerAccount summary');
    trigger?.focus({ preventScroll: true });
  });
})();
