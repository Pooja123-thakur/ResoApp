/* "Download or scan": the printed menu to keep, and the scan card to open it on a phone.
   Anything with data-take-menu opens it. The files come from tools/build-menu-pdf.py. */
(() => {
  const R = window.Restaurant;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const buttons = () => document.querySelectorAll('[data-take-menu]');
  const paint = () => buttons().forEach(button => { button.hidden = !R.branch?.menuPdf; });
  let dialog;
  function build() {
    const { menuPdf, menuQr, scanCardPdf } = R.branch;
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.className = 'take';
      dialog.setAttribute('aria-labelledby', 'takeTitle');
      document.body.append(dialog);
      dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
    }
    const page = (name, place) => `<img class="is-${place}" src="resimages/menu/${name}.webp" alt="" width="935" height="1210" decoding="async">`;
    dialog.innerHTML = `<form method="dialog"><button class="take-close" type="submit" aria-label="Close" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></form>
      <section class="take-keep">
        <div class="take-pages" aria-hidden="true">${page('mains', 'third')}${page('starters', 'second')}${page('cover', 'first')}</div>
        <h2 id="takeTitle">Take the menu with you</h2>
        <p>Every dish and price on four printable pages.</p>
        <a class="take-btn" href="${e(menuPdf)}" download data-rpx-pass>Download the menu <span>PDF, 1 MB</span></a>
      </section>
      ${menuQr ? `<section class="take-scan" aria-labelledby="takeScan">
        <img src="resimages/menu/scan-card.webp" alt="Palace scan card with a QR code for the menu" width="750" height="1050" decoding="async">
        <div><h2 id="takeScan">Or scan it</h2>
        <p>Point your phone’s camera at the card to open our menu.</p>
        <p class="take-links"><a href="${e(menuQr.url)}" target="_blank" rel="noopener" data-rpx-pass>Open it here</a>${scanCardPdf ? `<a href="${e(scanCardPdf)}" download data-rpx-pass>Print the card</a>` : ''}</p></div>
      </section>` : ''}`;
  }
  document.addEventListener('click', event => {
    if (!event.target.closest('[data-take-menu]') || !R.branch?.menuPdf) return;
    build();
    dialog.showModal();
  });
  document.addEventListener('restaurant:branch', paint);
  paint();
})();
