# Surge

A personal music page. Paste a SoundCloud profile or playlist link and the songs play through SoundCloud's own player. Songs from a Spotify library play through their SoundCloud twin, or through YouTube's own embedded player.

- `index.html` is the whole app
- `sw.js` keeps the page available without a signal, for your own audio files
- `icon-180.png` and `icon-512.png` are the icons
- `lib/` holds packed libraries. Each one is encrypted (AES-GCM) and only opens with the key in its owner's link. The `.txt` beside it is the time it was made.

Song lists, modes and play counts live in the visitor's browser.
