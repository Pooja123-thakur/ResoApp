(() => {
  const R = window.Restaurant;
  const root = document.documentElement;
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
  const eventDate = new Intl.DateTimeFormat('en-US', { month:'long', day:'numeric', year:'numeric', timeZone:'UTC' });
  function updateLinks(selector, url) {
    const safe = safeUrl(url);
    document.querySelectorAll(selector).forEach(el => {
      el.hidden = !safe;
      if (safe) el.href = safe;
    });
  }
  document.addEventListener('restaurant:branch', () => {
    updateBranch();
    updateSchedule();
  });
  function plateKind(dish) {
    const name = (dish.name || '').toLowerCase();
    if ((dish.dietary || []).some(tag => /vegetarian/i.test(tag))) return 'veg';
    if (dish.category === 'veg' || dish.category === 'chaat' || dish.category === 'desserts' || dish.category === 'bar') return 'veg';
    if (/keema/.test(name)) return 'nonveg';
    if (/soy chaap/.test(name)) return 'veg';
    if (/chicken|lamb|goat|fish|shrimp|salmon|wings|seekh|mixed grill/.test(name) && !/^veg\b/.test(name)) return 'nonveg';
    if (dish.category === 'breads') return 'veg';
    if (dish.category === 'appetizers') return /chicken|fish|wings/.test(name) ? 'nonveg' : 'veg';
    if (dish.category === 'soups') return /chicken/.test(name) ? 'nonveg' : 'veg';
    if (/^veg\b|paneer|mushroom|vegetable/.test(name)) return 'veg';
    if (dish.category === 'biryani' || dish.category === 'indochinese' || dish.category === 'curries' || dish.category === 'tandoor') return 'nonveg';
    return 'veg';
  }
  let homeHeroPhoto = $('#homeHeroPhoto');
  const heroOffer = $('#homeHeroOffer');
  function paintJewels() {
    const jewels = $('#heroJewels');
    if (!jewels) return;
    const dishes = R.menuFor().filter(dish => !dish.sample);
    let veg = 0, nonveg = 0;
    dishes.forEach(dish => { if (plateKind(dish) === 'nonveg') nonveg += 1; else veg += 1; });
    const halls = Math.max(0, ...(data.venues || []).map(venue => venue.capacity || 0));
    jewels.innerHTML = `
      <li><b>20+</b><small>Years</small><span>Hosting banquets</span></li>
      <li><b class="hero-stars" aria-label="Five star guest notes">★★★★★</b><small>Guest reviews</small><span>Quoted from Google</span></li>
      <li><b>${veg}</b><small>Vegetarian</small><span>Plates on the menu</span></li>
      <li><b>${nonveg}</b><small>Non-vegetarian</small><span>Plates on the menu</span></li>
      <li><b>${halls || '—'}</b><small>Guests</small><span>Combined halls</span></li>`;
  }
  function updateBranch() {
    const branch = R.branch;
    set('[data-branch-name]', branch?.name || data.name);
    set('[data-location-count]', R.branches.length);
    set('[data-branch-city]', branch?.city || '');
    set('[data-branch-address]', R.address(branch));
    set('[data-branch-phone]', branch?.phoneLabel || branch?.phone || '');
    set('[data-branch-email]', branch?.email || '');
    const name = $('#house h1');
    if (name?.querySelector('.palace-script')) name.innerHTML = window.palaceScript(escape(data.name));
    else set('#house h1', data.name);
    set('#house .hh-aside', data.description);
    updateLinks('[data-directions-link]', branch ? R.mapUrl(branch,true) : '');
    updateLinks('[data-branch-phone]', branch?.phone ? 'tel:' + branch.phone : '');
    updateLinks('[data-branch-email]', branch?.email ? 'mailto:' + branch.email : '');
    updateLinks('[data-order-link]', branch?.orderUrl || route('menu'));
    updateLinks('[data-menu-pdf]', branch?.menuPdf);
    if (safeUrl(data.logo)) document.querySelectorAll('img.brand-mark').forEach(logo => { logo.src = data.logo; });
    paintGiftCards(branch);
    paintJewels();
    paintAppDownloads(branch);
  }

  function wireTabs(section) {
    const tablist = section.querySelector('.offer-tabs[role="tablist"]') || section.querySelector('[role="tablist"]');
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
    function select(index, focus = false) {
      tabs.forEach((tab, position) => {
        const selected = position === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[position].hidden = !selected;
      });
      if (focus) tabs[index].focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index, true));
      tab.addEventListener('keydown', event => {
        const last = tabs.length - 1;
        const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        select(next, true);
      });
    });
    select(0);
    tablist.hidden = false;
    return { panels, select };
  }

  const offersSection = $('#upcoming');
  const { panels: offerPanels, select: selectOfferTab } = wireTabs(offersSection);
  const comboPanel = $('#offersCombos');
  const offerArrow = '<svg class="ico" aria-hidden="true"><use href="#i-arrow"/></svg>';
  let offerFingerprint = '', offersOpened = false;
  offersSection.addEventListener('click', event => {
    if (event.target.closest('[data-show-todays-offers]')) selectOfferTab(0, true);
  });
  function paintGiftCards(branch) {
    const action = $('#giftCardAction');
    if (!action) return;
    const checkout = R.giftCardUrl(branch);
    const phone = branch?.phone;
    action.href = checkout || (phone ? 'tel:' + phone : route('contact'));
    action.querySelector('span').textContent = checkout ? 'Buy a gift card' : phone ? 'Call about gift cards' : 'Ask about gift cards';
    $('#giftCardDetails').textContent = checkout
      ? 'Choose a gift card through the Palace’s official checkout.'
      : 'Ask the restaurant about gift card availability, amounts, and purchase options.';
  }

  const giftPreview = $('#homeGiftPreview');
  if (giftPreview) {
    window.RestaurantOffers.mountGiftPreview(giftPreview);
    $('#homeGiftAction').href = route('gift-cards');
  }

  const giftPopup = $('#giftPopup');
  if (giftPopup?.showModal) {
    $('#giftPopupContinue').href = route('gift-cards');
    const popupLogo = giftPopup.querySelector('img');
    if (safeUrl(data.logo)) popupLogo.src = data.logo;
    document.addEventListener('click', event => {
      const link = event.target.closest('[data-gift-popup]');
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      giftPopup.showModal();
    });
    giftPopup.addEventListener('click', event => {
      if (event.target !== giftPopup) return;
      const { left, right, top, bottom } = giftPopup.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) giftPopup.close();
    });
  }

  function offerAction(label, url) {
    if (typeof url !== 'string' || (!url.startsWith('restaurant.html?') && url !== '#upcoming' && !safeUrl(url))) return '';
    if (R.preview && url.startsWith('restaurant.html?')) {
      const target = new URL(url, location.href);
      target.searchParams.set('preview', '1');
      url = target.href;
    }
    return `<a class="offer-action" href="${escape(url)}" data-rpx-pass>${escape(label)}${offerArrow}</a>`;
  }
  function activeOfferUrl(offer, branch) {
    if (offer.useOrderUrl) return branch?.orderUrl;
    return offer.url || (offer.kind === 'limited' ? route('catering') : branch?.orderUrl || route('menu'));
  }
  const comboMenuLink = label => `<a class="offer-action" href="${route('menu')}#menu-combos"
    data-open-menu data-cat="offers" aria-haspopup="dialog" data-rpx-pass>${label}${offerArrow}</a>`;
  const offerPhoto = value => typeof value === 'string' && value.startsWith('resimages/') ? value : safeUrl(value);
  const heroContent = $('#homeHeroOfferContent');
  const heroControls = $('#homeHeroOfferControls');
  const heroPosition = $('#homeHeroOfferPosition');
  const heroStatus = $('#homeHeroOfferStatus');
  const heroRotation = heroControls?.querySelector('[data-offer-rotation]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let heroSlides = [];
  let heroBranchId;
  let heroIndex = 0;
  let heroRender = 0;
  let heroOfferFingerprint = '';
  let heroTimer;
  let heroPaused = false;
  const heroMotion = () => !reducedMotion.matches && root.dataset.motion !== 'off';
  const canRotateHero = data.autoRotateHero !== false;
  if (heroRotation) heroRotation.hidden = !canRotateHero;

  function scheduleHeroRotation() {
    clearTimeout(heroTimer);
    if (heroPaused || !canRotateHero || heroSlides.length < 2) return;
    heroTimer = setTimeout(() => {
      const hovering = heroOffer.matches(':hover') && !heroRotation.matches(':hover');
      const focused = heroOffer.contains(document.activeElement) && document.activeElement !== heroRotation;
      if (!heroMotion() || document.hidden || hovering || focused ||
          heroOffer.getBoundingClientRect().bottom < 0 || root.matches('.book-open,.menu-open') ||
          document.querySelector('dialog[open]')) {
        scheduleHeroRotation();
        return;
      }
      showHeroSlide(heroIndex + 1);
    }, 7000);
  }

  async function showHeroSlide(index, announce = false) {
    heroIndex = (index + heroSlides.length) % heroSlides.length;
    const currentIndex = heroIndex;
    const slide = heroSlides[currentIndex];
    const request = ++heroRender;
    clearTimeout(heroTimer);
    let photo;
    if (homeHeroPhoto.getAttribute('src') !== slide.photo) {
      photo = homeHeroPhoto.cloneNode();
      photo.src = slide.photo;
      try {
        await photo.decode();
      } catch {
        photo.src = slide.fallbackPhoto;
        try { await photo.decode(); } catch { photo = null; }
      }
    }
    if (request !== heroRender) return;
    if (photo) {
      homeHeroPhoto.replaceWith(photo);
      homeHeroPhoto = photo;
      if (heroMotion()) photo.animate([{ opacity: .65 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
    }
    heroContent.innerHTML = `${slide.label ? `<p class="eyebrow">${escape(slide.label)}</p>` : ''}
      <h2>${escape(slide.title)}</h2>${slide.copy ? `<p>${escape(slide.copy)}</p>` : ''}
      <div class="rp-actions">${slide.action}${offerAction('View all offers', slide.allOffersUrl)}</div>`;
    heroControls.hidden = heroSlides.length < 2;
    heroPosition.textContent = (currentIndex + 1) + ' / ' + heroSlides.length;
    if (announce) heroStatus.textContent = slide.title + '. Offer ' + (currentIndex + 1) + ' of ' + heroSlides.length + '.';
    scheduleHeroRotation();
  }

  function paintHeroOffers(branch, activeOffers, combos, fallbackPhoto) {
    const allOffersUrl = offersSection.hidden ? route('offers') : '#upcoming';
    const eligible = activeOffers.filter(offer => offer.featureInHero !== false);
    const slides = [
      ...combos.map(combo => ({
        key: combo.id || combo.title, title: combo.title, label: 'Plate & drink pairings',
        copy: combo.items.map(dish => dish.name).join(' · '), image: combo.image,
        action: comboMenuLink('Explore combos')
      })),
      ...eligible.map(offer => ({
        key: offer.id || offer.title, title: offer.title,
        label: offer.kind === 'limited' ? 'Limited-time offer' : 'Featured offer',
        copy: offer.description, image: offer.image,
        action: offerAction(offer.cta || 'Offer details', activeOfferUrl(offer, branch))
      }))
    ];
    if (!slides.length) slides.push({ key: '', title: 'Special offers', action: '' });
    const nextSlides = slides.map(slide => ({
      ...slide, photo: offerPhoto(slide.image) || fallbackPhoto, fallbackPhoto, allOffersUrl
    }));
    const fingerprint = JSON.stringify([branch?.id, nextSlides]);
    if (fingerprint === heroOfferFingerprint) return;
    heroOfferFingerprint = fingerprint;
    const selectedKey = heroSlides[heroIndex]?.key;
    const savedIndex = heroBranchId === branch?.id ? nextSlides.findIndex(slide => slide.key === selectedKey) : -1;
    heroBranchId = branch?.id;
    heroSlides = nextSlides;
    showHeroSlide(Math.max(0, savedIndex));
  }
  heroOffer?.addEventListener('click', event => {
    if (event.target.closest('a[href="#upcoming"]')) selectOfferTab(0);
    const step = event.target.closest('[data-offer-step]');
    if (step) showHeroSlide(heroIndex + Number(step.dataset.offerStep), true);
    if (event.target.closest('[data-offer-rotation]')) {
      heroPaused = !heroPaused;
      heroRotation.textContent = heroPaused ? 'Play' : 'Pause';
      heroRotation.setAttribute('aria-label', heroPaused ? 'Play offer slideshow' : 'Pause offer slideshow');
      scheduleHeroRotation();
    }
  });
  heroControls?.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showHeroSlide(heroIndex + (event.key === 'ArrowLeft' ? -1 : 1), true);
  });
  function offerCard(item, { label, date, action, image }) {
    const day = date && new Date(date + 'T12:00:00Z');
    const metadata = day && !Number.isNaN(day.getTime())
      ? `<time datetime="${escape(date)}">${escape(eventDate.format(day))}</time>` : escape(label);
    const photo = offerPhoto(item.image) || image;
    return `<article class="offer-card">
      <img class="offer-photo" src="${escape(photo)}" alt="" loading="lazy" decoding="async">
      <div class="offer-copy">
        <span class="offer-meta">${metadata}</span><h3>${escape(item.title)}</h3>
        ${item.description ? `<p>${escape(item.description)}</p>` : ''}${action}
      </div>
    </article>`;
  }
  function paintOffers(branch, activeOffers, scheduledOffers, events, combos) {
    const fingerprint = JSON.stringify([branch?.id, activeOffers, scheduledOffers, events, combos]);
    if (fingerprint === offerFingerprint) return;
    offerFingerprint = fingerprint;
    const deals = [...activeOffers].sort((a, b) => Number(b.kind === 'limited') - Number(a.kind === 'limited'));
    const todayCards = deals.map(offer => {
      return offerCard(offer, {
        label: offer.kind === 'limited' ? 'Limited-time offer' : 'Available today',
        action: offerAction(offer.cta || 'Offer details', activeOfferUrl(offer, branch)),
        image: 'resimages/rip/dining-booths.webp'
      });
    });
    const upcomingCards = scheduledOffers.map(offer => offerCard(offer, {
      label: 'Coming soon', date: offer.start.slice(0, 10),
      action: offerAction(offer.cta || 'Offer details', offer.url),
      image: 'resimages/rip/dishes-wine.webp'
    }));
    const eventCards = events.slice(0, 3).map(event => offerCard(event, {
      label: 'Upcoming event', date: event.date,
      action: offerAction('Event details', event.url || route('offers')),
      image: 'resimages/rip/hall-gold.webp'
    }));
    offerPanels[0].innerHTML = todayCards.length ? `<div class="offer-grid">${todayCards.join('')}</div>`
      : '<div class="offer-empty"><h3>Check back for today’s specials</h3></div>';
    offerPanels[1].innerHTML = upcomingCards.length ? `<div class="offer-grid">${upcomingCards.join('')}</div>` :
      `<div class="offer-empty"><h3>New offers will appear here</h3>
        <p>See what’s available at the Palace today.</p>
        <button type="button" class="offer-action" data-show-todays-offers>See Today’s Specials${offerArrow}</button>
      </div>`;
    offerPanels[2].innerHTML = eventCards.length ? `<div class="offer-grid">${eventCards.join('')}</div>
      ${events.length > eventCards.length ? `<p class="offer-summary">${offerAction('View all upcoming events', route(data.feasts ? 'events' : 'offers'))}</p>` : ''}`
      : '<div class="offer-empty"><h3>No upcoming events are scheduled</h3></div>';
    const menuTotal = combo => data.feasts && combo.items.every(dish => dish.price != null)
      ? R.money(combo.items.reduce((sum, dish) => sum + dish.price, 0)) + ' together' : '';
    const comboCards = combos.map(combo => offerCard({
      ...combo, description: combo.items.map(dish => dish.name).join(' · ')
    }, {
      label: menuTotal(combo) || 'Plate & drink', image: 'resimages/rip/dishes-wine.webp',
      action: comboMenuLink('See combos in the menu')
    }));
    if (comboPanel) comboPanel.innerHTML = comboCards.length ? `${data.feasts ? '' : '<p class="combo-pricing-note">Ask the restaurant about combo pricing.</p>'}
      <div class="offer-grid">${comboCards.join('')}</div>`
      : '<div class="offer-empty"><h3>No combos are listed for this location</h3></div>';
    // open on something worth reading when today has no special
    if (data.feasts && !offersOpened) {
      offersOpened = true;
      const first = [todayCards, upcomingCards, eventCards].findIndex(cards => cards.length);
      if (first > 0) selectOfferTab(first);
    }
  }
  const gallery = $('#palace-gallery');
  const { panels: photoPanels } = wireTabs(gallery);
  const photos = {
    photosKitchen: [
      ['dough', 'Preparing puri shells', 'Small rounds of dough laid out for puri shells.', 'The crisp shells are the starting point for pani puri.'],
      ['tandoori-chicken', 'From the tandoor', 'Tandoori chicken garnished with herbs and vegetables.', 'Yogurt and spices season the chicken before it roasts in the clay oven.'],
      ['samosa', 'Folding the pastry', 'Golden samosas with chutney.', 'Folded pastry gives vegetable samosas their crisp shell.']
    ],
    photosDining: [
      ['tables-mural', 'The dining room', 'Set dining tables beneath a colorful Punjabi mural.'],
      ['dining-booths', 'Cricket mural booths', 'Dining booths beneath a mural of a cricket match.'],
      ['booths-skyline', 'Skyline mural booths', 'Booth seating beside a New York City skyline mural.']
    ],
    photosHalls: [
      ['galaxy2', 'Galaxy Hall', 'Galaxy Hall prepared with round banquet tables.'],
      ['skylark1', 'Skylark Hall', 'Tables and chairs arranged for an event in Skylark Hall.'],
      ['hall-banquet', 'Banquet setup', 'A ballroom arranged for a banquet with round tables.'],
      ['hall-gold', 'Gold-accented décor', 'Banquet tables and décor with gold accents.'],
      ['galaxy1', 'A ballroom entrance', 'A wedding entrance in Galaxy Hall with low-lying fog.'],
      ['buffet', 'Buffet service', 'A hall arranged with a buffet and a stage.']
    ],
    photosDishes: [
      ['tandoori-chicken', 'Tandoori chicken', 'Tandoori chicken served with a vegetable garnish.'],
      ['chole', 'Chole bhature', 'Punjabi chickpeas served with fried bhature.'],
      ['pani-puri', 'Pani puri', 'Crisp puri shells with bowls of accompaniments.'],
      ['samosa', 'Vegetable samosas', 'Golden vegetable samosas and dipping sauce.'],
      ['aloo-tikki', 'Aloo tikki', 'Potato patties served with toppings.'],
      ['dishes-wine', 'A Palace spread', 'An assortment of Indian dishes and drinks on a dining table.']
    ]
  };
  const photoSrc = name => 'resimages/rip/' + name + '.webp';
  photoPanels.forEach(panel => {
    panel.innerHTML = `<div class="photo-grid">${photos[panel.id].map(([name, title, alt, copy], index) => `
      <figure class="photo-card">
        <button type="button" data-photo-index="${index}" aria-label="Enlarge ${escape(title)}" aria-haspopup="dialog">
          <img src="${photoSrc(name)}" alt="${escape(alt)}" loading="lazy" decoding="async">
        </button>
        <figcaption>${escape(title)}${copy ? `<p>${escape(copy)}</p>` : ''}</figcaption>
      </figure>`).join('')}</div>`;
  });
  const viewer = gallery.querySelector('dialog');
  const viewerImage = viewer.querySelector('img');
  const viewerCaption = viewer.querySelector('figcaption');
  let currentPhotos = [];
  let photoIndex = 0;
  function showPhoto(index) {
    photoIndex = (index + currentPhotos.length) % currentPhotos.length;
    const [name, title, alt] = currentPhotos[photoIndex];
    viewerImage.src = photoSrc(name);
    viewerImage.alt = alt;
    viewerCaption.textContent = title;
  }
  gallery.addEventListener('click', event => {
    const thumbnail = event.target.closest('[data-photo-index]');
    if (!thumbnail) return;
    currentPhotos = photos[thumbnail.closest('[role="tabpanel"]').id];
    showPhoto(Number(thumbnail.dataset.photoIndex));
    viewer.showModal();
  });
  viewer.addEventListener('click', event => {
    const step = event.target.closest('[data-photo-step]');
    if (step) showPhoto(photoIndex + Number(step.dataset.photoStep));
    if (event.target === viewer) {
      const { left, right, top, bottom } = viewer.getBoundingClientRect();
      if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) viewer.close();
    }
  });
  viewer.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
  });

  function updateSchedule() {
    const branch = R.branch;
    const now = new Date();
    const today = R.status(branch, now);
    root.dataset.branchStatus = today.state;
    set('#headerBranchStatus', today.label);
    $('#headerBranchStatus').dataset.state = today.state;
    set('#footerHoursText', 'Today · ' + today.today);
    const season = R.active([branch?.manualTheme || data.manualTheme].filter(Boolean),branch)[0]
      || R.active(data.themes,branch).sort((a,b) => (b.priority || 0) - (a.priority || 0))[0];
    const photo = offerPhoto(season?.heroImage || branch?.heroImage);
    const heroPhoto = photo || 'resimages/rip/dining-booths.webp';
    const date = today.date || now.toISOString().slice(0, 10);
    const events = (data.events || []).filter(event => event.enabled !== false && event.date >= date
      && (!event.branchId || event.branchId === branch?.id)).sort((a,b) => a.date.localeCompare(b.date));
    const activeOffers = R.active(data.offers, branch, now).filter(offer => offer.kind !== 'combo');
    const combos = R.combosFor(branch, now);
    if (heroOffer) paintHeroOffers(branch, activeOffers, combos, heroPhoto);
    else window.PalaceHero?.paint({ branch, events, combos, today: date, fallbackPhoto: heroPhoto,
      campaigns: activeOffers.filter(offer => offer.featureInHero !== false).map(offer => ({ ...offer, url: activeOfferUrl(offer, branch) })) });
    if (!offersSection.hidden) paintOffers(branch, activeOffers, R.upcomingOffers(data.offers, branch, now).filter(offer => offer.kind !== 'combo'), events, combos);
  }
  const editable = ['signature','rooms','upcoming','plan-events','palace-gallery','reviews'];
  const sectionId = id => ({ about: 'plan-events', 'restaurant-services': 'palace-gallery' })[id] || id;
  const excluded = (data.excludedSections || []).map(sectionId);
  const configuredOrder = (R.branch?.sections || data.sections || []).map(sectionId);
  const order = [...new Set([...configuredOrder, ...editable])].filter(id => editable.includes(id));
  order.forEach(id => {
    const section = document.getElementById(id);
    if (section?.parentElement.id !== 'mainContent') return;
    section.parentElement.append(section);
    document.querySelectorAll(`[data-before="${id}"]`).forEach(companion => section.before(companion));
    [...document.querySelectorAll(`[data-after="${id}"]`)].reverse().forEach(companion => section.after(companion));
    section.hidden ||= excluded.includes(id);
    if (section.hidden) document.querySelectorAll(`.foot-nav a[href="#${id}"]`).forEach(anchor => { anchor.hidden = true; });
  });
  if (!offersSection.hidden) {
    const offersLink = $('[data-home-offers]');
    offersLink.href = document.querySelector('#hundred') ? '#hundred' : '#upcoming';
    offersLink.setAttribute('data-rpx-pass', '');
  }
  function paintAppDownloads(branch) {
    const storeLinks = R.appLinks();
    document.querySelectorAll('[data-app-store]').forEach(badge => {
      const url = storeLinks[badge.dataset.appStore];
      if (url) {
        badge.href = url;
        badge.removeAttribute('aria-disabled');
      } else {
        badge.removeAttribute('href');
        badge.setAttribute('aria-disabled', 'true');
      }
    });
    const appStatus = $('#appStatus');
    appStatus.hidden = Boolean(storeLinks.apple && storeLinks.android);
    if (appStatus.hidden) appStatus.textContent = '';
    else if (storeLinks.apple) appStatus.textContent = 'The Google Play download link is currently unavailable.';
    else if (storeLinks.android) appStatus.textContent = 'The App Store download link is currently unavailable.';
    else appStatus.textContent = branch
      ? 'App downloads for ' + branch.name + ' are currently unavailable.'
      : 'App downloads are currently unavailable.';
    const panel = $('#appOrderingQr');
    const qr = branch?.orderQr;
    panel.hidden = appStatus.hidden || !qr?.image || qr.url !== branch.orderUrl || !safeUrl(qr.url);
    if (panel.hidden) return;
    panel.querySelector('img:not(.brand-mark)').src = qr.image;
    panel.querySelector('a').href = qr.url;
  }
  const newsletterUrl = /^https:\/\//.test(data.newsletterUrl || '') && safeUrl(data.newsletterUrl);
  if (newsletterUrl) {
    const signup = $('#newsletterSignup');
    signup.href = newsletterUrl;
    signup.hidden = false;
    $('#newsletterEvents').hidden = true;
    $('#newsletterStatus').hidden = true;
  } else if (offersSection.hidden) {
    $('#newsletterEvents').href = route('offers');
  }
  if (R.branch) {
    const schema = document.createElement('script');
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context':'https://schema.org','@type':'Restaurant',name:data.name,url:data.site,telephone:R.branch.phone,
      address:{'@type':'PostalAddress',streetAddress:R.branch.street,addressLocality:R.branch.city,addressRegion:R.branch.state,postalCode:R.branch.postalCode,addressCountry:R.branch.countryCode}
    });
    if (!R.preview) document.head.append(schema);
  }
  updateBranch();
  updateSchedule();
  setInterval(updateSchedule, 60000);
})();
