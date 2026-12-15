/* SAMPLE CONTENT, for preview only. Nothing here comes from the restaurant.

   1. Nutrition and heat for every dish. The numbers are estimates made up for the preview.
   2. Extra breakfast and dinner dishes, with made-up prices. They appear only in "Sunrise to Supper" and in search,
      and each one is labelled "Sample dish".

   To go live: put the kitchen's real values in restaurant-data.js and remove this file's <script> tag from
   index.html and restaurant.html. The menu hides whatever has no data. */
(() => {
  const data = globalThis.RestaurantData;

  /* ---------- Breakfast and dinner dishes ---------- */
  // name, category, price, meal, group, description, ingredients, diet, allergens named in those ingredients
  const V = 'Vegetarian', N = 'Non-vegetarian';
  const extra = [
    ['Paneer Paratha', 'breads', 6, 'breakfast', 'parathas', 'Griddled flatbread filled with spiced paneer.', ['Paratha', 'Paneer', 'Coriander'], V, ['milk', 'wheat']],
    ['Puri Bhaji', 'breads', 10, 'breakfast', 'parathas', 'Puffed fried bread with a soft potato curry.', ['Puri', 'Potatoes', 'Turmeric'], V, ['wheat']],
    ['Masala Omelette', 'appetizers', 8, 'breakfast', 'eggs', 'Folded eggs with onion, green chili and coriander.', ['Eggs', 'Onion', 'Green chili', 'Coriander'], N, ['eggs']],
    ['Egg Bhurji & Pav', 'appetizers', 10, 'breakfast', 'eggs', 'Spiced scrambled eggs with toasted rolls.', ['Eggs', 'Tomato', 'Onion', 'Bread rolls'], N, ['eggs', 'wheat']],
    ['Masala Dosa', 'appetizers', 12, 'breakfast', 'light-plates', 'Crisp rice and lentil crepe around spiced potatoes.', ['Rice', 'Lentils', 'Potatoes', 'Mustard seeds'], V, []],
    ['Idli Sambar', 'appetizers', 9, 'breakfast', 'light-plates', 'Steamed rice cakes with lentil and vegetable stew.', ['Rice', 'Lentils', 'Mixed vegetables'], V, []],
    ['Vegetable Poha', 'appetizers', 8, 'breakfast', 'light-plates', 'Flattened rice with peas, turmeric and lemon.', ['Flattened rice', 'Green peas', 'Onion', 'Lemon'], V, []],
    ['Royal Vegetarian Thali', 'veg', 22, 'dinner', 'thalis', 'Paneer, dal, seasonal vegetable, rice, naan and a sweet on one plate.', ['Paneer', 'Lentils', 'Mixed vegetables', 'Basmati rice', 'Naan'], V, ['milk', 'wheat']],
    ['Royal Tandoori Thali', 'tandoor', 27, 'dinner', 'thalis', 'Chicken tikka, seekh kebab, dal, rice, naan and raita on one plate.', ['Chicken', 'Minced meat', 'Lentils', 'Basmati rice', 'Naan', 'Yogurt'], N, ['milk', 'wheat']],
    ['Laal Maas', 'curries', 19, 'dinner', 'dinner-curries', 'Rajasthani lamb in a hot red chili gravy.', ['Lamb', 'Red chili', 'Yogurt', 'Garlic'], N, ['milk']],
    ['Kadhai Paneer', 'veg', 15, 'dinner', 'dinner-curries', 'Paneer and peppers tossed with crushed coriander.', ['Paneer', 'Peppers', 'Tomato', 'Coriander'], V, ['milk']],
    ['Peshawari Naan', 'breads', 5, 'dinner', 'breads-rice', 'Naan filled with coconut, raisins and almonds.', ['Naan', 'Coconut', 'Raisins', 'Almonds'], V, ['wheat', 'almonds']],
    ['Shahi Tukda', 'desserts', 7, 'dinner', 'dinner-desserts', 'Fried bread in saffron milk with pistachios.', ['Bread', 'Milk', 'Saffron', 'Pistachios'], V, ['milk', 'wheat', 'pistachios']]
  ];
  const slug = name => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  const stops = data.dayPlan.stops;
  const stopOf = id => stops.find(stop => stop.id === id);
  // Where the new groups go, and what each one is called.
  stopOf('breakfast').groups.splice(1, 0, { id: 'eggs', name: 'Eggs', dishIds: [] }, { id: 'light-plates', name: 'Dosa, idli & poha', dishIds: [] });
  stopOf('breakfast').groups[0].name = 'Parathas & puri';
  stopOf('breakfast').copy = 'Stuffed parathas, eggs, dosa and chai. Richmond Hill opens at 11:30 AM.';
  stopOf('dinner').groups.unshift({ id: 'thalis', name: 'Royal thalis', dishIds: [] });
  stopOf('dinner').copy = 'Thalis and tandoori platters to share, Punjabi curries and warm naan in the dining room.';
  for (const [name, category, price, meal, group, description, ingredients, diet, named] of extra) {
    const id = slug(name);
    data.dishes.push({
      id, category, name, price: price * 100, image: data.categories[category][1], dishPhoto: false, samplePhoto: undefined,
      description, ingredients, nutrition: null, allergens: null, menuAllergens: named, allergenNote: '',
      dietary: [diet], featured: -1, sample: true, meal
    });
    stopOf(meal).groups.find(item => item.id === group).dishIds.push(id);
  }

  /* ---------- Nutrition and heat ---------- */
  // Per serving: protein g, carbs g, fat g, fiber g, sodium mg, heat (0 none, 1 mild, 2 medium, 3 hot). Calories follow from the first three.
  const values = {
    'vegetable-samosa-2': [7, 44, 18, 5, 520, 1], 'vegetable-pakora': [9, 36, 20, 6, 610, 2], 'paneer-pakora': [17, 28, 26, 3, 640, 1], 'gobi-manchurian': [8, 46, 19, 6, 980, 2],
    'aloo-tikki': [5, 38, 13, 4, 480, 1], 'masala-fries': [5, 48, 19, 5, 690, 2], 'crispy-chicken-wings-6': [38, 14, 34, 1, 1120, 2], 'amritsari-fish-fry': [32, 22, 20, 2, 820, 2],
    'tawa-fish': [36, 6, 16, 1, 740, 2], 'punjabi-chole-bhature': [20, 92, 30, 14, 1080, 2], 'masala-omelette': [19, 6, 18, 1, 540, 2], 'egg-bhurji-pav': [23, 42, 22, 4, 780, 2],
    'masala-dosa': [10, 64, 14, 6, 760, 1], 'idli-sambar': [12, 58, 5, 7, 690, 1], 'vegetable-poha': [7, 52, 9, 5, 520, 1],
    'pani-puri': [8, 48, 10, 7, 620, 2], 'aloo-tikki-chaat': [11, 56, 15, 8, 760, 2], 'papri-chaat': [10, 50, 16, 6, 720, 1], 'samosa-chaat': [12, 60, 19, 8, 810, 2], 'dahi-bhalla': [13, 42, 10, 6, 560, 1],
    'tandoori-chicken': [46, 7, 16, 1, 940, 2], 'chicken-tikka': [42, 6, 11, 1, 860, 2], 'chicken-malai': [40, 5, 22, 0, 780, 1], 'seekh-kebab': [34, 6, 24, 2, 920, 2], 'malai-soy-chaap': [28, 18, 20, 5, 740, 1],
    'fish-tikka': [38, 5, 12, 1, 760, 2], 'salmon-tikka': [38, 4, 22, 1, 680, 1], 'tandoori-shrimp': [34, 6, 8, 1, 890, 2], 'mixed-grill': [62, 9, 30, 2, 1480, 2], 'lamb-chops-5': [52, 5, 40, 1, 980, 2],
    'royal-tandoori-thali': [58, 88, 32, 10, 1620, 2], 'butter-chicken': [36, 14, 28, 3, 960, 1], 'laal-maas': [38, 11, 26, 3, 1020, 3],
    'malai-kofta': [15, 26, 32, 4, 880, 1], 'chana-masala': [14, 46, 12, 13, 780, 2], 'dal-makhani': [16, 38, 18, 12, 820, 1], 'dal-tadka': [15, 40, 9, 12, 740, 1], 'aloo-gobi': [6, 34, 12, 8, 690, 2],
    'punjabi-kadhi': [11, 28, 16, 4, 720, 1], 'baingan-bharta': [5, 22, 14, 9, 680, 2], 'saag-paneer': [20, 14, 26, 6, 860, 1], 'paneer-tikka-masala': [21, 18, 29, 4, 940, 2], 'paneer-makhani': [20, 18, 31, 3, 920, 1],
    'kadhai-paneer': [21, 16, 25, 5, 880, 2], 'royal-vegetarian-thali': [32, 112, 34, 16, 1480, 1],
    'veg-biryani': [12, 78, 14, 7, 860, 2], 'chicken-biryani': [36, 76, 18, 4, 1040, 2], 'lamb-biryani': [34, 76, 24, 4, 1060, 2], 'goat-biryani': [36, 76, 20, 4, 1060, 2], 'shrimp-biryani': [30, 76, 13, 4, 1090, 2],
    'chicken-fried-rice': [30, 74, 16, 3, 1180, 1], 'chili-paneer': [20, 24, 27, 4, 1080, 3], 'chili-mushroom': [8, 28, 14, 5, 990, 3], 'chili-chicken': [36, 22, 18, 3, 1160, 3], 'chili-fish': [32, 24, 16, 3, 1110, 3],
    'chili-shrimp': [29, 22, 12, 3, 1190, 3], 'veg-hakka-noodles': [12, 72, 13, 6, 1090, 1], 'vegetable-soup': [4, 16, 3, 4, 620, 1], 'tomato-soup': [4, 20, 8, 3, 680, 1], 'chicken-soup': [15, 10, 5, 1, 740, 1],
    'butter-naan': [8, 46, 9, 2, 420, 0], 'garlic-naan': [9, 48, 8, 2, 460, 0], 'keema-naan': [18, 48, 14, 3, 620, 2], 'onion-kulcha': [8, 50, 9, 3, 480, 1], roti: [5, 28, 2, 4, 190, 0],
    'aloo-paratha': [7, 46, 11, 5, 440, 1], 'gobhi-paratha': [7, 42, 11, 6, 430, 1], 'paneer-paratha': [14, 42, 15, 4, 490, 1], 'puri-bhaji': [10, 66, 21, 7, 720, 1], 'peshawari-naan': [10, 60, 14, 4, 380, 0],
    'gulab-jamun-2': [6, 48, 12, 1, 120, 0], 'ras-malai-2': [10, 34, 12, 0, 140, 0], kheer: [7, 40, 9, 1, 110, 0], 'gajar-halwa': [6, 42, 14, 4, 130, 0], 'shahi-tukda': [8, 46, 18, 1, 190, 0],
    'masala-chai': [4, 14, 4, 0, 60, 0], 'mango-lassi': [7, 38, 5, 1, 90, 0], 'salt-lassi': [8, 11, 5, 0, 420, 0], 'soft-drinks': [0, 39, 0, 0, 45, 0], 'fresh-lime-soda': [0, 22, 0, 0, 180, 0], 'club-soda-1-l': [0, 0, 0, 0, 75, 0]
  };
  // Curries share a sauce, so each is its meat or fish plus its style.
  const meats = { chicken: [34, 2, 8, 0, 320], lamb: [34, 1, 16, 0, 340], goat: [36, 1, 11, 0, 340], fish: [31, 1, 7, 0, 330], shrimp: [27, 2, 4, 0, 420] };
  const styles = { masala: [2, 11, 9, 3, 520, 2], korma: [4, 12, 19, 2, 500, 1], saag: [5, 10, 10, 6, 520, 1], vindaloo: [2, 14, 8, 3, 620, 3], 'rogan-josh': [2, 8, 10, 2, 560, 2], 'tikka-masala': [3, 12, 15, 3, 580, 2], curry: [2, 10, 8, 2, 540, 2] };
  for (const [meat, base] of Object.entries(meats)) for (const [style, sauce] of Object.entries(styles)) {
    values[`${meat}-${style}`] ||= sauce.map((amount, i) => amount + (base[i] || 0));
  }
  for (const dish of data.dishes) {
    const row = values[dish.id];
    if (!row || dish.nutrition) continue; // the kitchen's own values always win
    const [protein, carbs, fat, fiber, sodium, heat] = row;
    dish.nutrition = {
      Calories: String(Math.round((protein * 4 + carbs * 4 + fat * 9) / 10) * 10),
      Protein: protein + ' g', Carbs: carbs + ' g', Fat: fat + ' g', Fiber: fiber + ' g', Sodium: sodium.toLocaleString('en-US') + ' mg'
    };
    dish.sampleNutrition = true;
    dish.heat = heat;
  }
})();
