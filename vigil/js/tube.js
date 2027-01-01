/* YouTube ambience, through YouTube's own player. It has to stay visible while it plays; that is YouTube's rule. */
const TUBE = [
  ['03FC9nMhTf8', 'Relax With Batman: The Dark Knight meditation', 'Ambient Cinematics, 3 hours'],
  ['Jj8CF0Mazrg', 'The Dark Knight: thunderstorm and Gotham, with music', 'The Volume of Rain, 2 hours'],
  ['Z2onqc591YI', 'Why Do We Fall? The Dark Knight meditation', 'Allan Ariza, 2 hours'],
  ['DLltzHAIbjg', 'Bruce Wayne in the BatCave', 'ZONE Ambient Sounds, 3 hours'],
  ['lmh6mIgycbc', 'The Dark Knight: epic motivational mix', 'Ambient Worlds, 3 hours'],
  ['KxusqX201L8', 'The Batman: rooftop thunderstorm suite', 'The Volume of Rain, 2 hours'],
  ['0T1YtMYW320', 'Relax With Batman, with soft rain', 'Ambient Cinematics, 8 hours'],
  ['xSS-RSDmGl8', 'Heavy night rain in Gotham, no music', 'AfterMyMath'],
];
const Tube = {
  id: null,
  parse(s) { s = (s || '').trim(); const m = s.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/) || s.match(/^([\w-]{11})$/); return m ? m[1] : null; },
  play(id) { this.id = id; const b = document.getElementById('tubebox'); b.textContent = ''; const f = document.createElement('iframe'); f.title = 'YouTube ambience'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'; f.allowFullscreen = true; f.src = `https://www.youtube.com/embed/${id}?playsinline=1&autoplay=1&loop=1&playlist=${id}&rel=0&iv_load_policy=3&color=white`; b.append(f); document.getElementById('tubelink').href = 'https://www.youtube.com/watch?v=' + id; document.getElementById('tube').hidden = false; document.body.classList.add('tubing'); },
  stop() { this.id = null; document.getElementById('tubebox').textContent = ''; document.getElementById('tube').hidden = true; document.body.classList.remove('tubing'); },
};
