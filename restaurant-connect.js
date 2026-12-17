(() => {
  const R = window.Restaurant;
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const icon = name => `<svg class="connect-icon" aria-hidden="true"><use href="#connect-${name}"/></svg>`;
  function httpsLink(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' ? url.href : '';
    } catch { return ''; }
  }
  const socialIcons = new Map([['instagram', 'instagram'], ['facebook', 'facebook']]);
  const socials = (R.data.social || []).flatMap(profile => {
    if (!Array.isArray(profile) || typeof profile[0] !== 'string' || !profile[0].trim()) return [];
    const [label, value] = profile;
    const url = httpsLink(value);
    return url ? [{ label, url, symbol: socialIcons.get(label.toLowerCase()) || 'globe' }] : [];
  });
  const reviews = httpsLink(R.data.reviewsUrl);
  if (reviews) socials.push({ label: 'Google Reviews', url: reviews, symbol: 'google' });

  const socialLinks = socials.map(({ label, url, symbol }) =>
    `<li><a href="${escape(url)}" target="_blank" rel="noopener noreferrer" data-rpx-pass>${icon(symbol)}<span>${escape(label)}</span></a></li>`
  ).join('');
  const footerSocial = document.querySelector('[data-restaurant-social]');
  if (footerSocial) {
    footerSocial.innerHTML = socialLinks;
    if (!socialLinks) footerSocial.closest('section').hidden = true;
  }

  document.body.insertAdjacentHTML('beforeend', `
<svg width="0" height="0" class="connect-symbols" aria-hidden="true">
  <symbol id="connect-facebook" viewBox="0 0 24 24"><path fill="currentColor" d="M14 22v-9h3l.5-3.5H14V7.3c0-1 .3-1.7 1.8-1.7h1.9V2.5a24 24 0 0 0-2.8-.2C12 2.3 10 4 10 7.1v2.4H7V13h3v9z"/></symbol>
  <symbol id="connect-instagram" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/></g><circle cx="17.5" cy="6.6" r="1.15" fill="currentColor"/></symbol>
  <symbol id="connect-google" viewBox="0 0 24 24"><path fill="currentColor" d="M21.6 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.4a4.6 4.6 0 0 1-2 3.1 6 6 0 1 1 0-10.3l2.9-2.8A10 10 0 1 0 12 22c5.8 0 9.6-4.1 9.6-9.8z"/></symbol>
  <symbol id="connect-chat" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-8 8 8.2 8.2 0 0 1-3.4-.7L4 20l1.2-4.2A8 8 0 1 1 20 11.5Z"/><path d="M8 10h8m-8 3h5"/></symbol>
  <symbol id="connect-whatsapp" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-8 8 8.2 8.2 0 0 1-3.4-.7L4 20l1.2-4.2A8 8 0 1 1 20 11.5Z"/><path fill="currentColor" stroke="none" d="M9.1 7.5c.4 0 .5.2.6.4l.8 1.7c.1.3 0 .5-.2.7l-.5.6c.5 1 1.5 2 2.8 2.5l.7-.8c.2-.2.4-.3.6-.2l1.8.9c.3.1.4.3.4.5 0 1.2-1 2-2.3 2-2.6-.2-5.8-3.3-6.2-5.9-.2-1.1.5-2.4 1.5-2.4Z"/></symbol>
  <symbol id="connect-agent" viewBox="0 0 24 24"><path d="M11 3c0 5-2 7-7 7 5 0 7 2 7 7 0-5 2-7 7-7-5 0-7-2-7-7Zm7 11c0 2.7-1.3 4-4 4 2.7 0 4 1.3 4 4 0-2.7 1.3-4 4-4-2.7 0-4-1.3-4-4Z"/></symbol>
  <symbol id="connect-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4 12h16"/></symbol>
</svg>
<nav class="restaurant-connect" aria-label="Chat and social links">
  <div class="connect-inner">
    <div class="connect-heading" aria-hidden="true">
      <span class="connect-emblem">${icon('chat')}</span>
      <span>Connect with the Palace</span>
    </div>
    <ul class="connect-items">
      <li class="connect-chat-option" data-connect-whatsapp></li>
      <li class="connect-chat-option" data-connect-chatbot></li>
      ${socials.map(({ label, url, symbol }) => `<li class="connect-social-option">
        <a class="connect-shortcut" href="${escape(url)}" target="_blank" rel="noopener noreferrer" data-rpx-pass aria-label="${escape(label)}">
          ${icon(symbol)}<span>${symbol === 'google' ? 'Reviews' : escape(label)}</span>
        </a>
      </li>`).join('')}
    </ul>
  </div>
</nav>`);
  const bar = document.querySelector('.restaurant-connect');
  const whatsapp = bar.querySelector('[data-connect-whatsapp]');
  const chatbot = bar.querySelector('[data-connect-chatbot]');
  function action(label, url, symbol) {
    const content = `${icon(symbol)}<span>${label}</span>`;
    const classes = `connect-shortcut connect-action connect-${symbol}`;
    return url
      ? `<a class="${classes}" href="${escape(url)}" target="_blank" rel="noopener noreferrer" data-rpx-pass>${content}</a>`
      : `<span class="${classes}" role="link" aria-disabled="true">${content}</span>`;
  }
  function paintWhatsApp() {
    whatsapp.innerHTML = action('WhatsApp', R.whatsappUrl(), 'whatsapp');
  }
  paintWhatsApp();
  const hint = window.RestaurantChat?.hint;
  if (hint) { // AI Assist answers about the whole website; the button above it helps with this page
    whatsapp.before(chatbot);
    chatbot.classList.add('connect-assist');
    chatbot.innerHTML = `<button type="button" class="connect-shortcut connect-action" data-chat-site aria-haspopup="dialog" aria-describedby="connectTip">${icon('agent')}<span>AI Assist</span></button>
      <p class="connect-tip" id="connectTip" role="tooltip"></p>`;
    const tip = chatbot.querySelector('.connect-tip');
    const say = () => { tip.textContent = hint() + ' ✨'; };
    say();
    chatbot.addEventListener('pointerenter', say);
    chatbot.addEventListener('focusin', say);
  } else if (window.RestaurantChat) chatbot.remove(); // the chat button covers it
  else chatbot.innerHTML = action('AI Chat', httpsLink(R.data.chatbotUrl), 'agent');
  document.addEventListener('restaurant:branch', paintWhatsApp);

  const setBarHeight = () => {
    document.documentElement.style.setProperty('--connect-bar-height', bar.offsetHeight + 'px');
  };
  setBarHeight();
  new ResizeObserver(setBarHeight).observe(bar);
})();
