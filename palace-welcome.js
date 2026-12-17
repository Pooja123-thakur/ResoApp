/* Rewards and account options opened from AI Assist on the homepage. */
(() => {
  const R = window.Restaurant;
  const panel = document.querySelector('#chatPanel');
  if (!panel) return;

  const rewards = R.data.rewards;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[char]));
  const money = minor => R.money(minor).replace(/\.00$/, '');
  const secure = value => /^https:\/\//.test(value || '') ? value : '';
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const benefit = rewards ? `${money(rewards.back)} back on every ${money(rewards.spend)}` : '';

  const actions = document.createElement('div');
  actions.className = 'welcome-chat-actions';
  actions.innerHTML = `<button class="welcome-chat-launch" type="button" aria-haspopup="dialog" aria-controls="welcomeDialog">${icon('nav-rewards')}<span>Join the Palace</span>${icon('arrow')}</button>`;
  panel.classList.add('welcome-chat-panel');
  panel.append(actions);
  const trigger = actions.querySelector('button');

  const dialog = document.createElement('dialog');
  dialog.className = 'welcome-dialog';
  dialog.id = 'welcomeDialog';
  dialog.setAttribute('aria-labelledby', 'welcomeTitle');
  dialog.setAttribute('closedby', 'none');
  document.body.append(dialog);

  function paint() {
    const branch = R.branch;
    const account = secure(branch?.accountUrl || R.data.accountUrl);
    const join = branch?.email && rewards
      ? `mailto:${branch.email}?subject=${encodeURIComponent('Join ' + rewards.name)}&body=${encodeURIComponent('Hello,\n\nI’d like to join ' + rewards.name + '.\n\nName: \nPhone: ')}`
      : '';
    const link = (name, label, text, url) => url ? `<li><a href="${escape(url)}" data-rpx-pass>${icon(name)}<span><b>${escape(label)}</b><small>${escape(text)}</small></span>${icon('arrow')}</a></li>` : '';
    const pages = document.documentElement.classList.contains('final') ? 'final-pages.html' : 'new3-pages.html';
    dialog.innerHTML = `<form method="dialog" class="welcome-close"><button type="submit" aria-label="Close Join the Palace" autofocus>${icon('x')}</button></form>
      <header class="welcome-panel-head">
        <img src="resimages/rip/logo.webp" width="1400" height="1008" alt="Royal India Palace">
        <h2 id="welcomeTitle">Join the Palace</h2>
        ${benefit ? `<p>${escape(rewards.name)} gives you <strong>${escape(benefit)}</strong>.</p>` : ''}
      </header>
      <div class="welcome-panel-main">
        <ul>
          ${link('user', 'Sign in or create an account', 'Open the Palace account page.', account)}
          ${link('nav-rewards', 'Join ' + rewards?.name, 'Send your name and phone number by email.', join)}
          ${link('bag', 'Order online', 'Order pickup or delivery.', secure(branch?.orderUrl))}
          ${link('nav-my-events', 'My Royal Events', 'View your saved event plan.', pages + '?view=my-events' + (R.preview ? '&preview=1' : ''))}
        </ul>
      </div>`;
  }

  let opener = trigger;
  function openOptions(button) {
    if (dialog.open) return;
    opener = button;
    dialog.toggleAttribute('data-from-splash', Boolean(button.closest('#joinSplash')));
    paint();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  trigger.addEventListener('click', () => openOptions(trigger));
  document.addEventListener('palace:join-options', event => openOptions(event.target));
  dialog.addEventListener('cancel', event => event.preventDefault());
  dialog.addEventListener('close', () => {
    const deadline = performance.now() + 650;
    function restoreFocus() {
      const active = document.activeElement;
      if (dialog.open || (opener === trigger && panel.inert) || (active !== panel && active !== document.body && active !== opener)) return;
      opener.focus({ preventScroll: true });
      if (document.activeElement !== opener && performance.now() < deadline) requestAnimationFrame(restoreFocus);
    }
    requestAnimationFrame(restoreFocus);
  });
})();
