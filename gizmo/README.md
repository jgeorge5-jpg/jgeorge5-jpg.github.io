# Gizmo

A care app for one small Maltese, made for one person. Plain HTML, CSS and JavaScript. No build step, no accounts, no tracking.

| File | What's in it |
|---|---|
| `index.html`, `style.css` | The page and its look. `OUTFITS` in `care.js` sets the colors behind him. |
| `core.js` | What he remembers, dates, weather, the big picture of him, sounds, calendar files |
| `home.js` | Today, closet, photos, birthday, all about him, reminders, sitter card, backup |
| `care-pages.js` | Care, the teeth timer, tricks, the Stay trainer, making friends, places |
| `more.js` | Food search and portions, vets, insurance, papers, weight, notes, Help |
| `start.js` | Moving between pages and every button |
| `care.js` | The care guides, first aid, outfits and Stay steps, each with its source |
| `facts.js` | Foods, plants, vets, insurers, tricks and places, each with its source. Checked December 31, 2026 |
| `sw.js` | Keeps the app on the phone so it opens with no signal. Change `SHELF` when a picture or font changes. |

Everything typed into the app stays on that phone (`localStorage` key `gizmo-v1`, photos in IndexedDB `gizmo`). The only request it makes is the weather for Apex from Open-Meteo.

A link ending in `#from-name` adds "Name made this" to the first screen.

Only Safari can show an iPhone's Add to Calendar sheet. From a Home Screen icon, the calendar buttons open Safari at `#add-…`, a page with that one event packed into the link.

Typefaces: Baloo Chettan 2 and Atkinson Hyperlegible Next, both under the SIL Open Font License. Weather data by Open-Meteo.com.
