(() => {
  const R = window.Restaurant;
  const original = window.RestaurantData;
  const form = document.querySelector('#configEditor');
  const select = document.querySelector('#adminModule');
  const editor = document.querySelector('#adminJson');
  const feedback = document.querySelector('#configStatus');
  const help = document.querySelector('#moduleHelp');
  const modules = {
    Profile: [['name','logo','description','story','social','site','officialMenu','drinks','reviewsUrl','careers','newsletterUrl','chatbotUrl','serviceChatUrls'], 'Update the public restaurant identity and links. Use serviceChatUrls for HTTPS AI chat links keyed by catering, banquets, ballroom, or decor.'],
    Locations: [['branches','ordering'], 'Use stable location IDs, IANA time zones, and seven arrays of business hours starting Sunday. Set whatsapp to the location’s public WhatsApp number and giftCardUrl to its official gift card checkout. Set ordering.delivery or ordering.pickup to an object with enabled and any provider URL. Use branch serviceHours for service schedules and paused or pausedUntil for temporary closures.'],
    'Website builder': [['sections','excludedSections','detailStyle','autoRotateHero','style'], 'Change the homepage section order or add IDs to excludedSections. Detail styles include center, right, left, sheet and full.'],
    Menu: [['categories','dishes','dayPlan'], 'Edit dayPlan for breakfast, lunch, or dinner. Each group has an id, a name, and dishIds. Use offerIds to link combos from Marketing. Prices and modifiers are in minor currency units. For example, 1600 is $16 for a USD location. Use null for missing price, nutrition or allergen data.'],
    Marketing: [['announcements','events','offers','themes','manualTheme'], 'Use branch-local YYYY-MM-DDTHH:mm values for start and end. An enabled manualTheme takes precedence over scheduled themes.'],
    Catering: [['catering'], 'Edit occasions and published package details. Only attach prices, minimums or dietary claims provided by the restaurant.'],
    'Banquets and services': [['venues'], 'Edit venue capacities, images, amenities, and packages. Set branchId to limit a venue to one branch.'],
    'Other content': [['chefs','jobs','app'], 'Assign jobs with branchId, or omit it for all locations. Use title, department, type, description, pay, and url for each listing. Set careersUrl in Locations for a separate hiring site. The app badges use app.appleUrl and app.androidUrl.']
  };
  const sectionIds = ['signature','rooms','upcoming','plan-events','palace-gallery','reviews','about','restaurant-services'];
  const clone = value => JSON.parse(JSON.stringify(value));
  let draft = { ...clone(original), ...R.read('draft', {}) };
  for (const key of ['sections', 'excludedSections']) {
    if (Array.isArray(draft[key])) draft[key] = draft[key].filter(section => section !== 'day-at-palace');
  }
  function showModule() {
    const [keys, instructions] = modules[select.value];
    editor.value = JSON.stringify(Object.fromEntries(keys.map(key => [key,draft[key] ?? null])),null,2);
    help.textContent = instructions;
    feedback.textContent = '';
  }
  for (const module of Object.keys(modules)) select.add(new Option(module));
  select.addEventListener('change',showModule);
  const id = value => typeof value === 'string' && /^[a-z0-9-]+$/.test(value);
  const ids = values => Array.isArray(values) && values.every(id);
  function validMealGroups(groups) {
    if (!Array.isArray(groups) || groups.some(group => !id(group?.id) ||
      typeof group.name !== 'string' || !group.name.trim() || !ids(group.dishIds))) return false;
    const dishes = groups.flatMap(group => group.dishIds);
    return new Set(groups.map(group => group.id)).size === groups.length && new Set(dishes).size === dishes.length;
  }
  const asset = value => typeof value === 'string' && /^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+$/i.test(value);
  const time = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
  function validIntervals(list) {
    return Array.isArray(list) && list.every(pair => Array.isArray(pair) && pair.length === 2 &&
      time.test(pair[0]) && (time.test(pair[1]) || pair[1] === '24:00') && pair[0] !== pair[1]);
  }
  function validate(config) {
    if (typeof config.name !== 'string' || !config.name.trim()) return 'Enter a restaurant name.';
    if (!Array.isArray(config.branches) || !config.branches.some(branch=>branch?.active !== false)) return 'Keep at least one active location.';
    const validUrl = value => {
      if (value == null) return true;
      try { return ['https:', 'http:'].includes(new URL(value).protocol); } catch { return false; }
    };
    const validOrdering = value => value == null || typeof value === 'object' && !Array.isArray(value) &&
      ['enabled','paused','allowScheduled'].every(key => value[key] == null || typeof value[key] === 'boolean') &&
      (value.pausedUntil == null || typeof value.pausedUntil === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(value.pausedUntil) && Number.isFinite(Date.parse(value.pausedUntil))) &&
      (value.postalCodes == null || Array.isArray(value.postalCodes) && value.postalCodes.every(code => typeof code === 'string' && code.trim())) &&
      validUrl(value.url);
    const validModes = value => validOrdering(value) && ['delivery','pickup'].every(mode => validOrdering(value?.[mode]));
    if (config.chatbotUrl != null && (!validUrl(config.chatbotUrl) || new URL(config.chatbotUrl).protocol !== 'https:')) return 'Use an HTTPS link for the chatbot.';
    const serviceChats = config.serviceChatUrls;
    if (serviceChats != null && (typeof serviceChats !== 'object' || Array.isArray(serviceChats) ||
        Object.entries(serviceChats).some(([key, url]) => !['catering', 'banquets', 'ballroom', 'decor'].includes(key) ||
          typeof url !== 'string' || !validUrl(url) || new URL(url).protocol !== 'https:'))) return 'Use HTTPS chat links keyed by catering, banquets, ballroom, or decor.';
    const dayPlan = config.dayPlan;
    if (dayPlan != null && (!id(dayPlan.branchId) || !Array.isArray(dayPlan.stops) ||
        new Set(dayPlan.stops.map(stop => stop?.id)).size !== dayPlan.stops.length ||
        dayPlan.stops.some(stop => !id(stop?.id) || !id(stop.image) ||
          typeof stop.title !== 'string' || !stop.title.trim() ||
          (stop.copy != null && typeof stop.copy !== 'string') ||
          (stop.dishes != null && !ids(stop.dishes)) ||
          (stop.groups != null && !validMealGroups(stop.groups)) ||
          (stop.offerIds != null && !ids(stop.offerIds))))) return 'Use a branch ID and unique meal stops with titles and images. Each meal requires unique category IDs and can list each dish once.';
    if (!validModes(config.ordering)) return 'Use valid ordering settings, provider URLs, and dated pauses with a timezone.';
    const known = new Set();
    for (const branch of config.branches) {
      if (!id(branch?.id) || known.has(branch.id) || !branch.name || !branch.timeZone) return 'Locations need unique IDs, names and time zones.';
      known.add(branch.id);
      try { new Intl.NumberFormat(branch.locale || 'en-US',{style:'currency',currency:branch.currency || 'USD'}); new Intl.DateTimeFormat('en-US',{timeZone:branch.timeZone}); }
      catch { return 'Use valid currencies, locales and IANA time zones.'; }
      if (branch.hours != null && (!Array.isArray(branch.hours) || branch.hours.length !== 7 || !branch.hours.every(validIntervals))) return 'Weekly hours must contain seven valid interval arrays.';
      if (!Object.entries(branch.specialHours || {}).every(([day,hours])=>/^\d{4}-\d{2}-\d{2}$/.test(day) && validIntervals(hours))) return 'Special hours require dates and valid interval arrays.';
      if (branch.phone && !/^\+[1-9]\d{6,14}$/.test(branch.phone)) return 'Use international phone format, such as +17188461800.';
      if (branch.whatsapp != null && !R.whatsappUrl(branch)) return 'Use the public WhatsApp number with its country code.';
      if (branch.giftCardUrl != null && !R.giftCardUrl(branch)) return 'Use an HTTPS link for gift card checkout.';
      if (!validModes(branch.ordering) || ![branch.orderUrl,branch.accountUrl,branch.trackingUrl,branch.careersUrl].every(validUrl)) return 'The location has invalid ordering settings or provider URLs.';
      if (branch.trackingEnabled != null && typeof branch.trackingEnabled !== 'boolean') return 'Set trackingEnabled to true or false.';
      for (const service of Object.values(branch.serviceHours || {})) {
        if (service?.hours != null && (!Array.isArray(service.hours) || service.hours.length !== 7 || !service.hours.every(validIntervals))) return 'Service hours must contain seven valid interval arrays.';
        if (!Object.entries(service?.specialHours || {}).every(([day,hours])=>/^\d{4}-\d{2}-\d{2}$/.test(day) && validIntervals(hours))) return 'Special service hours require dates and valid interval arrays.';
      }
    }
    if (!config.categories || Object.entries(config.categories).some(([key, entry])=>!id(key) || !Array.isArray(entry) || typeof entry[0] !== 'string' || !asset(entry[1]))) return 'Menu categories require an ID, a label and a relative image path.';
    const dishIds = new Set();
    if (!Array.isArray(config.dishes)) return 'Dishes must be an array.';
    for (const dish of config.dishes) {
      if (!id(dish?.id) || dishIds.has(dish.id) || !dish.name || !Object.hasOwn(config.categories,dish.category) || !asset(dish.image)) return 'Each dish needs a unique ID, name, valid category and relative image path.';
      if (dish.price != null && (!Number.isInteger(dish.price) || dish.price < 0)) return 'Use nonnegative whole minor units for prices, or null.';
      if (dish.modifiers && (!Array.isArray(dish.modifiers) || dish.modifiers.some(option=>!id(option?.id) || typeof option.label !== 'string' || !Number.isInteger(option.price) || option.price < 0) || new Set(dish.modifiers.map(option=>option.id)).size !== dish.modifiers.length)) return 'Modifiers need unique IDs, labels and nonnegative integer prices.';
      if (['ingredients','allergens','dietary'].some(field=>dish[field] != null && !Array.isArray(dish[field]))) return 'Ingredients, allergens and dietary tags must be lists or null.';
      dishIds.add(dish.id);
    }
    if (!Array.isArray(config.sections) || !Array.isArray(config.excludedSections) ||
      [...config.sections,...config.excludedSections].some(section=>!sectionIds.includes(section))) return 'Use the existing homepage section IDs.';
    if (['announcements','events','offers','themes','venues','chefs','jobs','social'].some(key=>!Array.isArray(config[key]))) return 'Content collections must be arrays.';
    if (config.jobs.some(job => typeof job?.title !== 'string' || !job.title.trim() || (job.branchId && !known.has(job.branchId)))) return 'Job listings need a title and a valid branchId when a location is specified.';
    if (config.events.some(event=>typeof event?.title !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(event.date) || Number.isNaN(Date.parse(event.date)))) return 'Events require a title and valid date.';
    if (config.venues.some(venue=>!id(venue?.id) || typeof venue.name !== 'string' || !Array.isArray(venue.amenities))) return 'Venues need an ID, name and a list of amenities.';
    if (!config.catering || !Array.isArray(config.catering.packages)) return 'Catering requires a packages array.';
    return '';
  }
  function save() {
    R.write('draft',draft);
    return Boolean(R.read('draft',null));
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const values = JSON.parse(editor.value);
      if (!values || Array.isArray(values) || typeof values !== 'object') throw new Error('Enter a JSON object.');
      const [keys] = modules[select.value];
      const next = { ...draft };
      for (const key of keys) if (Object.hasOwn(values,key)) next[key] = values[key];
      const error = validate(next);
      if (error) throw new Error(error);
      draft = next;
      feedback.textContent = save() ? 'Draft saved in this browser.' : 'Browser storage is unavailable. You can still export the draft.';
    } catch (error) { feedback.textContent = error.message; }
  });
  document.querySelector('#addSample').addEventListener('click', () => {
    if (draft.branches.some(branch=>branch.id==='sample-branch')) { feedback.textContent = 'The sample location already exists in this draft.'; return; }
    draft.branches.push({
      id:'sample-branch', name:'Sample location · demo only', city:'Dallas', state:'TX', postalCode:'75201', country:'United States',
      countryCode:'US', locale:'en-US', currency:'USD', timeZone:'America/Chicago',
      hours:Array.from({length:7},()=>[['11:00','14:00'],['17:00','21:00']]), specialHours:{'2026-12-25':[]},
      menuOverrides:{'tandoori-chicken':{price:1800},'pani-puri':{available:false}}, services:['Demo location']
    });
    save();
    select.value='Locations';
    showModule();
    feedback.textContent='Sample location added to the local preview.';
  });
  document.querySelector('#resetConfig').addEventListener('click', () => {
    if (!confirm('Reset this browser’s local configuration draft?')) return;
    draft=clone(original);
    R.write('draft',null);
    showModule();
    feedback.textContent='Local draft reset.';
  });
  document.querySelector('#exportConfig').addEventListener('click', () => {
    const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)], {type:'application/json'}));
    const download=document.createElement('a');
    download.href=url; download.download=original.id+'-draft.json'; download.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
  showModule();
})();
