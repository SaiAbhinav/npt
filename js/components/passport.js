/**
 * Passport — the Passport view: every park as a full-bleed photo tile with
 * its name and states over a soft shade and the year it was established in a
 * pill. Visited parks get a red "✓ Visited" tag and a red edge. Parks outside the current filter fade. Clicking an entry
 * opens the park dialog.
 */
(function (NPT) {
  'use strict';

  function create(gridEl, parks, { onSelect }) {
    const entries = new Map(); // id → { li, button }

    const frag = document.createDocumentFragment();
    parks.forEach((park) => {
      const li = document.createElement('li');
      li.className = 'pp';
      li.classList.toggle('is-visited', park.visited);

      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pp__btn';
      button.dataset.id = park.id;
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label',
        `${park.name} National Park, ${NPT.utils.formatList(park.states)}, established ${park.established}${park.visited ? ', visited' : ''}`);

      button.innerHTML =
        '<span class="pp__photo" aria-hidden="true"></span>' +
        '<span class="pp__shade" aria-hidden="true"></span>' +
        (park.visited ? '<span class="pp__visited" aria-hidden="true">✓ Visited</span>' : '') +
        `<span class="pp__year" aria-hidden="true">${park.established}</span>` +
        '<span class="pp__text" aria-hidden="true"><span class="pp__name"></span><span class="pp__meta"></span></span>';
      button.querySelector('.pp__photo').style.backgroundImage =
        `url("${park.thumb}"), url("${NPT.data.placeholder}")`;
      button.querySelector('.pp__name').textContent = park.name;
      button.querySelector('.pp__meta').textContent =
        `${park.codes.length ? park.codes.join(' · ') : park.states[0]} · National Park`;

      li.append(button);
      frag.append(li);
      entries.set(park.id, { li, button });
    });
    gridEl.append(frag);

    gridEl.addEventListener('click', (event) => {
      const button = event.target.closest('.pp__btn');
      if (button) onSelect(button.dataset.id);
    });

    return {
      applyFilter(matchIds) {
        entries.forEach(({ li }, id) => li.classList.toggle('is-dimmed', matchIds !== null && !matchIds.has(id)));
      },
      focusItem(id) { entries.get(id)?.button.focus(); },
      has: (id) => entries.has(id),
    };
  }

  NPT.Passport = Object.freeze({ create });
})(window.NPT = window.NPT || {});
