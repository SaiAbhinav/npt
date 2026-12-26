/**
 * Rail — the icon rail on the left. Collapsed it shows the view icons; the
 * toggle (or the Regions icon) expands it to show labels and every region
 * with its progress. Clicking a region searches for it; clicking it again
 * clears the search. The open/closed state isn't saved anywhere.
 */
(function (NPT) {
  'use strict';

  /**
   * @param {HTMLElement} rail
   * @param {{ parks: Array, regions: string[], onRegion: (name: string) => void }} options
   */
  function create(rail, { parks, regions, onRegion }) {
    const app = rail.closest('.app');
    const list = rail.querySelector('#regions');
    const toggle = rail.querySelector('[data-rail="toggle"]');
    const toggleText = toggle.querySelector('.rail__text');
    const buttons = new Map(); // region name → button

    regions.forEach((name) => {
      const inRegion = parks.filter((p) => p.region === name);
      if (!inRegion.length) return;
      const done = inRegion.filter((p) => p.visited).length;
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'region';
      button.classList.toggle('is-done', done === inRegion.length);
      button.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-label', `${name}: ${done} of ${inRegion.length} visited`);
      button.innerHTML =
        '<span class="region__name" aria-hidden="true"></span>' +
        `<span class="region__count" aria-hidden="true">${done}/${inRegion.length}</span>` +
        `<span class="region__bar" aria-hidden="true"><i style="width:${(done / inRegion.length) * 100}%"></i></span>`;
      button.firstChild.textContent = name;
      button.addEventListener('click', () => onRegion(button.getAttribute('aria-pressed') === 'true' ? '' : name));
      li.append(button);
      list.append(li);
      buttons.set(name.toLowerCase(), button);
    });

    function setOpen(open) {
      app.classList.toggle('rail-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Collapse the sidebar' : 'Expand the sidebar');
      toggleText.textContent = open ? 'Collapse' : 'Expand';
    }

    toggle.addEventListener('click', () => setOpen(!app.classList.contains('rail-open')));
    rail.querySelector('[data-rail="open"]').addEventListener('click', () => {
      setOpen(true);
      list.querySelector('button')?.focus();
    });
    setOpen(false);

    return {
      /** Mark the region matching the current search, if any. */
      setQuery(query) {
        const key = query.trim().toLowerCase();
        buttons.forEach((button, name) => button.setAttribute('aria-pressed', String(name === key)));
      },
    };
  }

  NPT.Rail = Object.freeze({ create });
})(window.NPT = window.NPT || {});
