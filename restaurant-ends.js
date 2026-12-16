/* Top and bottom buttons for every page. See restaurant-ends.css. */
(() => {
  const root = document.documentElement, box = document.createElement('nav');
  box.className = 'ends';
  box.setAttribute('aria-label', 'Move through the page');
  const icon = path => `<svg viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  box.innerHTML = `<button type="button" class="is-off" data-end="top" aria-label="Go to the top of the page" title="Top of the page">${icon('<path d="M6 4.500h12"/><g><path d="M12 20V9"/><path d="m7 13.500 5-5 5 5"/></g>')}</button>
    <button type="button" class="is-off" data-end="foot" aria-label="Go to the bottom of the page" title="Bottom of the page">${icon('<path d="M6 19.500h12"/><g><path d="M12 4v11"/><path d="m7 10.500 5 5 5-5"/></g>')}</button>`;
  document.body.append(box);
  const [top, foot] = box.children;
  const still = () => root.dataset.motion === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0, length = 0, view = 0, heading = '';
  const last = () => Math.max(0, root.scrollHeight - innerHeight);
  function measure() { length = last(); view = innerHeight; mark(); }
  function mark() {
    frame = 0;
    const y = scrollY;
    top.classList.toggle('is-off', y < view * .7);
    foot.classList.toggle('is-off', length < view * .7 || y > length - view * .5);
  }
  const go = end => scrollTo({ top: end === 'top' ? 0 : last(), behavior: still() ? 'instant' : 'smooth' });
  box.addEventListener('click', event => {
    const button = event.target.closest('[data-end]');
    if (button) { heading = button.dataset.end; go(heading); }
  });
  // Photographs load on the way down and make the page longer, so finish the trip if it stopped short
  addEventListener('scrollend', () => {
    if (heading === 'foot' && last() - scrollY > 4) { heading = ''; go('foot'); } else heading = '';
  });
  ['wheel', 'touchstart', 'keydown'].forEach(type => addEventListener(type, () => { heading = ''; }, { passive: true }));
  addEventListener('scroll', () => { frame ||= requestAnimationFrame(mark); }, { passive: true });
  addEventListener('resize', measure);
  if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
  measure();
})();
