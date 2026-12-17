/* Whatever is added travels to the bag: a round photo of the dish leaves its place on the page, curves up and
   drops into the carry-out bag, which gives a small bounce. It only watches the bag, so every add button on the
   page gets it, MenuAssist included. Nothing moves when motion is off. Styles are in palace-menu.css. */
(() => {
  const R = window.Restaurant, root = document.documentElement;
  if (!R || !Element.prototype.animate) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => calm.matches || root.dataset.motion === 'off' || document.hidden;
  const amounts = () => new Map(R.bag.map(line => [line.key, line.quantity]));
  const DISH = '.bk-dish-card,.bk-info,.mn-dish,.chat-item,#signature'; // the photo here is the dish itself
  const CARD = '.bk-dish-card,.bk-info,.mn-dish,.chat-item,.rp-dialog,article,figure,li,section';
  let seen = amounts(), from = null, flying = 0, calling = 0, goal = null;

  const seenOnScreen = box => box.width > 8 && box.height > 8 && box.bottom > 0 && box.top < innerHeight && box.right > 0 && box.left < innerWidth;
  // Where the dish leaves from: its photo if that is in view, or else the button itself.
  function startAt(button) {
    const talk = button.closest('.chat') && !button.closest('.chat-item'); // a reply in the chat has no photo of its own
    const photos = talk ? [] : button.closest('#signature') ? document.querySelectorAll('.plate.is-on img') : button.closest(CARD)?.querySelectorAll('img') || [];
    const photo = [...photos].find(image => seenOnScreen(image.getBoundingClientRect()));
    const box = (photo || button).getBoundingClientRect();
    const size = photo ? Math.max(56, Math.min(box.width, box.height, 136)) : 64;
    return { at: performance.now(), x: box.left + box.width / 2, y: box.top + box.height / 2, size, src: photo && button.closest(DISH) ? photo.currentSrc || photo.src : '' };
  }
  document.addEventListener('click', event => {
    const button = event.target.closest?.('button,a,[role="button"]');
    // Changing a quantity inside the bag or the bill is not a new dish.
    from = button && !button.matches('[data-oa-step],[data-q]') ? startAt(button) : null;
  }, true);
  document.addEventListener('submit', event => { from = startAt(event.target); }, true); // typed to MenuAssist

  const bagNow = () => [...document.querySelectorAll(root.classList.contains('book-open') ? '#bookBag' : '.bag')].find(bag => bag.offsetWidth);
  // The header hides while the page is read. It comes back for a moment to take the dish.
  // It is measured where it will stand, then left to slide there.
  function aim() {
    clearTimeout(calling);
    if (goal?.bag.isConnected) return goal;
    const header = root.classList.contains('book-open') ? null : document.querySelector('.hdr');
    const was = root.classList.contains('bag-calling');
    if (header) header.style.transition = 'none';
    root.classList.add('bag-calling');
    const bag = bagNow(), box = bag && (bag.querySelector('.ico') || bag).getBoundingClientRect();
    if (header) {
      if (!was) { root.classList.remove('bag-calling'); void header.offsetWidth; }
      header.style.transition = '';
      root.classList.add('bag-calling');
    }
    goal = box?.width ? { bag, box } : null;
    if (!goal) rest();
    return goal;
  }
  function rest() { goal = null; root.classList.remove('bag-calling'); }
  function catchIt(bag) {
    bag.classList.remove('is-fed');
    void bag.offsetWidth;
    bag.classList.add('is-fed');
  }
  function fly(src, start, wait) {
    const to = aim();
    if (!to) return;
    const { bag, box } = to;
    const plate = document.createElement('div'), face = document.createElement('span'), photo = new Image();
    plate.className = 'to-bag';
    plate.setAttribute('aria-hidden', 'true');
    photo.src = src;
    photo.alt = '';
    face.append(photo);
    plate.append(face);
    plate.style.cssText = `left:${start.x - start.size / 2}px;top:${start.y - start.size / 2}px;width:${start.size}px;height:${start.size}px`;
    if ('showPopover' in plate) plate.popover = 'manual'; // above an open window too
    document.body.append(plate);
    try { plate.showPopover?.(); } catch { /* It still flies, at the ordinary depth. */ }
    const x = box.left + box.width / 2 - start.x, y = box.top + box.height * .45 - start.y;
    const lift = -Math.min(64, Math.max(0, start.y - start.size / 2 - 8)), time = 720 + Math.min(360, Math.hypot(x, y) * .28);
    const timing = { duration: time, delay: wait, fill: 'both' };
    flying++;
    plate.animate([{ transform: 'none', easing: 'cubic-bezier(.5,0,.6,1)' }, { transform: `translate3d(${x}px,0,0)` }], timing);
    const drop = face.animate([
      { transform: 'none', opacity: 1, easing: 'cubic-bezier(.2,.7,.4,1)' },
      { transform: `translate3d(0,${lift}px,0) scale(1.04) rotate(-8deg)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.5,.05,.6,.95)' },
      { transform: `translate3d(0,${y}px,0) scale(${Math.max(.1, 20 / start.size)}) rotate(38deg)`, opacity: 1, offset: .96 },
      { transform: `translate3d(0,${y + 6}px,0) scale(.06) rotate(40deg)`, opacity: 0 }
    ], timing);
    const land = () => {
      plate.remove();
      flying--;
      catchIt(bag);
      if (!flying) { clearTimeout(calling); goal = null; calling = setTimeout(rest, 1100); }
    };
    drop.finished.then(land, land);
  }

  // A drink without a photo of its own would show the dining room, so it makes no flight in a group.
  function photoOf(line) {
    const dish = line.dishId && R.menuFor().find(item => item.id === line.dishId);
    const name = line.feastId || dish?.dishPhoto ? line.image : dish?.samplePhoto || (dish?.category === 'bar' ? '' : line.image);
    return name ? `resimages/${name}.webp` : '';
  }
  let queue = 0;
  document.addEventListener('restaurant:bag', () => {
    const now = amounts(), added = R.bag.filter(line => line.quantity > (seen.get(line.key) || 0));
    seen = now;
    if (!added.length || still()) return;
    const typed = from && performance.now() - from.at < 4000 ? from : null;
    if (!typed || document.querySelector('#bagDrawer[open]')) return;
    for (const line of added) {
      if (queue > 3) break; // a big table sends four plates, not twelve
      const src = !queue && added.length === 1 && typed.src || photoOf(line);
      if (src) fly(src, typed, queue++ * 130);
    }
    setTimeout(() => { queue = 0; }, 0);
  });
})();
