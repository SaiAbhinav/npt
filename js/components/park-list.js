/**
 * Park list — the List view: one panorama row per park, a wide photo strip
 * that fades into the page, with its region and states, name, year
 * established and a "✓ Visited" / "Not yet" pill. Parks that don't match the
 * current filter are hidden. Clicking a row opens the park dialog.
 */
(function (NPT) {
  'use strict';

  function create(listEl, parks, { onSelect }) {
    const rows = new Map(); // id → { li, button }

    const frag = document.createDocumentFragment();
    parks.forEach((park) => {
      const li = document.createElement('li');
      li.className = 'park-row';
      li.classList.toggle('is-visited', park.visited);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'park-row__btn';
      button.dataset.id = park.id;
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label',
        `${park.name} National Park, ${NPT.utils.formatList(park.states)}, established ${park.established}${park.visited ? ', visited' : ''}`);

      const codes = park.codes.length ? park.codes.join(' · ') : park.states.join(' · ');
      button.innerHTML =
        '<span class="park-row__photo" aria-hidden="true"></span>' +
        '<span class="park-row__fade" aria-hidden="true"></span>' +
        '<span class="park-row__main" aria-hidden="true"><span class="park-row__region"></span><span class="park-row__name"></span></span>' +
        `<span class="park-row__year" aria-hidden="true"><small>Est.</small>${park.established}</span>` +
        `<span class="park-row__status" aria-hidden="true">${park.visited ? '✓ Visited' : 'Not yet'}</span>`;
      button.querySelector('.park-row__photo').style.backgroundImage =
        `url("${park.thumb}"), url("${NPT.data.placeholder}")`;
      button.querySelector('.park-row__region').textContent = `${park.region} · ${codes}`;
      button.querySelector('.park-row__name').textContent = park.name;

      li.append(button);
      frag.append(li);
      rows.set(park.id, { li, button });
    });
    listEl.append(frag);

    listEl.addEventListener('click', (event) => {
      const button = event.target.closest('.park-row__btn');
      if (button) onSelect(button.dataset.id);
    });

    return {
      applyFilter(matchIds) {
        rows.forEach(({ li }, id) => { li.hidden = matchIds !== null && !matchIds.has(id); });
      },
      focusItem(id) { rows.get(id)?.button.focus(); },
      has: (id) => rows.has(id),
    };
  }

  NPT.ParkList = Object.freeze({ create });
})(window.NPT = window.NPT || {});
