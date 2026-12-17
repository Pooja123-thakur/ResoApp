/* The right-hand bag and the standalone bag page use the same items and controls. */
window.RestaurantBag = (() => {
  const R = window.Restaurant;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const money = value => escape(R.money(value));
  const menuUrl = 'restaurant.html?view=menu' + (R.preview ? '&amp;preview=1' : '');
  const menuLink = label => `<a class="rp-btn" href="${menuUrl}" data-rpx-pass>${label}</a>`;

  function orderLink(label, value) {
    if (typeof value !== 'string' || !/^(?:https?:\/\/|tel:)/i.test(value)) return '';
    return `<a class="rp-btn rp-primary" href="${escape(value)}" data-rpx-pass>${label}</a>`;
  }

  // One note for the whole order. MenuAssist carries it; pages without MenuAssist leave it out.
  let notes = 0;
  function noteHTML(branch) {
    if (!window.RestaurantOrder) return '';
    const id = 'bagNote' + ++notes;
    const phone = branch?.phone ? `<a href="tel:${escape(branch.phone)}">call the Palace</a>` : 'tell the Palace';
    return `<section class="bag-note">
      <label for="${id}">Special notes</label>
      <textarea id="${id}" data-bag-note rows="3" maxlength="${R.NOTE_LENGTH}" placeholder="Extra napkins, sauce on the side, ring the bell" aria-describedby="${id}Hint">${escape(R.note)}</textarea>
      <p id="${id}Hint">MenuAssist keeps this with your order. Ordering online? Add it there too. For an allergy, please ${phone}.</p>
    </section>`;
  }

  function mount(host, { closeButton, count } = {}) {
    let previousLayout;
    function paint() {
      const lines = R.bag;
      const branch = R.branch;
      const layout = JSON.stringify([branch?.id, lines.map(line => line.key)]);
      if (layout !== previousLayout) {
        previousLayout = layout;
        const focusedRemove = host.contains(document.activeElement) ? document.activeElement.dataset.bagRemove : undefined;
        host.innerHTML = lines.length ? `<div class="rp-cols bag-layout"><div class="rp-menu-list bag-items">
          ${lines.map((line, index) => {
            const options = line.options?.length ? `<p class="bag-item-options">${line.options.map(escape).join(', ')}</p>` : '';
            return `<article class="rp-card rp-bag-row">
            ${line.image ? `<img class="bag-item-photo" src="resimages/${escape(line.image)}.webp" alt="" loading="lazy">` : '<span class="bag-item-photo"></span>'}
            <div class="bag-item-details"><h2>${escape(line.name)}</h2><span class="bag-unit-price">${money(line.unit)} each</span>${closeButton ? '' : options}</div>
            ${closeButton ? `<strong class="bag-line-total" data-bag-line-total></strong>${options}` : ''}
            <label class="bag-quantity">${closeButton ? 'Qty' : 'Quantity'}<input type="number" min="1" max="99" step="1" required value="${line.quantity}" data-bag-qty="${index}" aria-label="Quantity for ${escape(line.name)}"></label>
            <button class="rp-btn bag-remove" data-bag-remove="${index}" type="button" aria-label="Remove ${escape(line.name)}">Remove</button>
          </article>`;
          }).join('')}
          ${noteHTML(branch)}</div><section class="rp-card bag-summary" aria-label="Order summary">${closeButton ? '' : `<h2>Order summary</h2><p>${escape(branch?.name)}</p>`}
            <p class="bag-subtotal" aria-live="polite">Subtotal <strong data-bag-subtotal></strong></p>
            <p class="rp-note">Final prices, taxes, fees and fulfillment availability are confirmed in the official checkout.</p>
            ${lines.some(line => line.feastId) ? '<p class="rp-note">Sharing tables are ordered by phone.</p>' : ''}
            <div class="rp-actions">${window.RestaurantOrder ? '<button type="button" class="rp-btn rp-primary" data-order-start>Finish with MenuAssist</button>' : ''}${orderLink('Order online', branch?.orderUrl)}${lines.some(line => line.feastId) ? orderLink('Call to order your table', branch?.phone && 'tel:' + branch.phone) : ''}${closeButton ? '<button type="button" class="rp-btn" data-bag-close>Keep browsing</button>' : menuLink('Keep browsing')}</div>
          </section></div>` : closeButton ? `<div class="bag-empty">
              <span class="bag-empty-mark"><svg class="ico" aria-hidden="true"><use href="#${window.RestaurantOrder ? 'i-takeout' : 'i-bag'}"/></svg></span>
              <h3>Add dishes from the menu to get started.</h3>${menuLink('Browse menu')}
            </div>` : `<p class="rp-tools">Add dishes from the menu to get started.</p>${menuLink('Browse menu')}`;
        if (focusedRemove !== undefined) {
          const buttons = host.querySelectorAll('[data-bag-remove]');
          (buttons[Math.min(Number(focusedRemove), buttons.length - 1)] || closeButton || host.querySelector('a'))?.focus({ preventScroll: true });
        }
      }
      const subtotal = host.querySelector('[data-bag-subtotal]');
      if (subtotal) subtotal.textContent = R.money(lines.reduce((sum, line) => sum + line.unit * line.quantity, 0));
      if (count) {
        const quantity = R.quantity();
        count.textContent = `${quantity} ${quantity === 1 ? 'item' : 'items'}`;
      }
      host.querySelectorAll('[data-bag-line-total]').forEach((total, index) => {
        const line = lines[index];
        total.textContent = R.money(line.unit * line.quantity);
      });
      host.querySelectorAll('[data-bag-qty]').forEach((input, index) => { input.value = lines[index].quantity; });
    }
    host.addEventListener('change', event => {
      const input = event.target.closest('[data-bag-qty]');
      if (!input || !input.reportValidity()) return;
      const line = R.bag[Number(input.dataset.bagQty)];
      if (line) R.update(line.key, Number(input.value));
    });
    host.addEventListener('input', event => { if (event.target.matches('[data-bag-note]')) R.setNote(event.target.value); });
    document.addEventListener('restaurant:note', () => {
      const field = host.querySelector('[data-bag-note]');
      if (field && field.value !== R.note) field.value = R.note;
    });
    host.addEventListener('click', event => {
      const remove = event.target.closest('[data-bag-remove]');
      if (!remove) return;
      const line = R.bag[Number(remove.dataset.bagRemove)];
      if (line) R.update(line.key, 0);
    });
    document.addEventListener('restaurant:bag', paint);
    document.addEventListener('restaurant:branch', paint);
    paint();
  }

  document.body.insertAdjacentHTML('beforeend', `<dialog class="rp-dialog bag-drawer" id="bagDrawer" aria-labelledby="bagDrawerTitle" data-style="right">
    <header class="bag-drawer-header"><div><h2 id="bagDrawerTitle">Your Order</h2><p id="bagDrawerCount"></p></div>
      <button type="button" class="rp-btn bag-drawer-close" data-bag-close aria-label="Close your order" autofocus><svg class="ico" aria-hidden="true"><use href="#i-x"/></svg></button></header>
    <div id="bagDrawerItems"></div>
  </dialog>`);
  const drawer = document.querySelector('#bagDrawer');
  const close = drawer.querySelector('.bag-drawer-close');
  let opener;
  mount(drawer.querySelector('#bagDrawerItems'), { closeButton: close, count: drawer.querySelector('#bagDrawerCount') });

  document.addEventListener('click', event => {
    const trigger = event.target.closest('[data-bag-link], a[href*="view=bag"]');
    if (!trigger || !drawer.showModal || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (trigger.matches('a')) {
      const url = new URL(trigger.href, location.href);
      if (trigger.target || !['http:', 'https:', 'file:'].includes(url.protocol) || url.origin !== location.origin || !url.pathname.endsWith('/restaurant.html') || url.searchParams.get('view') !== 'bag') return;
    }
    event.preventDefault();
    if (!drawer.open) {
      opener = trigger;
      drawer.showModal();
    }
  });
  drawer.addEventListener('click', event => {
    if (event.target.closest('[data-bag-close]') || (event.target === drawer && event.clientX < drawer.getBoundingClientRect().left)) drawer.close();
  });
  drawer.addEventListener('close', () => {
    const trigger = opener;
    requestAnimationFrame(() => {
      if (!drawer.open && trigger?.isConnected) trigger.focus({ preventScroll: true });
    });
  });

  return { mount };
})();
