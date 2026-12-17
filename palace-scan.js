/* Scan the menu: a small tab on the right edge of the homepage. Point at it, tap it or tab to it and the QR code
   slides out. The code comes from the location's own details. Styles are in palace-menu.css. */
(() => {
  const R = window.Restaurant;
  if (!R) return;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const box = document.createElement('aside');
  box.className = 'scan';
  box.setAttribute('aria-label', 'Scan the menu');
  document.body.append(box);
  let tab, card, leave = 0, pinned = false;

  function paint() {
    const { menuQr: code, menuPdf } = R.branch || {};
    box.hidden = !code;
    if (!code) return;
    box.innerHTML = `<button class="scan-tab" type="button" aria-expanded="false" aria-controls="scanCard" aria-label="Scan the menu with your phone">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="#4a1220" stroke-width="1.8" d="M3.5 8V5A1.5 1.5 0 0 1 5 3.5h3M16 3.5h3A1.5 1.5 0 0 1 20.5 5v3M20.5 16v3A1.5 1.5 0 0 1 19 20.5h-3M8 20.5H5A1.5 1.5 0 0 1 3.5 19v-3"/><path class="scan-mark" fill="#4a1220" stroke="none" d="M6.4 6.4h4.3v4.3H6.4zM13.3 6.4h4.3v4.3h-4.3zM6.4 13.3h4.3v4.3H6.4zM13.5 13.5h1.6v1.6h-1.6zM16.1 13.5H17.7v1.6H16.1zM13.5 16.1h1.6V17.7h-1.6zM16.1 16.1H17.7V17.7H16.1z"/><path class="scan-beam" fill="none" stroke="#6b3010" stroke-width="1.6" d="M5.2 12h13.6"/></svg>
        <span>Scan menu</span></button>
      <div class="scan-card" id="scanCard">
        <p class="scan-title">Our menu, on your phone</p>
        <img src="${e(code.image)}" alt="QR code that opens the Royal India Palace menu" width="200" height="200" loading="lazy" decoding="async">
        <p>Point your phone’s camera here.</p>
        <p class="scan-links"><a href="${e(code.url)}" target="_blank" rel="noopener" data-rpx-pass>Open it here</a>${menuPdf ? '<button type="button" data-take-menu aria-haspopup="dialog">Download</button>' : ''}</p>
      </div>`;
    [tab, card] = box.children;
    show(false);
  }
  function show(on) {
    clearTimeout(leave);
    if (!on) pinned = false;
    box.classList.toggle('is-open', on);
    tab.setAttribute('aria-expanded', String(on));
    card.inert = !on;
  }
  box.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') show(true); });
  box.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !pinned) leave = setTimeout(() => show(false), 260);
  });
  box.addEventListener('click', event => {
    if (event.target.closest('[data-take-menu]')) { show(false); return; }
    if (!event.target.closest('.scan-tab')) return;
    // A click keeps the card that pointing opened. The next click puts it away.
    const on = !pinned;
    show(on);
    pinned = on;
  });
  document.addEventListener('click', event => { if (!box.contains(event.target) && box.classList.contains('is-open')) show(false); });
  box.addEventListener('focusout', event => { if (event.relatedTarget && !box.contains(event.relatedTarget)) show(false); });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !box.classList.contains('is-open')) return;
    const inside = box.contains(document.activeElement);
    show(false);
    if (inside) tab.focus({ preventScroll: true });
  });
  document.addEventListener('restaurant:branch', paint);
  paint();
})();
