/**
 * Atlas — the Map view: every park on one map of the U.S., with Alaska,
 * Hawaii and the territories in their usual insets. Two ways to show parks:
 *
 *   Photos  a round photo at each park's real location. Where parks crowd
 *           together the photos are nudged apart, with a thin line back to
 *           the true spot. Visited parks are larger with a red ring. Photos
 *           grow as you zoom in, and names appear once there's room.
 *   Pins    each park's boundary and a pin at its real location: filled for
 *           visited parks, an open ring for the rest.
 *
 * Parks outside the current filter fade. Searching zooms to the matching
 * parks. Zoom and pan come from NPT.Viewport.
 */
(function (NPT) {
  'use strict';

  const LABEL_LIMIT = 10;    // label every match when a search finds this many or fewer
  const LABEL_ZOOM = 4;      // ...or when zoomed in at least this far (pins)
  const PHOTO_MIN = 12;      // px; smallest photo (phones, zoomed out)
  const PHOTO_MAX = 120;     // px; photos stop growing past this when zoomed far in
  const VISITED_SCALE = 1.3; // visited photos are this much larger
  const NAME_MIN = 52;       // px; below this photos show names only on hover
  const GAP = 0.3;           // space between nudged-apart photos, as a share of the radius
  const GAP_NAMED = 1;       // ...and once names show under the photos

  /** Photo diameter in px for a zoom: grows gently as you zoom in. */
  function photoSize(pxPerUnit, zoom) {
    return Math.min(PHOTO_MAX, Math.max(PHOTO_MIN, 17 * Math.sqrt(pxPerUnit) * zoom ** 0.35));
  }

  /**
   * Nudge overlapping circles apart (in map units), each pulled gently back
   * toward its park. Returns id → [x, y].
   */
  function spread(items, radius, gapShare) {
    const list = [...items.values()].map((it) => ({
      id: it.park.id,
      home: it.info.pin,
      p: [...it.info.pin],
      r: radius * (it.park.visited ? VISITED_SCALE : 1),
    }));
    const gap = radius * gapShare;
    // The last steps skip the pull home, so no two photos are left overlapping.
    for (let step = 0; step < 160; step += 1) {
      const settle = step >= 140;
      let moved = false;
      for (let i = 0; i < list.length; i += 1) {
        const a = list[i];
        for (let j = i + 1; j < list.length; j += 1) {
          const b = list[j];
          const dx = b.p[0] - a.p[0];
          const dy = b.p[1] - a.p[1];
          const need = a.r + b.r + gap;
          if (Math.abs(dx) > need || Math.abs(dy) > need) continue;
          const d = Math.hypot(dx, dy) || 0.01;
          if (d >= need) continue;
          const k = (need - d) / 2 / d;
          a.p[0] -= dx * k; a.p[1] -= dy * k;
          b.p[0] += dx * k; b.p[1] += dy * k;
          moved = true;
        }
      }
      if (!moved && step > 10) break;
      if (settle) continue;
      list.forEach((c) => {
        c.p[0] += (c.home[0] - c.p[0]) * 0.02;
        c.p[1] += (c.home[1] - c.p[1]) * 0.02;
      });
    }
    return new Map(list.map((c) => [c.id, c.p]));
  }

  function create(el, parks, { onSelect }) {
    const data = window.NPT_MAP;
    if (!data) {
      el.innerHTML = '<p class="atlas__missing">The map data (js/data/us-map.js) didn’t load.</p>';
      return { applyFilter() {}, activate() {}, focusItem() {}, has: () => false };
    }

    el.setAttribute('role', 'group');
    el.setAttribute('aria-roledescription', 'map');
    el.setAttribute('aria-label', 'Map of all national parks. Use plus and minus to zoom, arrow keys to move, and 0 to reset. Tab to reach each park.');
    el.dataset.mode = 'photos';
    el.innerHTML =
      '<svg class="map-svg" aria-hidden="true" preserveAspectRatio="xMidYMid meet">' +
        '<g class="atlas__states"></g><g class="atlas__areas"></g><g class="atlas__leads"></g>' +
      '</svg>' +
      '<div class="atlas__photos"></div>' +
      '<div class="atlas__pins"></div>' +
      '<fieldset class="map-ui atlas__mode">' +
        '<legend class="visually-hidden">Show parks as</legend>' +
        '<label><input type="radio" name="atlas-mode" value="photos" checked><span>Photos</span></label>' +
        '<label><input type="radio" name="atlas-mode" value="pins"><span>Pins</span></label>' +
      '</fieldset>' +
      '<p class="atlas__legend" aria-hidden="true">' +
        '<span class="atlas__key atlas__key--visited"></span><span data-count="visited"></span>' +
        '<span class="atlas__key"></span><span data-count="left"></span>' +
      '</p>';

    const svg = el.querySelector('svg');
    const statesLayer = svg.querySelector('.atlas__states');
    const areasLayer = svg.querySelector('.atlas__areas');
    const photosLayer = el.querySelector('.atlas__photos');
    const leadsLayer = svg.querySelector('.atlas__leads');
    const pinsLayer = el.querySelector('.atlas__pins');

    Object.keys(data.groups).forEach((g) => NPT.ParkMap.drawStates(statesLayer, data, g));

    const label = (park) => `${park.name} National Park, ${NPT.utils.formatList(park.states)}${park.visited ? ', visited' : ''}`;
    const items = new Map(); // id → { park, info, pin, area, photo }
    parks.forEach((park) => {
      const info = data.parks[park.id];
      if (!info) return;
      const area = NPT.svg('path', { d: info.area, class: `map-area atlas__area${park.visited ? ' is-visited' : ''}` });
      areasLayer.append(area);

      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = 'map-pin atlas__pin';
      pin.classList.toggle('is-visited', park.visited);
      pin.dataset.id = park.id;
      pin.setAttribute('aria-haspopup', 'dialog');
      pin.setAttribute('aria-label', label(park));
      pin.innerHTML = '<span class="map-pin__dot" aria-hidden="true"></span><span class="map-pin__label" aria-hidden="true"></span>';
      pin.lastChild.textContent = park.name;
      pinsLayer.append(pin);

      const photo = document.createElement('button');
      photo.type = 'button';
      photo.className = 'map-photo';
      photo.classList.toggle('is-visited', park.visited);
      photo.dataset.id = park.id;
      photo.setAttribute('aria-haspopup', 'dialog');
      photo.setAttribute('aria-label', label(park));
      photo.innerHTML =
        '<span class="map-photo__img" aria-hidden="true"></span>' +
        '<span class="map-photo__name" aria-hidden="true"></span>';
      photo.firstChild.style.backgroundImage = `url("${park.thumb}"), url("${NPT.data.placeholder}")`;
      photo.lastChild.textContent = park.name;
      photosLayer.append(photo);

      items.set(park.id, { park, info, pin, area, photo });
    });

    // Visited photos sit on top of the rest.
    [...items.values()].filter((it) => it.park.visited).forEach((it) => photosLayer.append(it.photo));

    const visited = parks.filter((p) => p.visited).length;
    el.querySelector('[data-count="visited"]').textContent = `${visited} visited`;
    el.querySelector('[data-count="left"]').textContent = `${parks.length - visited} to go`;

    let labelAll = false;
    const mode = () => el.dataset.mode;

    /* Where each photo sits for a given radius (map units). Cached per size
       step, so zooming doesn't redo the work every frame. */
    let spots = null;
    let spotsKey = '';
    const layouts = new Map();
    function layoutPhotos(radius, named) {
      const step = (Math.round(Math.log(radius) * 12) / 12).toFixed(3);
      const key = `${step}${named ? 'n' : ''}`;
      if (key === spotsKey) return;
      spotsKey = key;
      if (!layouts.has(key)) layouts.set(key, spread(items, Math.exp(Number(step)), named ? GAP_NAMED : GAP));
      spots = layouts.get(key);
      const lines = [];
      items.forEach(({ info }, id) => {
        const [px, py] = info.pin;
        const [x, y] = spots.get(id);
        if (Math.hypot(x - px, y - py) < radius * 0.6) return;
        lines.push(NPT.svg('line', { x1: px, y1: py, x2: x, y2: y, class: 'atlas__lead' }));
        lines.push(NPT.svg('circle', { cx: px, cy: py, r: radius * 0.14, class: 'atlas__lead-dot' }));
      });
      leadsLayer.replaceChildren(...lines);
    }
    const home = [0, 0, data.width, data.height];
    const vp = NPT.Viewport.create(el, {
      maxZoomIn: 14,
      onRender(view) {
        svg.setAttribute('viewBox', view.join(' '));
        if (mode() === 'photos') {
          const k = el.clientWidth / view[2];            // px per map unit
          const size = photoSize(k, data.width / view[2]);
          const named = size * VISITED_SCALE >= NAME_MIN;
          layoutPhotos(size / 2 / k, named);
          photosLayer.style.setProperty('--s', `${size}px`);
          photosLayer.classList.toggle('is-small', !named);
          items.forEach(({ photo }, id) => {
            const [x, y] = spots.get(id);
            photo.style.left = `${((x - view[0]) / view[2]) * 100}%`;
            photo.style.top = `${((y - view[1]) / view[3]) * 100}%`;
            photo.classList.toggle('show-label', labelAll && !photo.classList.contains('is-dimmed'));
          });
        } else {
          const zoomed = data.width / view[2] >= LABEL_ZOOM;
          items.forEach(({ info, pin }) => {
            NPT.placePin(pin, info.pin, view);
            pin.classList.toggle('show-label', (labelAll || zoomed) && !pin.classList.contains('is-dimmed'));
          });
        }
      },
    });
    vp.setLimits({ home, area: home });
    new ResizeObserver(() => vp.redraw()).observe(el);

    el.addEventListener('click', (event) => {
      const target = event.target.closest('.atlas__pin, .map-photo');
      if (target) onSelect(target.dataset.id);
    });

    el.querySelectorAll('input[name="atlas-mode"]').forEach((input) => {
      input.addEventListener('change', () => {
        if (!input.checked) return;
        el.dataset.mode = input.value;
        vp.redraw();
      });
    });

    let matches = null;   // Set of ids, or null when nothing is filtered
    let query = '';
    let needsFit = true;
    const isShown = () => el.offsetParent !== null;

    /** Zoom to the parks a search found; back out when the search clears. */
    function fitToMatches() {
      needsFit = false;
      if (!query || !matches || !matches.size) { vp.reset(isShown() ? 420 : 0); return; }
      let box = [Infinity, Infinity, -Infinity, -Infinity];
      const grow = (x0, y0, x1, y1) => {
        box = [Math.min(box[0], x0), Math.min(box[1], y0), Math.max(box[2], x1), Math.max(box[3], y1)];
      };
      matches.forEach((id) => {
        const item = items.get(id);
        if (!item) return;
        const v = item.info.view;
        grow(v[0], v[1], v[0] + v[2], v[1] + v[3]);
        const [px, py] = item.info.pin;
        grow(px - 14, py - 14, px + 14, py + 14);
      });
      vp.fit(box, { pad: 0.08, minWidth: mode() === 'photos' ? 160 : 110, ms: isShown() ? 480 : 0 });
    }

    return {
      /** @param {Set|null} ids  parks to keep bright; @param {string} q  the search text */
      applyFilter(ids, q = '') {
        const queryChanged = q.trim() !== query;
        matches = ids;
        query = q.trim();
        labelAll = Boolean(query) && ids !== null && ids.size > 0 && ids.size <= LABEL_LIMIT;
        items.forEach(({ pin, area, photo }, id) => {
          const dim = ids !== null && !ids.has(id);
          pin.classList.toggle('is-dimmed', dim);
          area.classList.toggle('is-dimmed', dim);
          photo.classList.toggle('is-dimmed', dim);
        });
        if (queryChanged) needsFit = true;
        if (isShown() && needsFit) fitToMatches();
        else vp.redraw();
      },
      /** Call when the Map view becomes visible. */
      activate() {
        if (!vp.view) vp.reset(0);
        if (needsFit) fitToMatches();
        else vp.redraw();
      },
      focusItem(id) {
        const item = items.get(id);
        (mode() === 'photos' ? item?.photo : item?.pin)?.focus();
      },
      has: (id) => items.has(id),
    };
  }

  NPT.Atlas = Object.freeze({ create });
})(window.NPT = window.NPT || {});
