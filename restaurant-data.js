/* Public storefront configuration. Prices are in minor currency units. */
(() => {
  const daily = [['11:30', '23:00']];
  const richmondCareers = 'https://tmt.spotapps.co/job-listings?spot_id=792595';
  const categories = {
    appetizers: ['Appetizers', 'rip/samosa'],
    chaat: ['Chaat', 'rip/pani-puri'],
    tandoor: ['Tandoori Specialties', 'rip/tandoori-chicken'],
    curries: ['Signature Curries', 'rip/dishes-wine'],
    veg: ['Vegetarian Classics', 'rip/dishes-wine'],
    biryani: ['Rice & Biryani', 'rip/dishes-wine'],
    indochinese: ['Indo-Chinese', 'rip/dishes-wine'],
    soups: ['Soups', 'rip/dishes-wine'],
    breads: ['Breads', 'rip/chole'],
    desserts: ['Desserts', 'rip/dishes-wine'],
    bar: ['Drinks', 'rip/dining-booths']
  };
  const curryIngredients = {
    Masala: ['Onion', 'Tomato'], Korma: ['Cashews', 'Cream'], Saag: ['Spinach', 'Spices'],
    Vindaloo: ['Tangy spice sauce'], 'Rogan Josh': ['Kashmiri gravy'], 'Tikka Masala': ['Creamy tomato sauce'],
    Curry: ['Curry sauce']
  };
  const curry = (protein, style, price, ingredients = curryIngredients[style]) =>
    [`${protein} ${style}`, price, null, '', [protein === 'Fish' ? 'Catfish' : protein, ...ingredients]];
  const menu = {
    appetizers: [
      ['Vegetable Samosa (2)', 5, 'rip/samosa', 'Pastry filled with seasoned potatoes and peas.', ['Potatoes', 'Green peas']],
      ['Vegetable Pakora', 8, null, 'Mixed vegetables fried in chickpea batter.', ['Mixed vegetables', 'Chickpea batter']],
      ['Paneer Pakora', 9, null, 'Paneer fried in a crisp chickpea batter.', ['Paneer', 'Chickpea batter']],
      ['Gobi Manchurian', 12, null, 'Crisp cauliflower in an Indo-Chinese sauce.', ['Cauliflower', 'Indo-Chinese sauce']],
      ['Aloo Tikki', 6, 'rip/aloo-tikki', 'Crisp potato patties with tangy chutney.', ['Potatoes', 'Chutney']],
      ['Masala Fries', 6, null, 'Fries tossed in house seasoning.', ['Potatoes', 'House seasoning']],
      ['Crispy Chicken Wings (6)', null, null, 'Crisp wings with your choice of dipping sauce.', ['Chicken', 'Dipping sauce']],
      ['Amritsari Fish Fry', 15, null, 'Fish fried with an Amritsari spice coating.', ['Fish', 'Amritsari seasoning']],
      ['Tawa Fish', 18, null, 'Pan-seared fish with herbs and seasoning.', ['Fish', 'Herbs']],
      ['Punjabi Chole Bhature', 14, 'rip/chole', 'Spiced chickpeas with puffed, fried bread.', ['Chickpeas', 'Bhature']]
    ],
    chaat: [
      ['Pani Puri', 8, 'rip/pani-puri', 'Crisp puris with spiced water, potatoes and chickpeas.', ['Puris', 'Spiced water', 'Potatoes', 'Chickpeas']],
      ['Aloo Tikki Chaat', 8, null, 'Potato patties topped with chickpeas, yogurt, chutneys and sev.', ['Potatoes', 'Chickpeas', 'Yogurt', 'Chutneys', 'Sev']],
      ['Papri Chaat', 8, null, 'Crisp wafers topped with potatoes, yogurt, chutneys and sev.', ['Wafers', 'Potatoes', 'Yogurt', 'Chutneys', 'Sev']],
      ['Samosa Chaat', 8, null, 'A crisp samosa topped with chickpeas, yogurt, chutneys and sev.', ['Samosa', 'Chickpeas', 'Yogurt', 'Chutneys', 'Sev']],
      ['Dahi Bhalla', 8, null, 'Soft lentil dumplings with yogurt and chutneys.', ['Lentils', 'Yogurt', 'Chutneys']]
    ],
    tandoor: [
      ['Tandoori Chicken', 16, 'rip/tandoori-chicken', 'Clay-oven chicken with a yogurt and spice marinade.', ['Chicken', 'Yogurt', 'Spices']],
      ['Chicken Tikka', 16, null, 'Boneless chicken grilled in the tandoor.', ['Chicken', 'Spices']],
      ['Chicken Malai', 17, null, 'Grilled chicken with a mild cream and cheese marinade.', ['Chicken', 'Cream', 'Cheese']],
      ['Seekh Kebab', 16, null, 'Grilled minced-meat kebabs with herbs.', ['Minced meat', 'Herbs', 'Spices']],
      ['Malai Soy Chaap', 16, null, 'Soy chaap roasted in the tandoor.', ['Soy chaap', 'Cream', 'Spices']],
      ['Fish Tikka', 18, null, 'Tandoor-grilled fish with a yogurt marinade.', ['Fish', 'Yogurt', 'Spices']],
      ['Salmon Tikka', 22, null, 'Grilled salmon in a spice marinade.', ['Salmon', 'Spices']],
      ['Tandoori Shrimp', 20, null, 'Tandoor-grilled shrimp with a yogurt marinade.', ['Shrimp', 'Yogurt', 'Spices']],
      ['Mixed Grill', 25, null, 'A selection from the tandoor.', ['Tandoori chicken', 'Chicken tikka', 'Seekh kebab', 'Fish tikka']],
      ['Lamb Chops (5)', 40, null, 'Spice-marinated chops roasted in the tandoor.', ['Lamb', 'Spices']]
    ],
    curries: [
      ['Butter Chicken', 14, null, '', ['Chicken', 'Creamy tomato sauce']],
      ...['Tikka Masala', 'Korma', 'Saag', 'Vindaloo', 'Masala', 'Curry'].map(style => curry('Chicken', style, 14)),
      ...['Lamb', 'Goat'].flatMap(protein => ['Masala', 'Korma', 'Saag', 'Vindaloo', ...(protein === 'Lamb' ? ['Rogan Josh', 'Tikka Masala'] : ['Curry'])].map(style => curry(protein, style, 16))),
      ...['Fish', 'Shrimp'].flatMap(protein => ['Curry', 'Tikka Masala', 'Vindaloo'].map(style => curry(protein, style, 16, style === 'Curry' ? curryIngredients.Masala : undefined)))
    ],
    veg: [
      ['Malai Kofta', ['Paneer', 'Potatoes', 'Creamy sauce']], ['Chana Masala', ['Chickpeas', 'Onion', 'Tomato']],
      ['Dal Makhani', ['Black lentils', 'Butter', 'Cream']], ['Dal Tadka', ['Yellow lentils', 'Cumin', 'Garlic']],
      ['Aloo Gobi', ['Potatoes', 'Cauliflower', 'Turmeric']], ['Punjabi Kadhi', ['Yogurt', 'Pakoras', 'Spices']],
      ['Baingan Bharta', ['Roasted eggplant', 'Onion', 'Spices']], ['Saag Paneer', ['Spinach', 'Paneer']],
      ['Paneer Tikka Masala', ['Paneer', 'Tomato sauce']], ['Paneer Makhani', ['Paneer', 'Tomato sauce']]
    ].map(([name, ingredients]) => [name, 14, null, '', ingredients]),
    biryani: [
      ...[['Veg', 12, 'Mixed vegetables'], ['Chicken', 14], ['Lamb', 16], ['Goat', 16], ['Shrimp', 16]]
        .map(([name, price, main = name]) => [`${name} Biryani`, price, null, '', ['Basmati rice', main, 'Spices']]),
      ['Chicken Fried Rice', 14, null, 'Wok-tossed rice with chicken and vegetables.', ['Rice', 'Chicken', 'Vegetables', 'Soy sauce']]
    ],
    indochinese: [
      ...[['Paneer', 14], ['Mushroom', 14], ['Chicken', 14], ['Fish', 15], ['Shrimp', 18]]
        .map(([name, price]) => [`Chili ${name}`, price, null, '', [name, 'Peppers', 'Onion', 'Indo-Chinese spices']]),
      ['Veg Hakka Noodles', 12, null, 'Stir-fried vegetable noodles. The restaurant also lists a chicken option.', ['Noodles', 'Vegetables', 'Indo-Chinese spices']]
    ],
    soups: [
      ['Vegetable Soup', 5, null, 'Mixed vegetables in a light broth.', ['Mixed vegetables', 'Broth']],
      ['Tomato Soup', 6, null, 'Creamy tomato soup with mild spices.', ['Tomato', 'Spices']],
      ['Chicken Soup', 7, null, 'Chicken in a savory broth.', ['Chicken', 'Broth']]
    ],
    breads: [
      ['Butter Naan', 2, null, '', ['Naan', 'Butter']], ['Garlic Naan', 3, null, '', ['Naan', 'Garlic']],
      ['Keema Naan', 4, null, '', ['Naan', 'Minced meat']], ['Onion Kulcha', 4, null, '', ['Kulcha', 'Onion']],
      ['Roti', 2], ['Aloo Paratha', 4, null, '', ['Paratha', 'Potatoes']], ['Gobhi Paratha', 4, null, '', ['Paratha', 'Cauliflower']]
    ],
    desserts: [
      ['Gulab Jamun (2)', 4, null, 'Milk dumplings in rose syrup.', ['Milk', 'Rose syrup']],
      ['Ras Malai (2)', 4, null, 'Soft paneer patties in sweetened milk.', ['Paneer', 'Milk']],
      ['Kheer', 4, null, 'Rice pudding with cardamom and nuts.', ['Rice', 'Cardamom', 'Nuts']],
      ['Gajar Halwa', 4, null, 'Slow-cooked grated carrot with cardamom.', ['Carrots', 'Milk', 'Nuts', 'Cardamom']]
    ],
    bar: [['Masala Chai', 1.5], ['Mango Lassi', 1.5], ['Salt Lassi', 3.5], ['Soft Drinks', 2.5], ['Fresh Lime Soda', 4], ['Club Soda (1 L)', 4]]
  };
  const featured = ['tandoori-chicken', 'punjabi-chole-bhature', 'vegetable-samosa-2', 'pani-puri', 'aloo-tikki'];
  const samplePhotos = {
    'samosa-chaat': 'rip/sample-samosa-chaat',
    'mango-lassi': 'rip/sample-mango-lassi',
    'mixed-grill': 'rip/sample-mixed-grill',
    'butter-chicken': 'rip/sample-butter-chicken',
    'garlic-naan': 'rip/sample-garlic-naan'
  };
  // Allergens identifiable from ingredients named on the published menu. Kitchen records can supply full allergen details.
  const menuAllergens = {
    milk: ['paneer-pakora', 'aloo-tikki-chaat', 'papri-chaat', 'samosa-chaat', 'dahi-bhalla', 'tandoori-chicken',
      'chicken-malai', 'malai-soy-chaap', 'fish-tikka', 'tandoori-shrimp', 'mixed-grill', 'malai-kofta', 'dal-makhani',
      'punjabi-kadhi', 'saag-paneer', 'paneer-tikka-masala', 'paneer-makhani', 'chili-paneer', 'butter-naan',
      'gulab-jamun-2', 'ras-malai-2', 'gajar-halwa', 'butter-chicken', 'chicken-korma', 'lamb-korma', 'goat-korma'],
    cashews: ['chicken-korma', 'lamb-korma', 'goat-korma'],
    fish: ['amritsari-fish-fry', 'tawa-fish', 'fish-tikka', 'salmon-tikka', 'mixed-grill', 'fish-curry',
      'fish-tikka-masala', 'fish-vindaloo', 'chili-fish'],
    'crustacean shellfish': ['tandoori-shrimp', 'shrimp-curry', 'shrimp-tikka-masala', 'shrimp-vindaloo', 'shrimp-biryani', 'chili-shrimp'],
    soy: ['malai-soy-chaap', 'chicken-fried-rice']
  };
  const allergenNotes = {
    'vegetable-samosa-2': 'Ask about wheat in the pastry.',
    'aloo-tikki': 'Ask about the patty binder and chutney ingredients.',
    'punjabi-chole-bhature': 'Ask about wheat and milk in the bhature.',
    'pani-puri': 'Ask about wheat in the puri shells.',
    kheer: 'The menu lists nuts. Ask which kinds.',
    'gajar-halwa': 'The menu lists nuts. Ask which kinds.'
  };
  const dishes = Object.entries(menu).flatMap(([category, rows]) => rows.map(([name, price, image, description, ingredients]) => {
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    return {
      id, category, name, price: price == null ? null : Math.round(price * 100),
      image: image || categories[category][1], dishPhoto: Boolean(image),
      samplePhoto: samplePhotos[id],
      description: description || '', ingredients: ingredients || [], nutrition: null, allergens: null,
      menuAllergens: Object.keys(menuAllergens).filter(allergen => menuAllergens[allergen].includes(id)),
      allergenNote: allergenNotes[id] || '',
      dietary: category === 'veg' ? ['Vegetarian'] : [], featured: featured.indexOf(id)
    };
  }));

  globalThis.RestaurantData = {
    id: 'royal-india-palace', name: 'Royal India Palace', logo: 'resimages/rip/logo.webp',
    description: 'Indian and Indo-Chinese dining, catering, and private events.',
    story: 'Family ownership spans two generations. The Palace has hosted banquets and celebrations for more than 20 years.',
    site: 'https://royalindiany.com/', officialMenu: 'https://royalindiany.com/food-menu', drinks: 'https://royalindiany.com/drink-menu',
    reviewsUrl: 'https://www.google.com/maps/search/?api=1&query=Royal+India+Palace+118-06+Atlantic+Ave',
    careers: richmondCareers,
    chatbotUrl: null,
    serviceChatUrls: {},
    newsletterUrl: 'https://royalindiany.com/#openstreetmap_v3',
    social: [['Instagram', 'https://www.instagram.com/royalindiaqueens'], ['Facebook', 'https://www.facebook.com/61591272161763']],
    branches: [{
      id: 'richmond-hill', name: 'Richmond Hill', street: '118-06 Atlantic Ave', city: 'South Richmond Hill',
      state: 'NY', postalCode: '11419', country: 'United States', countryCode: 'US',
      timeZone: 'America/New_York', locale: 'en-US', currency: 'USD', image: 'resimages/rip/entrance.webp',
      hours: Array.from({ length: 7 }, () => daily), specialHours: {},
      phone: '+17188461800', phoneLabel: '(718) 846-1800', email: 'royalindiamgmt@gmail.com',
      services: ['Dine-in', 'Online ordering', 'Reservations', 'Catering', 'Private events'],
      orderUrl: 'https://royalindiapalace.cloveronline.com/', reservationUrl: 'tel:+17188461800',
      orderQr: { url: 'https://royalindiapalace.cloveronline.com/', image: 'resimages/rip/richmond-hill-order-qr.svg' },
      menuPdf: 'content/royal-india-palace-menu.pdf',
      scanCardPdf: 'content/royal-india-palace-scan-card.pdf',
      menuQr: { url: 'https://royalindiany.com/food-menu', image: 'resimages/rip/richmond-hill-menu-qr.svg' },
      careersUrl: richmondCareers,
      giftCardUrl: null,
      ordering: { delivery: { enabled: true }, pickup: { enabled: true } },
      cateringUrl: 'https://tmt.spotapps.co/catering?spot_id=792595', eventsUrl: 'https://royalindiany.com/event-space'
    }],
    sampleLocations: [
      { id: 'demo-astoria', name: 'Astoria', city: 'Astoria', state: 'NY', postalCode: '11103', country: 'United States',
        image: 'resimages/rip/tandoori-chicken.webp', sampleHours: 'Daily · 12:00 PM – 10:00 PM',
        services: ['Dine-in', 'Takeout'], description: 'An example neighborhood dining room with a tandoor-focused menu.' },
      { id: 'demo-jersey-city', name: 'Jersey City', city: 'Jersey City', state: 'NJ', postalCode: '07302', country: 'United States',
        image: 'resimages/rip/samosa.webp', sampleHours: 'Tue–Sun · 11:00 AM – 9:30 PM',
        services: ['Takeout', 'Delivery'], description: 'An example location designed for quick lunches and pickup.' },
      { id: 'demo-edison', name: 'Edison', city: 'Edison', state: 'NJ', postalCode: '08817', country: 'United States',
        image: 'resimages/rip/dishes-wine.webp', sampleHours: 'Daily · 11:30 AM – 10:30 PM',
        services: ['Dine-in', 'Catering', 'Private events'], description: 'An example dining and events location for larger gatherings.' }
    ],
    categories, dishes,
    // `rental` is the flat rate on the venue's Eventective listing.
    venues: [
      { id: 'galaxy', name: 'Galaxy Hall 1', capacity: 200, rental: 450000, image: 'resimages/rip/galaxy2.webp', amenities: ['Stage', 'Dance floor', 'Flexible seating', 'Buffet setup', 'Outside catering options'] },
      { id: 'skylark', name: 'Skylark Hall 2', capacity: 200, rental: 400000, image: 'resimages/rip/skylark1.webp', amenities: ['Private entrance', 'Stage', 'Dance floor', 'Private bar area', 'Buffet setup'] },
      { id: 'cellar', name: 'Royal Cellar', capacity: 100, rental: 200000, amenities: ['Private setting for smaller celebrations and meetings'] },
      { id: 'combined', name: 'Galaxy + Skylark', capacity: 400, rental: 1000000, image: 'resimages/rip/hall-banquet.webp', amenities: ['Combined hall access', 'Large receptions and corporate events'] }
    ],
    catering: {
      image: 'resimages/rip/dishes-wine.webp',
      occasions: ['Office lunches', 'Weddings', 'Family celebrations', 'Holiday gatherings'],
      packages: [
        { branchId: 'richmond-hill', name: 'Half pan', serves: 'About 20–35 people', description: 'Choose dishes for an office lunch, family meal, or smaller celebration.', image: 'resimages/rip/dishes-wine.webp' },
        { branchId: 'richmond-hill', name: 'Full pan', serves: '60 or more people', description: 'Plan a larger spread for receptions, celebrations, or group meals.', image: 'resimages/rip/buffet.webp' }
      ]
    },
    dayPlan: {
      branchId: 'richmond-hill',
      stops: [
        {
          id: 'breakfast', title: 'Breakfast favorites',
          copy: 'Browse stuffed parathas, savory bites, and chai from the regular menu. Richmond Hill opens at 11:30 AM.',
          image: 'samosa',
          groups: [
            { id: 'parathas', name: 'Stuffed parathas', dishIds: ['aloo-paratha', 'gobhi-paratha'] },
            { id: 'savory-bites', name: 'Savory bites', dishIds: ['vegetable-samosa-2', 'aloo-tikki', 'vegetable-pakora'] },
            { id: 'chai-lassi', name: 'Chai & lassi', dishIds: ['masala-chai', 'mango-lassi', 'salt-lassi'] }
          ],
          offerIds: ['paratha-chai-combo', 'samosa-chai-combo']
        },
        {
          id: 'lunch', title: 'Lunch at the Palace',
          copy: 'Start with chaat, then choose a Punjabi main, biryani, or a refreshing drink.',
          image: 'chole',
          groups: [
            { id: 'chaat-starters', name: 'Chaat & starters', dishIds: ['samosa-chaat', 'pani-puri', 'aloo-tikki-chaat', 'vegetable-samosa-2'] },
            { id: 'lunch-mains', name: 'Lunch mains', dishIds: ['punjabi-chole-bhature', 'chicken-tikka', 'dal-tadka', 'paneer-tikka-masala'] },
            { id: 'rice-biryani', name: 'Rice & biryani', dishIds: ['veg-biryani', 'chicken-biryani', 'chicken-fried-rice'] },
            { id: 'lunch-drinks', name: 'Drinks', dishIds: ['mango-lassi', 'masala-chai', 'fresh-lime-soda'] }
          ],
          offerIds: ['chole-lassi-combo', 'chaat-chai-combo']
        },
        {
          id: 'dinner', title: 'Dinner under the murals',
          copy: 'Share a tandoori platter, Punjabi curries, and warm naan in the dining room.',
          image: 'tables-mural',
          groups: [
            { id: 'tandoor-grills', name: 'Tandoor & grills', dishIds: ['mixed-grill', 'tandoori-chicken', 'lamb-chops-5', 'malai-soy-chaap'] },
            { id: 'dinner-curries', name: 'Curries & vegetarian mains', dishIds: ['butter-chicken', 'lamb-rogan-josh', 'saag-paneer', 'dal-makhani'] },
            { id: 'breads-rice', name: 'Breads & rice', dishIds: ['garlic-naan', 'butter-naan', 'roti', 'lamb-biryani', 'veg-biryani'] },
            { id: 'dinner-desserts', name: 'Desserts', dishIds: ['gulab-jamun-2', 'ras-malai-2', 'kheer'] },
            { id: 'dinner-drinks', name: 'Drinks', dishIds: ['fresh-lime-soda', 'mango-lassi', 'salt-lassi'] }
          ],
          offerIds: ['tandoor-lime-combo']
        }
      ]
    },
    events: [
      { title: 'Christmas', date: '2026-12-25', theme: 'christmas', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/hall-gold.webp' },
      { title: 'New Year’s Eve', date: '2026-12-31', theme: 'new-year', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/hall-banquet.webp' },
      { title: 'Martin Luther King Jr. Day', date: '2027-01-18', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/galaxy2.webp' },
      { title: 'Mardi Gras', date: '2027-02-09', theme: 'mardi-gras', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/buffet.webp' },
      { title: 'Valentine’s Day', date: '2027-02-14', theme: 'valentines', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/dishes-wine.webp' },
      { title: 'International Women’s Day', date: '2027-03-08', branchId: 'richmond-hill', url: 'https://royalindiany.com/events', image: 'resimages/rip/skylark1.webp' }
    ],
    announcements: [],
    themes: [{
      id:'christmas-2026', branchId:'richmond-hill', enabled:true,
      start:'2026-12-25T00:00', end:'2026-12-26T00:00', accent:'#9c6b42',
      announcement:{ title:'Christmas at the Palace', url:'https://royalindiany.com/events' }
    }],
    offers: [
      {
        id: 'paratha-chai-combo', kind: 'combo', branchId: 'richmond-hill',
        title: 'Aloo Paratha & Masala Chai', dishIds: ['aloo-paratha', 'masala-chai'],
        spread: 'plates/combo-paratha-chai', spreadAlt: 'Two flatbreads stuffed with potato, and a spiced milk tea',
        line: 'Potato-stuffed flatbread and spiced milk tea.',
        image: 'resimages/rip/dough.webp'
      },
      {
        id: 'samosa-chai-combo', kind: 'combo', branchId: 'richmond-hill',
        title: 'Vegetable Samosas & Masala Chai', dishIds: ['vegetable-samosa-2', 'masala-chai'],
        spread: 'plates/combo-samosa-chai', spreadAlt: 'Two samosas with green chutney, and a spiced milk tea',
        line: 'Potato and pea pastries, and spiced milk tea.',
        image: 'resimages/rip/samosa.webp'
      },
      {
        id: 'tandoor-lime-combo', kind: 'combo', branchId: 'richmond-hill',
        title: 'Tandoori Chicken & Lime Soda', dishIds: ['tandoori-chicken', 'garlic-naan', 'fresh-lime-soda'],
        spread: 'plates/combo-tandoori-naan', spreadAlt: 'Tandoori chicken with onions and lemon, and garlic naan',
        line: 'Clay-oven chicken, garlic naan and a cold lime soda.',
        image: 'resimages/rip/tandoori-chicken.webp'
      },
      {
        id: 'chole-lassi-combo', kind: 'combo', branchId: 'richmond-hill',
        title: 'Chole Bhature & Mango Lassi', dishIds: ['punjabi-chole-bhature', 'mango-lassi'],
        spread: 'plates/combo-chole-lassi', spreadAlt: 'Spiced chickpeas with two puffed breads, and a mango lassi',
        line: 'Spiced chickpeas, puffed bread and a mango yogurt drink.',
        image: 'resimages/rip/chole.webp'
      },
      {
        id: 'chaat-chai-combo', kind: 'combo', branchId: 'richmond-hill',
        title: 'Pani Puri & Masala Chai', dishIds: ['pani-puri', 'masala-chai'],
        spread: 'plates/combo-pani-puri-chai', spreadAlt: 'Filled pani puri with spiced water, and a spiced milk tea',
        line: 'Crisp filled puris, and spiced milk tea.',
        image: 'resimages/rip/pani-puri.webp'
      },
      {
        id: 'open-daily', kind: 'daily', enabled: true, featureInHero: false,
        title: 'Open every day',
        description: 'The dining room is open daily from 11:30 AM to 11:00 PM. Order pickup or delivery on Clover.',
        image: 'resimages/rip/dining-booths.webp', cta: 'Order online'
      },
      {
        id: 'house-plates', kind: 'daily', enabled: true, featureInHero: false,
        title: 'House signatures',
        description: 'Tandoori chicken, Punjabi chole bhature, samosa, pani puri and aloo tikki — plates the Palace is known for.',
        image: 'resimages/rip/tandoori-chicken.webp', url: 'restaurant.html?view=menu', cta: 'See the menu'
      },
      {
        id: 'holiday-catering', kind: 'limited', enabled: true,
        title: 'Holiday catering package', figure: '$600',
        description: 'Eight Palace dishes for 20 people, for $600. Made for office lunches, family gatherings and celebrations.',
        headline: ['Holiday parties,', 'catered by the Palace'], image: 'resimages/rip/dishes-wine.webp', detailImage: 'resimages/rip/buffet.webp', cta: 'Plan catering'
      }
    ], app: null, chefs: [], jobs: [],
    sections: ['signature', 'rooms', 'upcoming', 'plan-events', 'palace-gallery', 'reviews'],
    excludedSections: [],
    style: { palette: 'durbar' }
  };
})();
