(() => {
  const R = window.Restaurant;
  const root = document.documentElement;
  const header = document.querySelector('#hdr');
  if (!header) return;
  const data = R.data;
  const $ = selector => document.querySelector(selector);
  const set = (selector, value) => document.querySelectorAll(selector).forEach(el => { el.textContent = value; });
  const safeUrl = value => {
    if (!value) return '';
    try {
      const url = new URL(value, location.href);
      return ['https:', 'http:', 'tel:', 'mailto:', 'file:'].includes(url.protocol) ? value : '';
    } catch { return ''; }
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const route = view => 'restaurant.html?view=' + view + (R.preview ? '&preview=1' : '');
  const button = (label, url, primary = false) => safeUrl(url) ? `<a class="rp-btn${primary ? ' rp-primary' : ''}" href="${escape(url)}" data-rpx-pass>${escape(label)}</a>` : '';

  if (R.preview) {
    document.querySelectorAll('a[href^="restaurant.html?"]').forEach(link => {
      const url = new URL(link.href);
      if (!url.searchParams.has('preview')) {
        url.searchParams.set('preview', '1');
        link.href = url.href;
      }
    });
    const badge = document.createElement('p');
    badge.className = 'platform-announcement';
    badge.textContent = 'Local configuration preview';
    header.prepend(badge);
  }
  // On a phone the links are one sliding row: bring this page's link into it
  const links = header.querySelector('.platform-nav'), here = links?.querySelector('[aria-current]');
  if (here && links.scrollWidth > links.clientWidth) links.scrollLeft = here.offsetLeft - 24;
  const locationDialog = $('#locationPanel');
  const locationTrigger = $('#locationNav');
  const locationList = $('#locationList');
  const locationPreview = $('#locationPreview');
  const icon = name => `<svg class="ico" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const locationOptions = [...R.branches, ...(data.sampleLocations || [])];
  let demoBranch = null;
  let previewBranch = R.branch?.id;
  let previewTimer;
  const branchPage = branch => route('locations') + '&branch=' + encodeURIComponent(branch.id);
  function paintUtilityBranch(today) {
    const selected = demoBranch || R.branch;
    today = demoBranch ? { state: 'sample', label: 'Demo branch', today: demoBranch.sampleHours } : today || R.status(selected);
    const state = { open: 'Open now', closed: 'Closed now', sample: 'Demo branch' }[today.state] || today.label;
    const selector = selected?.name || 'Find us';
    set('.utility-location', selector || 'Find us');
    locationTrigger.title = selector || '';
    $('#utilityBranchStatus').dataset.state = today.state;
    $('#utilityBranchStatus').title = [today.label, today.today].filter(Boolean).join(' · ');
    set('#utilityBranchStatus strong', state);
    set('#utilityBranchStatus span', today.today && today.today !== state ? today.today : '');
    $('#orderOnline').hidden = Boolean(demoBranch);
  }
  function paintLocationPreview() {
    const preview = locationOptions.find(item => item.id === previewBranch) || locationOptions[0];
    if (!preview) {
      locationPreview.innerHTML = '<p>No public locations are listed.</p>';
      return;
    }
    locationList.querySelectorAll('[data-preview-branch]').forEach(item => {
      item.setAttribute('aria-pressed', String(item.dataset.previewBranch === preview.id));
    });
    const sample = Boolean(preview.sampleHours);
    const today = sample ? { state: 'sample', today: preview.sampleHours } : R.status(preview);
    const current = preview.id === (demoBranch?.id || (R.branchSelected ? R.branch?.id : null));
    const live = sample ? 'Sample hours' : today.state === 'open' ? 'Open now' : today.state === 'closed' ? 'Closed now' : today.label;
    const badge = sample ? 'Demo branch' : preview.id === R.branches[0]?.id ? 'Main branch' : '';
    const photo = safeUrl(preview.image);
    const order = safeUrl(preview.orderUrl);
    const contacts = [
      preview.phone ? `<a href="tel:${escape(preview.phone)}"><span>Phone</span><b>${escape(preview.phoneLabel || preview.phone)}</b></a>` : '',
      preview.email ? `<a href="mailto:${escape(preview.email)}"><span>Email</span><b>${escape(preview.email)}</b></a>` : ''
    ].filter(Boolean).join('');
    const hasMap = !sample && Boolean(preview.street);
    locationPreview.innerHTML = `<article class="loc-main" aria-labelledby="locationBranchName">
        ${photo ? `<img class="loc-photo" src="${escape(photo)}" alt="${sample ? 'Illustrative menu photo' : escape(data.name + ' exterior in ' + preview.name)}">` : ''}
        <div class="loc-body${hasMap ? ' loc-with-map' : ''}">
        <div class="loc-details">
          <div class="loc-head"><h3 id="locationBranchName">${escape(preview.name)}</h3>${badge ? `<span class="loc-badge">${badge}</span>` : ''}${current ? `<span class="loc-selected">${icon('check')}Selected</span>` : ''}</div>
          <p class="loc-addr">${icon('pin')}<span>${escape(R.address(preview))}</span></p>
          <p class="loc-hours" data-state="${escape(today.state)}">${icon('clock')}<span><strong>${escape(live)}</strong>${today.today && today.today !== live ? `<span>${escape(today.today)}</span>` : ''}</span></p>
          ${contacts ? `<div class="loc-facts">${contacts}</div>` : ''}
          ${sample ? `<p class="loc-sample-note">${escape(preview.description)}</p>
            <p class="loc-sample-note"><strong>Example services</strong> · ${preview.services.map(escape).join(' · ')}</p>` : ''}
          <div class="loc-acts">
            <a href="${escape(branchPage(preview))}">${icon('arrow')}Explore branch</a>
            ${order ? `<a ${current ? 'class="rp-primary" ' : ''}href="${escape(order)}" data-rpx-pass>${icon('bag')}Order online</a>` : ''}
            ${current ? '' : `<button class="rp-primary" type="button" data-select-branch="${escape(preview.id)}">${sample ? 'Select demo' : 'Select this branch'}</button>`}
          </div>
        </div>
        ${hasMap ? `<section class="loc-map" aria-label="Map and directions">
          <iframe src="${escape(R.mapEmbedUrl(preview))}" title="Map of ${escape(preview.name)}" loading="lazy" referrerpolicy="no-referrer"></iframe>
          <div class="loc-acts">
            <a href="${escape(R.mapUrl(preview))}" target="_blank" rel="noopener" data-rpx-pass>${icon('pin')}View on map</a>
            <a href="${escape(R.mapUrl(preview, true))}" target="_blank" rel="noopener" data-rpx-pass>${icon('arrow')}Get directions</a>
          </div>
        </section>` : ''}
        </div>
      </article>`;
  }
  locationTrigger.addEventListener('click', () => {
    previewBranch = demoBranch?.id || R.branch?.id;
    set('#locationTitle', 'Our locations (' + locationOptions.length + ')');
    locationList.innerHTML = locationOptions.map(item =>
      `<li><button type="button" data-preview-branch="${escape(item.id)}" aria-controls="locationPreview">${icon('pin')}<span>${escape(item.name)}</span>${item.sampleHours ? '<small>Demo</small>' : ''}${icon('arrow')}</button></li>`).join('');
    paintLocationPreview();
    locationDialog.scrollTop = 0;
    locationDialog.showModal();
    locationTrigger.setAttribute('aria-expanded', 'true');
  });
  locationDialog.addEventListener('close', () => {
    clearTimeout(previewTimer);
    locationTrigger.setAttribute('aria-expanded', 'false');
    locationTrigger.focus({ preventScroll: true });
  });
  locationList.addEventListener('pointerover', event => {
    const item = event.target.closest('[data-preview-branch]');
    if (!item || item.contains(event.relatedTarget) || event.pointerType !== 'mouse') return;
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      if (previewBranch === item.dataset.previewBranch || locationPreview.contains(document.activeElement)) return;
      previewBranch = item.dataset.previewBranch;
      paintLocationPreview();
    }, 120);
  });
  locationList.addEventListener('pointerout', event => {
    const item = event.target.closest('[data-preview-branch]');
    if (item && !item.contains(event.relatedTarget)) clearTimeout(previewTimer);
  });
  locationDialog.addEventListener('click', event => {
    if (event.target === locationDialog) { locationDialog.close(); return; }
    const preview = event.target.closest('[data-preview-branch]');
    if (preview) {
      clearTimeout(previewTimer);
      if (previewBranch !== preview.dataset.previewBranch) {
        previewBranch = preview.dataset.previewBranch;
        paintLocationPreview();
      }
      if (matchMedia('(max-width: 640px)').matches) {
        locationPreview.focus({ preventScroll: true });
        locationPreview.scrollIntoView({ block: 'start' });
      }
      return;
    }
    const choose = event.target.closest('[data-select-branch]');
    if (!choose) return;
    const branch = locationOptions.find(item => item.id === choose.dataset.selectBranch);
    if (!branch) return;
    if (branch.sampleHours) demoBranch = branch;
    else if (!R.select(branch.id)) return;
    else demoBranch = null;
    paintUtilityBranch();
    locationDialog.close();
  });
  function updateHeaderSchedule() {
    const branch = R.branch;
    const today = R.status(branch);
    paintUtilityBranch(today);
    const season = R.active([branch?.manualTheme || data.manualTheme].filter(Boolean),branch)[0]
      || R.active(data.themes,branch).sort((a,b) => (b.priority || 0) - (a.priority || 0))[0];
    const banner = R.active(data.announcements,branch)[0] || season?.announcement;
    const announcement = $('#branchAnnouncement');
    announcement.hidden = !banner?.title;
    announcement.innerHTML = banner?.title ? (safeUrl(banner.url) ? `<a href="${escape(banner.url)}">${escape(banner.title)}</a>` : escape(banner.title)) : '';
    if (season?.accent && /^#[\da-f]{6}$/i.test(season.accent)) root.style.setProperty('--season-accent',season.accent);
    else root.style.removeProperty('--season-accent');
  }
  document.addEventListener('restaurant:branch', () => {
    demoBranch = null;
    updateHeaderSchedule();
  });
  function updateBag() {
    const count = $('#bagCount');
    const quantity = R.quantity();
    count.textContent = quantity;
    count.classList.toggle('on', quantity > 0);
    $('[data-bag-link]').setAttribute('aria-label', `Review your order, ${quantity} ${quantity === 1 ? 'item' : 'items'}`);
  }
  document.addEventListener('restaurant:bag', updateBag);
  if (safeUrl(data.logo)) header.querySelector('.brand-mark').src = data.logo;
  updateHeaderSchedule();
  updateBag();
  setInterval(updateHeaderSchedule, 60000);
})();
