/* PREVIEW CATALOGUE for the event booking screens: halls, food, décor, extras, packages and offers.

   Only entries with published:true come from the restaurant's own pages or its venue listing.
   Every other price, time slot, deposit, offer and refund date is a SAMPLE, so the screens can be tried out.
   content/event-approvals.md lists what the restaurant needs to confirm.
   Amounts are in minor currency units: 10000 is $100. */
globalThis.RestaurantEventCatalog = (() => {
  const plans = (...rows) => rows;
  return {
    occasions: ['Birthday', 'Kids’ birthday', 'Sweet 16', 'Anniversary', 'Engagement', 'Wedding', 'Mehndi or Sangeet', 'Baby or bridal shower', 'Graduation', 'Corporate event', 'Religious or cultural event', 'Family reunion', 'Holiday party', 'Private dinner', 'Fundraiser', 'Other'],

    // Rentals are the flat rates on the venue's Eventective listing. `rooms` links the halls: the combined hall uses both.
    halls: [
      { id: 'cellar', name: 'Royal Cellar', short: 'Cellar', capacity: 100, rental: 200000, published: true, rooms: ['cellar'], image: '',
        line: 'The most private of the halls, for smaller celebrations.', features: ['Private setting', 'Buffet setup', 'Tables, chairs and linens'] },
      { id: 'skylark', name: 'Skylark Hall 2', short: 'Skylark', capacity: 200, rental: 400000, published: true, rooms: ['skylark'], image: 'resimages/rip/skylark1.webp',
        line: 'Its own entrance, a wide dance floor and a private bar area.', features: ['Private entrance', 'Stage and dance floor', 'Private bar area', 'Buffet setup'] },
      { id: 'galaxy', name: 'Galaxy Hall 1', short: 'Galaxy', capacity: 200, rental: 450000, published: true, rooms: ['galaxy'], image: 'resimages/rip/galaxy2.webp',
        line: 'A chandelier-lit hall with a stage at one end.', features: ['Stage and dance floor', 'Flexible seating', 'Buffet setup', 'Outside caterers welcome'] },
      { id: 'combined', name: 'Galaxy + Skylark', short: 'Both halls', capacity: 400, rental: 1000000, published: true, rooms: ['galaxy', 'skylark'], image: 'resimages/rip/hall-banquet.webp',
        line: 'Both halls together, for the largest receptions.', features: ['Two stages and dance floors', 'Private entrance', 'Private bar area', 'Buffet setup'] }
    ],
    hallIncludes: ['Round tables and chairs', 'White linens, colored napkins', 'Plates, silverware and glassware', 'Buffet setup and warmers', 'Soft drinks and ice', 'Setup and cleanup'],
    layouts: ['Round tables', 'Long tables', 'Theater rows', 'Open floor'],
    slots: [{ id: 'midday', name: 'Midday', from: '11:30', label: '11:30 AM to 4:30 PM' }, { id: 'evening', name: 'Evening', from: '18:00', label: '6:00 PM to 11:00 PM' }],
    hallHours: 5,

    food: [
      { id: 'house', name: 'The Palace cooks', line: 'Choose a menu. We cook, set up the buffet and keep it hot.', image: 'resimages/plates/menu-regular.webp' },
      { id: 'own', name: 'Bring your own food', line: 'Home-cooked or from a restaurant you love. We set up the buffet.', image: 'resimages/plates/menu-offers.webp', outside: true,
        bring: ['Your prepared food', 'Serving-ready trays', 'A note of any allergens'] },
      { id: 'caterer', name: 'Bring a caterer', line: 'Your own catering company works from our buffet area.', image: 'resimages/plates/menu-platters.webp', outside: true,
        bring: ['Your caterer and their team', 'Their insurance certificate', 'Their arrival time'] },
      { id: 'mixed', name: 'A bit of both', line: 'A Palace menu, with your own dishes beside it.', image: 'resimages/plates/garden-table.webp', outside: true, house: true,
        bring: ['The dishes you’re adding', 'Serving-ready trays', 'A note of any allergens'] },
      { id: 'cake', name: 'Just a cake or snacks', line: 'Bring the cake and we’ll set the table for it.', image: 'resimages/plates/samosa.webp', bring: ['Your cake, snacks or desserts'] },
      { id: 'none', name: 'No food', line: 'Only the hall.', image: 'resimages/plates/plate.webp' }
    ],
    // One access fee, by guest count. A caterer pays the same fee, never both.
    outsideFee: [[50, 14900], [100, 24900], [200, 39900], [400, 59900]],

    // Per-person menus. Courses: how many dishes the guest chooses.
    menus: plans(
      { id: 'classic', name: 'Classic', price: 3000, line: 'A well-rounded Indian buffet.', courses: { starters: 2, mains: 3, rice: 1, breads: 1, desserts: 1 }, adds: ['Salad and chutneys'] },
      { id: 'royal', name: 'Royal', price: 3800, line: 'More starters and a second dessert.', courses: { starters: 3, mains: 4, rice: 1, breads: 2, desserts: 2 }, adds: ['Salad and chutneys', 'Masala chai'], popular: true },
      { id: 'maharaja', name: 'Maharaja', price: 4800, line: 'A full feast with one live station.', courses: { starters: 4, mains: 5, rice: 2, breads: 2, desserts: 2 }, adds: ['Salad and chutneys', 'Chai and lassi', 'One live chaat station'] },
      { id: 'imperial', name: 'Imperial', price: 6000, line: 'Every course, two live stations.', courses: { starters: 5, mains: 6, rice: 2, breads: 3, desserts: 3 }, adds: ['Salad and chutneys', 'Chai and lassi', 'Chaat and tandoor stations'] }
    ),
    menuMinimum: 25,
    courses: [
      { id: 'starters', name: 'Starters', from: ['appetizers', 'chaat', 'tandoor'], favorites: ['vegetable-samosa-2', 'chicken-tikka', 'pani-puri', 'paneer-pakora', 'aloo-tikki'] },
      { id: 'mains', name: 'Mains', from: ['curries', 'veg', 'indochinese'], favorites: ['butter-chicken', 'paneer-tikka-masala', 'dal-makhani', 'goat-curry', 'chana-masala', 'chili-chicken'] },
      { id: 'rice', name: 'Rice', from: ['biryani'], favorites: ['veg-biryani', 'chicken-biryani'] },
      { id: 'breads', name: 'Breads', from: ['breads'], favorites: ['garlic-naan', 'butter-naan', 'roti'] },
      { id: 'desserts', name: 'Desserts', from: ['desserts'], favorites: ['gulab-jamun-2', 'ras-malai-2', 'kheer'] }
    ],
    // Trays: half pan serves 20–35, full pan 60 or more (published sizes). Prices are samples by course, never worked out from the menu.
    traySizes: { half: { name: 'Half pan', serves: 'Serves 20–35', feeds: 25 }, full: { name: 'Full pan', serves: 'Serves 60+', feeds: 60 } },
    trayPrices: { appetizers: [6500, 12000], chaat: [6000, 11000], tandoor: [11000, 20000], curries: [9500, 17500], veg: [8000, 15000], biryani: [8500, 16000], indochinese: [8500, 16000], breads: [3500, 6500], desserts: [6000, 11000] },
    feasts: [
      { id: 'holiday', name: 'Holiday Feast', price: 60000, serves: 20, published: true, image: 'resimages/plates/rewards-dish.webp', line: 'The Palace’s holiday catering package.', season: 'Seasonal',
        items: ['Butter chicken', 'Goat curry', 'Paneer makhani', 'Chana masala', 'Dal makhani', 'Rice', 'Garlic naan', 'Butter naan'] },
      { id: 'office', name: 'Office Lunch', price: 42500, serves: 20, image: 'resimages/plates/garden-table.webp', line: 'Easy to share and quick to serve.',
        items: ['Vegetable samosas', 'Chicken tikka masala', 'Saag paneer', 'Dal makhani', 'Veg biryani', 'Butter naan', 'Gulab jamun'] },
      { id: 'street', name: 'Chaat Party', price: 38500, serves: 25, image: 'resimages/plates/chaat-table.webp', line: 'Street food for showers and house parties.',
        items: ['Pani puri', 'Samosa chaat', 'Aloo tikki', 'Papri chaat', 'Chole bhature', 'Masala chai'] },
      { id: 'tandoor', name: 'Tandoor Table', price: 69500, serves: 25, image: 'resimages/plates/tandoor-table.webp', line: 'Straight from the clay oven.',
        items: ['Tandoori chicken', 'Seekh kebab', 'Chicken malai', 'Paneer tikka', 'Butter chicken', 'Garlic naan', 'Gulab jamun'] }
    ],
    // Delivery by ZIP code. Anything else needs a word with the kitchen first.
    delivery: [{ name: 'Near the Palace', zips: ['11419', '11418', '11416', '11417', '11420', '11421', '11435', '11436'], price: 2500 }, { name: 'Elsewhere in Queens', zips: ['111', '113', '114', '116'], price: 5500 }],

    decor: plans(
      { id: 'classic', name: 'Classic', price: 45000, line: 'Color and light for the room.', image: 'resimages/rip/skylark2.webp', includes: ['LED lighting', 'Draping in your colors', 'Table runners'] },
      { id: 'royal', name: 'Royal', price: 120000, line: 'The Palace’s own décor package.', image: 'resimages/rip/buffet.webp', popular: true, includes: ['Everything in Classic', 'Stage, skirt and backdrop', 'Two throne chairs', 'Branch and flower centerpieces', 'White flower arrangement'] },
      { id: 'maharaja', name: 'Maharaja', price: 220000, line: 'The room, the entrance and the cake table.', image: 'resimages/rip/galaxy1.webp', focus: '50% 20%', includes: ['Everything in Royal', 'Dressed entrance', 'Cake table styling', 'Personalized welcome sign'] },
      { id: 'imperial', name: 'Imperial', price: 380000, line: 'Florals everywhere you look.', image: 'resimages/rip/hall-gold.webp', includes: ['Everything in Maharaja', 'Full floral stage', 'Lounge seating', 'Photo booth'] }
    ),
    decorGroups: [
      { name: 'Backdrops and stage', items: [['balloon-backdrop', 'Balloon backdrop', 32000, 'Made for you'], ['floral-backdrop', 'Floral backdrop', 45000, 'Made for you'], ['stage-drape', 'Stage draping', 38000, 'Rental'], ['thrones', 'Pair of throne chairs', 25000, 'Rental', 10000]] },
      { name: 'Entrance and signs', items: [['balloon-arch', 'Balloon arch', 28000, 'Made for you'], ['entrance-flowers', 'Entrance flowers', 32000, 'Made for you'], ['welcome-sign', 'Welcome sign', 8500, 'Personalized'], ['name-board', 'Name board', 9500, 'Personalized']] },
      { name: 'Tables', items: [['cake-table', 'Cake table styling', 12000, 'Styled for you'], ['centerpiece', 'Flower centerpiece', 2800, 'Each'], ['chair-cover', 'Chair cover with sash', 500, 'Rental, each'], ['runner', 'Table runner', 800, 'Rental, each']] },
      { name: 'Light and fun', items: [['uplights', 'Set of six uplights', 15000, 'Rental'], ['photo-booth', 'Photo booth', 45000, 'Rental'], ['mandap', 'Wedding mandap', 140000, 'Rental', 30000]] }
    ],
    colors: [['Wine and gold', '#7a1634', '#d9ad55'], ['Blush and ivory', '#e7b7b4', '#f6ecdc'], ['Royal blue', '#1f3c88', '#c9d3ea'], ['Emerald', '#0f5a44', '#d7c079'], ['Marigold', '#e08a1e', '#f6d27a'], ['Silver and white', '#b9bec6', '#fafafa']],
    personalized: ['welcome-sign', 'name-board'],

    // `with`: shown for a hall, for another address, or both.
    extras: [
      { name: 'People', items: [['server', 'Server', 3500, 'Each, per hour', 'both', 'hour'], ['bartender', 'Bartender', 4500, 'Each, per hour', 'hall', 'hour']] },
      { name: 'Music and tech', items: [['dj', 'DJ and dance lights', 45000, 'For the event', 'both', 'one'], ['projector', 'Projector and microphone', 12000, 'For the event', 'hall', 'one']] },
      { name: 'Serving gear for your address', items: [['buffet-kit', 'Buffet setup', 9900, 'For the event', 'away', 'one'], ['warmers', 'Food warmers', 7500, 'For the event', 'away', 'one'], ['tableware', 'Plates and silverware', 300, 'Per guest', 'away', 'guest']] }
    ],
    // Published by the restaurant: per guest, per hour, two hours or more.
    bars: [
      { id: 'beer-wine', name: 'Beer & Wine', rate: 1000, published: true, line: 'Corona, Taj Mahal, Modelo, Heineken, Stella, Bud Light, and three white wines.' },
      { id: 'premium', name: 'Premium', rate: 1500, published: true, line: 'Tanqueray, Jack Daniel’s, Jameson and Bulleit Bourbon.' },
      { id: 'royal', name: 'Royal Premium', rate: 2500, published: true, line: 'Both bars, plus Grey Goose and Woodford Reserve.' }
    ],

    // Ready-made celebrations. The hall, hours, food, décor and extras named here are covered by the price.
    packageSets: [
      { id: 'birthday', name: 'Birthdays', occasion: 'Birthday', match: /birthday|sweet|graduation/i, items: [
        { id: 'your-way', name: 'Celebrate Your Way', price: 79900, guests: 30, perGuest: 1000, hours: 3, deposit: 9900, hall: 'cellar', food: 'own', image: 'resimages/rip/x5.webp', line: 'Your food, our hall.', includes: ['Three hours in the hall', 'Bring your own food', 'Tables, chairs and linens', 'Cake table', 'Standard cleaning'] },
        { id: 'birthday-feast', name: 'Royal Birthday Feast', price: 129900, guests: 30, perGuest: 3500, hours: 3, deposit: 14900, hall: 'cellar', food: 'house', menu: 'classic', image: 'resimages/rip/buffet.webp', line: 'We cook, you celebrate.', includes: ['Three hours in the hall', 'Classic Palace menu', 'Buffet setup', 'Tables, chairs and linens', 'Cake table'] },
        { id: 'maharaja-birthday', name: 'Maharaja Birthday', price: 179900, guests: 30, perGuest: 3800, hours: 4, deposit: 19900, hall: 'cellar', food: 'house', menu: 'classic', items: { 'balloon-backdrop': 1, 'cake-table': 1 }, extras: { server: 1 }, image: 'resimages/rip/hall-gold.webp', line: 'Dinner, balloons and a dressed cake table.', includes: ['Four hours in the hall', 'Classic Palace menu', 'Balloon backdrop', 'Cake table styling', 'One server'], popular: true },
        { id: 'imperial-birthday', name: 'Imperial Birthday', price: 299900, guests: 50, perGuest: 4500, hours: 4, deposit: 29900, hall: 'cellar', food: 'house', menu: 'royal', decor: 'classic', items: { 'balloon-backdrop': 1, 'cake-table': 1 }, extras: { dj: 1, server: 2 }, image: 'resimages/rip/galaxy2.webp', line: 'The whole party, start to finish.', includes: ['Four hours in the hall', 'Royal Palace menu', 'Themed décor and lighting', 'DJ and dance lights', 'Two servers'] }
      ] },
      { id: 'wedding', name: 'Weddings and receptions', occasion: 'Wedding', match: /wedding|engage|mehndi|sangeet|anniversar/i, items: [
        { id: 'sangeet-night', name: 'Sangeet Night', price: 680000, guests: 100, perGuest: 4200, hours: 5, deposit: 68000, hall: 'skylark', food: 'house', menu: 'royal', extras: { dj: 1 }, image: 'resimages/rip/skylark1.webp', line: 'A dance floor, a DJ and dinner.', includes: ['Five hours in Skylark Hall', 'Royal Palace menu', 'DJ and dance lights', 'Stage and dance floor', 'Setup and cleanup'] },
        { id: 'royal-reception', name: 'Royal Reception', price: 1150000, guests: 150, perGuest: 5200, hours: 5, deposit: 115000, hall: 'galaxy', food: 'house', menu: 'royal', decor: 'royal', extras: { dj: 1, server: 4 }, image: 'resimages/rip/galaxy1.webp', focus: '50% 20%', line: 'The stage, the thrones and the feast.', includes: ['Five hours in Galaxy Hall', 'Royal Palace menu', 'Royal décor package', 'DJ and dance lights', 'Four servers'], popular: true },
        { id: 'grand-wedding', name: 'Grand Palace Wedding', price: 2450000, guests: 300, perGuest: 6000, hours: 5, deposit: 245000, hall: 'combined', food: 'house', menu: 'maharaja', decor: 'maharaja', extras: { dj: 1, server: 8 }, image: 'resimages/rip/hall-banquet.webp', line: 'Both halls, dressed and catered.', includes: ['Five hours in both halls', 'Maharaja menu, live station', 'Maharaja décor package', 'DJ and dance lights', 'Eight servers'] }
      ] },
      { id: 'shower', name: 'Showers', occasion: 'Baby or bridal shower', match: /shower/i, items: [
        { id: 'garden-shower', name: 'Garden Shower', price: 99900, guests: 30, perGuest: 1200, hours: 3, deposit: 9900, hall: 'cellar', food: 'own', items: { 'cake-table': 1 }, image: 'resimages/rip/hall-gold.webp', line: 'Your food and a styled cake table.', includes: ['Three hours in the hall', 'Bring your own food', 'Cake table styling', 'Tables, chairs and linens', 'Standard cleaning'] },
        { id: 'blush-brunch', name: 'Blush Brunch', price: 189900, guests: 40, perGuest: 3800, hours: 3, deposit: 18900, hall: 'cellar', food: 'house', menu: 'classic', items: { 'balloon-arch': 1, 'cake-table': 1 }, image: 'resimages/rip/x3.webp', line: 'Lunch, balloons and time for gifts.', includes: ['Three hours in the hall', 'Classic Palace menu', 'Balloon arch', 'Cake table styling', 'Buffet setup'], popular: true },
        { id: 'palace-shower', name: 'Palace Shower', price: 289900, guests: 60, perGuest: 4200, hours: 4, deposit: 28900, hall: 'cellar', food: 'house', menu: 'royal', decor: 'royal', image: 'resimages/rip/buffet.webp', line: 'The stage set for the guest of honor.', includes: ['Four hours in the hall', 'Royal Palace menu', 'Royal décor package', 'Two throne chairs', 'Buffet setup'] }
      ] },
      { id: 'corporate', name: 'Company events', occasion: 'Corporate event', match: /corporate|fundrais|holiday|conference|religious|reunion|dinner/i, items: [
        { id: 'boardroom', name: 'Meeting & Lunch', price: 229900, guests: 40, perGuest: 3600, hours: 4, deposit: 22900, hall: 'cellar', food: 'house', menu: 'classic', extras: { projector: 1 }, image: 'resimages/rip/x1.webp', line: 'A private room, a screen and lunch.', includes: ['Four hours in the hall', 'Classic Palace menu', 'Projector and microphone', 'Tables, chairs and linens', 'Buffet setup'] },
        { id: 'team-night', name: 'Team Celebration', price: 720000, guests: 120, perGuest: 4200, hours: 5, deposit: 72000, hall: 'skylark', food: 'house', menu: 'royal', extras: { dj: 1, server: 2 }, image: 'resimages/rip/skylark2.webp', line: 'Dinner, then the dance floor.', includes: ['Five hours in Skylark Hall', 'Royal Palace menu', 'DJ and dance lights', 'Two servers', 'Setup and cleanup'], popular: true },
        { id: 'gala', name: 'Gala or Fundraiser', price: 1480000, guests: 250, perGuest: 4800, hours: 5, deposit: 148000, hall: 'combined', food: 'house', menu: 'royal', decor: 'classic', extras: { projector: 1, server: 6 }, image: 'resimages/rip/hall-banquet.webp', line: 'Both halls for a full evening.', includes: ['Five hours in both halls', 'Royal Palace menu', 'Classic décor', 'Projector and microphone', 'Six servers'] }
      ] }
    ],

    // The best one that fits is applied. Offers don't add up, and packages already have their own price.
    offers: [
      { id: 'together', name: 'Hall, food and décor together', line: '10% off, up to $500', needs: ['hall', 'food', 'decor'], percent: 10, cap: 50000 },
      { id: 'feast', name: 'Food and décor together', line: '$150 off', needs: ['food', 'decor'], amount: 15000, minimum: 100000 },
      { id: 'dine-in', name: 'Hall with our kitchen', line: '10% off the food, up to $400', needs: ['hall', 'food'], percent: 10, of: 'food', cap: 40000 },
      { id: 'hall-only', name: 'Hall on its own', line: '$100 off', needs: ['hall'], without: ['food', 'decor', 'outside'], amount: 10000 }
    ],
    gifts: [{ needs: ['outside', 'hall'], text: 'Cake table setup, on us' }],

    // Paid now for a hall booking without a package. Food and décor on their own are paid in full.
    payment: { hallPercent: 20, security: 30000, balanceDays: 14, refundDays: 30, refundDaysNoHall: 7 },
    privilege: { name: 'Royal Privilege', price: 9900, months: 12, perks: ['$99 credit toward any event', 'First choice of new dates', 'One tasting for two', 'A private tour of the halls'] }
  };
})();
