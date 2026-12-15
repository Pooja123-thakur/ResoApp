/* Facts, photos, questions and reviews for catering, banquets, ballroom and décor.
   The store pages are in restaurant-event-ui.js. The chat agents answer from `info`. */
(() => {
  const R = window.Restaurant, data = R.data;
  const e = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const photoRoot = 'resimages/rip/';
  const serviceAlbums = {
    catering: [
      ['dishes-wine.webp', 'A spread of Palace dishes'],
      ['buffet.webp', 'Buffet setup for a celebration'],
      ['tandoori-chicken.webp', 'Tandoori chicken']
    ],
    banquets: [
      ['galaxy2.webp', 'Galaxy Hall'],
      ['skylark1.webp', 'Skylark Hall'],
      ['hall-banquet.webp', 'Round tables set for a banquet']
    ],
    ballroom: [
      ['galaxy1.webp', 'Wedding entrance at the Palace'],
      ['skylark2.webp', 'Skylark Hall prepared for an event'],
      ['hall-banquet.webp', 'Round-table reception setup']
    ],
    decor: [
      ['hall-gold.webp', 'Gold accents and table settings'],
      ['buffet.webp', 'Draped stage backdrop'],
      ['hall-banquet.webp', 'Banquet table styling']
    ]
  };
  const eventReviewUrl = 'https://us.sulekha.com/south-richmond-hill-ny/restaurants/royal-india-palace-1014562';
  const eventReviews = [
    ['I would recommend Royale Indian Palace for any occasion or just dining.', 'Sandra Kishun', 'Birthday celebration', 'Sulekha', eventReviewUrl],
    ['the food was excellent and also the service', 'Angtengi Sherpa', 'Birthday celebration', 'Sulekha', eventReviewUrl]
  ];
  const cateringReviews = [
    ['Royal Palace catered our wedding function, the food was so good', 'Wedding catering guest', 'Wedding catering', 'Superpages', 'https://www.superpages.com/richmond-hill-ny/indian-restaurants'],
    ['The butter Chicken is amazing!', 'Y. David', 'Restaurant buffet', 'Palace website', 'https://royalindiany.com/']
  ];
  const eventPackages = {
    ballroom: {
      heading: 'What the ballroom package includes', detail: 'Minimum booking of two hours',
      groups: [
        ['Room & table setup', ['Round tables, chairs, and white linens', 'Napkins in your choice of color', 'Plates, flatware, glassware, and serving utensils']],
        ['Buffet & beverages', ['Buffet tables and warmers', 'Soft drinks and ice', 'Optional open bar packages']],
        ['Event service', ['Setup and cleanup', 'Discuss staffing and timing with the venue team']]
      ]
    },
    decor: {
      heading: 'What the Royal Décor Package includes',
      groups: [
        ['Lighting & draping', ['LED lighting', 'Draping in your choice of colors']],
        ['Stage & backdrop', ['Stage setup and skirting', 'Backdrop and paired throne chairs']],
        ['Tables & florals', ['Table runners and centerpieces with branches or flowers', 'White floral arrangements']]
      ]
    }
  };

  const banquetListing = 'https://www.eventective.com/south-richmond-hill-ny/royal-india-palace-802760.html';
  const serviceInfo = {
    catering: {
      label: 'Catering', source: 'https://royalindiany.com/catering',
      facts: [
        ['Tray sizes', 'A half pan serves about 20–35 people. A full pan serves 60 or more.'],
        ['Per-guest menus', 'Choose starters, mains, rice, breads and desserts. Menus start at 25 guests.'],
        ['Pickup and delivery', 'Collect from the Palace, or enter your ZIP code to see the delivery price.']
      ],
      questions: [
        ['Which tray size should I choose?', 'Richmond Hill lists half pans for about 20–35 guests and full pans for 60 or more. Portion sizes vary by dish and how many dishes you serve.', /tray|pan|serv(e|ing)|people|guests|portion/i],
        ['How do pickup and delivery work?', 'Pick it up, or enter your ZIP code to see the delivery price. Outside our usual area, call us first.', /deliver|pickup|ship|zip|pick up/i],
        ['What does it cost?', 'Every tray, feast and menu shows its price, and your total adds up as you choose.', /price|cost|budget|minim|lead|notice|fee|date|availab/i],
        ['What about dietary needs?', 'Browse the menu, and speak with the restaurant about ingredients and cross-contact before ordering.', /diet|vegetarian|vegan|allerg|halal|gluten|menu/i]
      ]
    },
    banquets: {
      label: 'Banquet', source: 'https://royalindiany.com/event-space',
      facts: [
        ['Private rooms', 'Four options ranging from approximately 100 to 400 guests. Capacity varies with seating, staging, and dance-floor layout.'],
        ['Hall rental', 'Royal Cellar $2,000, Skylark $4,000, Galaxy $4,500, and both halls $10,000. These are the flat rates on the venue’s Eventective listing.'],
        ['Included with a hall', 'Tables, chairs, linens, stage, dance floor, buffet setup, tableware, ice and soft drinks, with setup and cleanup.']
      ],
      questions: [
        ['Which halls fit my guest count?', 'The Palace lists about 100 for the Royal Cellar, 200 each for Galaxy and Skylark, and 400 for the combined halls. Enter your guests to see which ones fit.', /hall|room|seat|capac|guest|people|size/i],
        ['What are the starting prices?', 'Halls rent at a flat rate: $2,000 for the Royal Cellar, $4,000 for Skylark, $4,500 for Galaxy and $10,000 for both. Packages with food show one price for everything.', /price|cost|rate|rental|budget|estimate|fee/i],
        ['Can I bring my own food or vendors?', 'Yes. Outside food, caterers, DJs and decorators are welcome. Choose “Bring your own food” to see what we provide.', /outside|vendor|cater|alcohol|dj|decor/i],
        ['How do I book?', 'Choose a package or a hall, pick a date and time, and pay the deposit online. Your booking is confirmed straight away.', /book|date|deposit|availab|tour|tax|cancel/i]
      ]
    },
    ballroom: {
      label: 'Ballroom', source: 'https://royalindiany.com/ballroom-packages',
      facts: [
        ['Minimum duration', 'Two hours for the published ballroom package.'],
        ['Included setup', 'Round tables, chairs, white linens, colored napkins, tableware, buffet equipment, soft drinks, ice, setup, and cleanup.'],
        ['Optional bar', 'Beer & Wine $10, Premium $15, and Royal Premium $25 per person per hour.']
      ],
      questions: [
        ['What comes with the ballroom?', 'The ballroom package includes furniture, linens, tableware, buffet setup and warmers, soda, ice, setup, and cleanup. Servers and bartenders can be added.', /include|staff|table|linen|buffet|clean|setup/i],
        ['What are the bar packages?', 'Beer & Wine is $10, Premium Open Bar is $15, and Royal Premium Open Bar is $25 per person per hour. Each plan lists its drinks.', /drink|bar|wine|beer|cocktail|spirit|alcohol/i],
        ['How much does the bar cost?', 'Beer & Wine is $10, Premium Open Bar is $15, and Royal Premium Open Bar is $25 per person per hour. Enter your guests and hours to see the total. The hall, staff and tax are separate.', /price|cost|rate|estimate|fee|budget/i],
        ['Is there a minimum or booking calendar?', 'Bookings start at two hours. The calendar shows which days and times are open.', /hour|minim|date|book|availab/i]
      ]
    },
    decor: {
      label: 'Décor', source: 'https://royalindiany.com/menus',
      facts: [
        ['Lighting and color', 'LED lighting and draping in your choice of colors.'],
        ['Stage and tables', 'Stage setup, skirting, backdrop, two throne chairs, table runners, branch centerpieces, and floral arrangements.'],
        ['Your own decorator', 'Outside decorators are welcome in every hall.']
      ],
      questions: [
        ['Can I choose my décor colors?', 'Yes. The Royal Décor Package lists draping in your choice of colors. Choose your colors as you build your plan.', /color|colour|theme|drap|palette|light/i],
        ['What comes with the stage?', 'The Royal package includes the stage setup, a stage skirt, a backdrop, and two throne chairs.', /stage|chair|throne|backdrop|include/i],
        ['What are the centerpiece options?', 'The published package lists branch centerpieces, floral centerpieces, white floral arrangements, and table runners.', /flower|floral|centerpiece|runner|table/i],
        ['What does it cost?', 'Every package and every piece shows its price. A one-off design gets its own quote before you pay.', /price|cost|budget|upgrade|fee|availab|time/i]
      ]
    }
  };

  function includedSection(view) {
    const pack = eventPackages[view];
    if (!pack) return '';
    return `<section class="sx-band sx-wrap" id="package-details" aria-labelledby="includedTitle"><header class="sx-head"><h2 id="includedTitle">${e(pack.heading)}</h2>${pack.detail ? `<p>${e(pack.detail)}</p>` : ''}</header>
      <div class="sx-included">${pack.groups.map(([title, items]) => `<div><h3>${e(title)}</h3><ul>${items.map(item => `<li>${e(item)}</li>`).join('')}</ul></div>`).join('')}</div></section>`;
  }
  function photosSection(view) {
    return `<section class="sx-band service-gallery" id="service-gallery" aria-labelledby="serviceGalleryTitle"><header class="sx-head sx-wrap"><h2 id="serviceGalleryTitle">${view === 'decor' ? 'Décor lookbook' : 'Inside the Palace'}</h2></header>
      <div class="sx-strip" tabindex="0" role="group" aria-label="Photos">${serviceAlbums[view].map(([file, caption], index) => `<button type="button" data-service-photo="${index}" aria-haspopup="dialog" aria-label="Enlarge: ${e(caption)}"><img src="${photoRoot + file}" alt="${e(caption)}" loading="lazy"><span>${e(caption)}</span></button>`).join('')}</div></section>`;
  }
  function answersSection(view) {
    const { facts, questions, source } = serviceInfo[view];
    const reviews = view === 'catering' ? cateringReviews : eventReviews;
    return `<section class="sx-band sx-wrap sx-answers" id="service-questions" aria-labelledby="answersTitle"><div><h2 id="answersTitle">Good to know</h2>
        <dl>${facts.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('')}</dl>
        <p><a href="${e(source)}">Palace service details</a>${view === 'banquets' ? ` <a href="${e(banquetListing)}">Eventective pricing and rental listing</a>` : ''}</p></div>
      <div class="sx-faq">${questions.map(([question, answer]) => `<details name="service-faq"><summary>${e(question)}</summary><p>${e(answer)}</p></details>`).join('')}
</div></section>
      <section class="sx-band sx-wrap sx-quotes" aria-labelledby="serviceTestimonialsTitle"><h2 id="serviceTestimonialsTitle">From our guests</h2>${reviews.map(([quote, author, occasion, site, url]) => `<figure><blockquote>“${e(quote)}”</blockquote><figcaption>${e(author)} · ${e(occasion)} · <a href="${e(url)}">${e(site)}</a></figcaption></figure>`).join('')}</section>`;
  }

  function wireGallery(view, main, dialog) {
    const album = serviceAlbums[view];
    const gallery = main.querySelector('.service-gallery');
    dialog.classList.add('service-photo-dialog');
    dialog.innerHTML = `<form method="dialog" class="service-photo-controls">
      <button class="rp-btn" type="submit" autofocus>Close photo</button>
    </form>
    <figure><img alt=""><figcaption id="detailTitle" aria-live="polite"></figcaption></figure>
    <div class="service-photo-controls">
      <button class="rp-btn" type="button" data-photo-step="-1">Previous photo</button>
      <button class="rp-btn" type="button" data-photo-step="1">Next photo</button>
    </div>`;
    const photo = dialog.querySelector('img');
    const title = dialog.querySelector('#detailTitle');
    let selected = 0;
    let opener;
    function paint(index) {
      selected = (index + album.length) % album.length;
      const [file, caption] = album[selected];
      photo.src = photoRoot + file;
      title.textContent = caption + ' · ' + (selected + 1) + ' of ' + album.length;
    }

    gallery.addEventListener('click', event => {
      const button = event.target.closest('[data-service-photo]');
      if (!button) return;
      opener = button;
      paint(Number(opener.dataset.servicePhoto));
      dialog.showModal();
    });
    dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
    dialog.addEventListener('click', event => {
      const button = event.target.closest('[data-photo-step]');
      if (button) paint(selected + Number(button.dataset.photoStep));
    });
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      paint(selected + (event.key === 'ArrowLeft' ? -1 : 1));
    });
  }

  window.RestaurantServices = { info: serviceInfo, gallery: wireGallery, more: view => includedSection(view) + photosSection(view) + answersSection(view) };
})();
