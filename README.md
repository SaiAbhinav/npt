# National Park Tracker

A static site for tracking visits to all 64 U.S. national parks. Open `index.html`
directly in a browser. There is no server, build step or install.

## Layout
An icon rail on the left switches views; hover an icon to see its name. The
arrow at the bottom of the rail (or the globe icon) expands it to show labels
and every region with its progress, such as "Southwest 2/14". Click a region
to show just its parks (it fills in the search); click it again to clear.
The rail always starts collapsed; nothing is saved. On phones the rail becomes
a tab bar along the bottom.

The top bar holds the title, the search with the All / Visited switch, and
your progress ("6 of 64 visited") with a bar.

## Views
Search and the All / Visited switch apply to every view, and the chosen view
is kept in the address (`#list`, `#map`), so a reload or bookmark returns to it.

- **Passport** (default): every park as a full-bleed photo tile with its name,
  states and year established. Visited parks get a green "✓ Visited" tag and a
  green edge; the others are dimmed until you hover them.
- **List**: one panorama row per park: a wide photo strip that fades into the
  page, with the region and states, the name, the year established and a
  "✓ Visited" or "Not yet" pill.
- **Map**: every park on one map of the U.S., with Alaska, Hawaii and the
  territories in insets. A **Photos / Pins** switch shows parks as round photos at
  their real location (nudged apart where parks crowd together, with a thin
  line back to the true spot; visited parks are larger with a green ring), or as
  pins with each park's boundary.
  Zoom with + / −, the scroll wheel, a pinch or a double-click; drag to move.

## Park dialog
Click any park in any view to open it. The park's photo fills the whole popup,
with a "✓ Visited" or "Not yet visited" tag, the region, name, year established
and state pills over a dark fade, and the park's boundary in a round map window
(drag, scroll or pinch to zoom). Below are its coordinates and links to NPS.gov
and Google Maps. Previous / Next (or the arrow keys) move through the
parks that match the current filter, in the order of the view you opened it from.

## Marking parks as visited
Visited parks come from `data/visited.js`; the page saves nothing in the
browser. Add parks to the list, save, and reload:

```js
window.NPT_VISITED = [
  "zion",
  "grand-teton",
  "Yellowstone"
];
```

Entries can be a park id from the table below or the park's name; case, accents
and punctuation don't matter. Put each in double quotes with a comma between
them. To unmark a park, delete its line. A misspelled park is skipped with a
warning in the browser console; a broken file is reported under the search bar.

The file is `.js` rather than `.json` because browsers refuse to load `.json`
files into a page opened straight from disk. The list inside uses JSON syntax.

<details>
<summary>All 64 park ids</summary>

| Park | Id |
| --- | --- |
| Acadia | `acadia` |
| American Samoa | `american-samoa` |
| Arches | `arches` |
| Badlands | `badlands` |
| Big Bend | `big-bend` |
| Biscayne | `biscayne` |
| Black Canyon of the Gunnison | `black-canyon-of-the-gunnison` |
| Bryce Canyon | `bryce-canyon` |
| Canyonlands | `canyonlands` |
| Capitol Reef | `capitol-reef` |
| Carlsbad Caverns | `carlsbad-caverns` |
| Channel Islands | `channel-islands` |
| Chiricahua | `chiricahua` |
| Congaree | `congaree` |
| Crater Lake | `crater-lake` |
| Cuyahoga Valley | `cuyahoga-valley` |
| Death Valley | `death-valley` |
| Denali | `denali` |
| Dry Tortugas | `dry-tortugas` |
| Everglades | `everglades` |
| Gates of the Arctic | `gates-of-the-arctic` |
| Gateway Arch | `gateway-arch` |
| Glacier | `glacier` |
| Glacier Bay | `glacier-bay` |
| Grand Canyon | `grand-canyon` |
| Grand Teton | `grand-teton` |
| Great Basin | `great-basin` |
| Great Sand Dunes | `great-sand-dunes` |
| Great Smoky Mountains | `great-smoky-mountains` |
| Guadalupe Mountains | `guadalupe-mountains` |
| Haleakalā | `haleakala` |
| Hawaiʻi Volcanoes | `hawaii-volcanoes` |
| Hot Springs | `hot-springs` |
| Indiana Dunes | `indiana-dunes` |
| Isle Royale | `isle-royale` |
| Joshua Tree | `joshua-tree` |
| Katmai | `katmai` |
| Kenai Fjords | `kenai-fjords` |
| Kings Canyon | `kings-canyon` |
| Kobuk Valley | `kobuk-valley` |
| Lake Clark | `lake-clark` |
| Lassen Volcanic | `lassen-volcanic` |
| Mammoth Cave | `mammoth-cave` |
| Mesa Verde | `mesa-verde` |
| Mount Rainier | `mount-rainier` |
| New River Gorge | `new-river-gorge` |
| North Cascades | `north-cascades` |
| Olympic | `olympic` |
| Petrified Forest | `petrified-forest` |
| Pinnacles | `pinnacles` |
| Redwood | `redwood` |
| Rocky Mountain | `rocky-mountain` |
| Saguaro | `saguaro` |
| Sequoia | `sequoia` |
| Shenandoah | `shenandoah` |
| Theodore Roosevelt | `theodore-roosevelt` |
| Virgin Islands | `virgin-islands` |
| Voyageurs | `voyageurs` |
| White Sands | `white-sands` |
| Wind Cave | `wind-cave` |
| Wrangell–St. Elias | `wrangell-st-elias` |
| Yellowstone | `yellowstone` |
| Yosemite | `yosemite` |
| Zion | `zion` |

</details>

## Project structure
```
index.html
data/
  visited.js            the parks you've visited (edit this)
css/
  tokens.css            colours, fonts, motion
  base.css              reset, page layout, buttons
  components/
    header.css          top bar: title, visited count, progress bar
    rail.css            the icon rail (expanded, collapsed and phone tab bar)
    controls.css        search bar and All / Visited switch
    passport.css        the Passport view
    views.css           List view, Map view (photos and pins)
    map.css             shared map pieces: shapes, pins, zoom buttons, scale
    modal.css           park dialog
js/
  core/utils.js         text and formatting helpers
  core/viewport.js      zoom and pan for the maps
  data/parks.js         the 64 parks, with coordinates and NPS codes
  data/us-map.js        state outlines and park boundaries (generated)
  components/
    passport.js         the Passport view
    park-list.js        the List view
    atlas.js            the Map view, including the photo-pin layout
    park-map.js         the map in the park dialog
    modal.js            park dialog, Previous / Next
    search.js           search matching and the All / Visited switch
    rail.js             the icon rail: expand / collapse and the region list
  app.js                wires everything together
images/
  parks/                <id>.jpg for the dialog, <id>-sm.jpg for tiles and photo pins
  placeholder.svg       fallback when a photo is missing
  favicon.svg
```

Scripts are classic `defer` scripts sharing one `window.NPT` namespace, because
browsers block ES modules on `file://` URLs.

## Artwork
Every park has a painted landscape. Each one is `images/parks/<id>.jpg`
(1344 × 756, for the popup) plus `<id>-sm.jpg` (420px on the short side, for
passport tiles, list rows and map photos). Passport tiles and map photos crop a
square from the center, so keep the subject near the middle.
To replace one, overwrite both files. A missing photo falls back to
`images/placeholder.svg`.

## Map data
`js/data/us-map.js` is generated. State outlines come from
[us-atlas](https://github.com/topojson/us-atlas) (U.S. Census Bureau boundaries);
park boundaries from the National Park Service via
[nationalparkservice/data](https://github.com/nationalparkservice/data), most
last edited in 2010–2013. The build scripts that regenerate it live in the
`tools/` folder of the earlier v2 download; they are only needed if you change a
park's coordinates or add a park.

## Data notes
Establishment years are the year each site became a national park. Chiricahua,
the newest, was redesignated on October 20, 2026 (a national monument since 1924).
A few others have nuances: Acadia (1919, as Lafayette NP), Everglades and
Guadalupe Mountains (year authorized), Haleakalā (1916 as part of Hawaii NP;
separate park in 1961).

## Versions
- **v1**: honeycomb layout with placeholder images.
- **v2**: real photos, visited parks from `data/visited.js`, zoomable park maps.
- **Current**: Chiricahua as the 64th park; Passport (photo tiles), List
  (panorama rows) and Map (photo pins and boundary pins) views.
