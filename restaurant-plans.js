/* Offers, rewards, gift cards and the chat agents' event choices for the storefront.

   PROPOSED: the $100 table price and the rewards rate in this file are suggestions. The restaurant has not published them. Confirm them before the site goes live.
   Dish prices come from the menu in restaurant-data.js. Bar rates are the restaurant's own published figures. Amounts are in minor currency units: 10000 is $100. */
Object.assign(globalThis.RestaurantData, {
  // Sharing tables at one price. Savings are worked out from the menu, so they stay correct if prices change.
  feasts: [
    { id: 'tandoor-table', branchId: 'richmond-hill', title: 'Tandoor Table', price: 10000, serves: 4, diet: 'Meat & seafood',
      spread: 'plates/tandoor-table', spreadAlt: 'Mixed grill platter, butter chicken, garlic naan and gulab jamun',
      image: 'rip/sample-mixed-grill', line: 'The mixed grill, two curries and a biryani, with naan for everyone.',
      items: [['mixed-grill', 1], ['tandoori-chicken', 1], ['butter-chicken', 1], ['lamb-rogan-josh', 1], ['dal-makhani', 1],
        ['chicken-biryani', 1], ['garlic-naan', 4], ['gulab-jamun-2', 2]] },
    { id: 'garden-table', branchId: 'richmond-hill', title: 'Garden Table', price: 10000, serves: 4, diet: 'Vegetarian',
      spread: 'plates/garden-table', spreadAlt: 'Samosas with chutney, samosa chaat, garlic naan, mango lassi and gulab jamun',
      image: 'rip/sample-samosa-chaat', line: 'A full vegetarian spread, from samosas to ras malai.',
      items: [['vegetable-samosa-2', 2], ['samosa-chaat', 1], ['paneer-tikka-masala', 1], ['malai-kofta', 1], ['saag-paneer', 1],
        ['dal-makhani', 1], ['veg-biryani', 1], ['garlic-naan', 4], ['mango-lassi', 4], ['ras-malai-2', 2], ['gulab-jamun-2', 1]] },
    { id: 'chaat-table', branchId: 'richmond-hill', title: 'Chaat Table', price: 10000, serves: 6, diet: 'Vegetarian',
      spread: 'plates/chaat-table', spreadAlt: 'Pani puri, aloo tikki, samosa chaat and chole bhature',
      image: 'rip/pani-puri', line: 'Street-food plates to pass around, with a round of masala chai.',
      items: [['pani-puri', 2], ['samosa-chaat', 2], ['papri-chaat', 2], ['aloo-tikki-chaat', 2], ['dahi-bhalla', 1],
        ['vegetable-pakora', 1], ['punjabi-chole-bhature', 2], ['masala-chai', 6]] },
    { id: 'indo-chinese-table', branchId: 'richmond-hill', title: 'Indo-Chinese Table', price: 10000, serves: 4, diet: 'Meat & seafood',
      spread: 'plates/indo-chinese-table', spreadAlt: 'Shrimp noodles on Palace china',
      image: 'rip/dishes-wine', imageNote: 'A Palace spread', line: 'Chili chicken, shrimp and paneer with noodles and fried rice.',
      items: [['gobi-manchurian', 1], ['chili-chicken', 1], ['chili-shrimp', 1], ['chili-paneer', 1], ['chicken-fried-rice', 1],
        ['veg-hakka-noodles', 1], ['chicken-soup', 2], ['fresh-lime-soda', 4]] }
  ],

  // The homepage opens with these, in this order. Remove a line to hide one.
  // 'limited' is every offer switched on in restaurant-data.js. The event shows when one is 45 days away or less.
  // Also available: 'chaat-table', 'indo-chinese-table' and 'combos'.
  heroOffers: ['tandoor-table', 'limited', 'event', 'garden-table', 'banquets', 'gift-cards', 'rewards'],

  // `treat` is the dish used to show what a year of rewards is worth.
  rewards: { name: 'Palace Rewards', spend: 10000, back: 1000, treat: 'butter-chicken', treatImage: 'resimages/plates/rewards-dish.webp' },

  giftCards: {
    amounts: [5000, 10000, 15000, 25000],
    designs: [
      { id: 'table', name: 'The dining room', image: 'resimages/rip/tables-mural.webp', zoom: [1.38, '100% 40%'] },
      { id: 'spread', name: 'The spread', image: 'resimages/rip/dishes-wine.webp' },
      { id: 'hall', name: 'The gold hall', image: 'resimages/rip/hall-gold.webp' }
    ]
  },

  // What each chat agent offers. The ids match restaurant-event-catalog.js, which holds the prices.
  servicePlans: {
    catering: [
      { id: 'classic', name: 'Classic menu', price: 'Two starters, three mains' }, { id: 'royal', name: 'Royal menu', price: 'Three starters, four mains' },
      { id: 'maharaja', name: 'Maharaja menu', price: 'Four starters, five mains, a live station' }, { id: 'imperial', name: 'Imperial menu', price: 'Every course, two live stations' }
    ],
    banquets: [
      { id: 'own', name: 'Hall, with my own food', price: 'Flat hall rate' }, { id: 'house', name: 'Hall with Palace food', price: 'Hall and a menu per guest' },
      { id: 'complete', name: 'Hall, food and décor', price: 'Everything in one plan' }
    ],
    ballroom: [
      { id: 'none', name: 'No bar', price: 'Soft drinks and ice are included' }, { id: 'beer-wine', name: 'Beer & Wine', price: '$10 per guest, per hour' },
      { id: 'premium', name: 'Premium Open Bar', price: '$15 per guest, per hour' }, { id: 'royal', name: 'Royal Premium Open Bar', price: '$25 per guest, per hour' }
    ],
    decor: [
      { id: 'classic', name: 'Classic décor', price: 'Lighting and draping' }, { id: 'royal', name: 'Royal décor', price: 'Adds the stage, thrones and centerpieces' },
      { id: 'maharaja', name: 'Maharaja décor', price: 'Adds the entrance and cake table' }, { id: 'imperial', name: 'Imperial décor', price: 'Adds full florals and a photo booth' }
    ]
  },

  // Round photos for the menu categories. `at` picks one dish out of the spread: across %, down %, zoom.
  categoryPhotos: {
    signature: { image: 'rip/sample-mixed-grill' }, appetizers: { image: 'rip/samosa', at: [36, 62, 1.5] }, chaat: { image: 'rip/pani-puri' },
    tandoor: { image: 'rip/dishes-wine', at: [53, 35, 2.7] }, curries: { image: 'rip/sample-butter-chicken', at: [48, 50, 1.3] }, veg: { image: 'rip/dishes-wine', at: [35, 84, 3.1] },
    biryani: { image: 'rip/dishes-wine', at: [53, 61, 3.4] }, indochinese: { image: 'rip/dishes-wine' }, soups: { image: 'rip/dishes-wine', at: [79, 49, 4.1] },
    breads: { image: 'rip/dishes-wine', at: [90, 31, 5] }, desserts: { image: 'rip/dishes-wine', at: [29, 6.5, 7.7] }, bar: { image: 'rip/sample-mango-lassi', at: [50, 46, 1.35] }
  },

  // Optional. An HTTPS address for a live AI service. See restaurant-planner.js for what it receives and returns.
  agentEndpoint: null
});
