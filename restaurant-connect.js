(() => {
  const R = window.Restaurant;
  const escape = value => String(value).replace(/[&<>"']/g, character =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
  const brandIcons = new Set(['instagram', 'facebook', 'google']);
  const icon = name => brandIcons.has(name)
    ? `<img class="connect-icon" src="resimages/social/${name}.svg" width="24" height="24" alt="">`
    : `<svg class="connect-icon" aria-hidden="true"><use href="#connect-${name}"/></svg>`;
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
  document.querySelectorAll('[data-restaurant-social]').forEach(footerSocial => {
    footerSocial.innerHTML = socialLinks;
    footerSocial.hidden = !socialLinks;
  });

  document.body.insertAdjacentHTML('beforeend', `
<svg width="0" height="0" class="connect-symbols" aria-hidden="true">
  <symbol id="connect-chat" viewBox="0 0 24 24"><path d="M20 11.5a8 8 0 0 1-8 8 8.2 8.2 0 0 1-3.4-.7L4 20l1.2-4.2A8 8 0 1 1 20 11.5Z"/><path d="M8 10h8m-8 3h5"/></symbol>
  <symbol id="connect-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="3.5" ry="8"/><path d="M4 12h16"/></symbol>
</svg>
<nav class="restaurant-connect" aria-label="Quick contact">
  <div class="connect-inner">
    <div class="connect-heading" aria-hidden="true">
      <span class="connect-emblem">${icon('chat')}</span>
      <span>Connect with the Palace</span>
    </div>
    <ul class="connect-items connect-near"></ul>
  </div>
</nav>`);
  const bar = document.querySelector('.restaurant-connect');
  const nearby = bar.querySelector('.connect-near');
  const quickLink = (label, url, symbol, attributes) => `<li><a class="connect-shortcut" href="${escape(url)}" ${attributes} data-rpx-pass>
    <svg class="connect-icon" aria-hidden="true"><use href="#i-${symbol}"/></svg><span>${label}</span></a></li>`;
  function paintNearby() {
    const main = R.branches[0], branch = R.branch || main;
    const phone = branch?.phone || main?.phone;
    nearby.innerHTML = (phone ? quickLink('Call', 'tel:' + phone, 'phone', '') : '') +
      quickLink('Directions', branch?.directionsUrl || R.mapUrl(branch, true), 'pin', 'target="_blank" rel="noopener noreferrer"');
  }
  paintNearby();
  document.addEventListener('restaurant:branch', paintNearby);

  const setBarHeight = () => {
    document.documentElement.style.setProperty('--connect-bar-height', bar.offsetHeight + 'px');
  };
  setBarHeight();
  new ResizeObserver(setBarHeight).observe(bar);
})();
