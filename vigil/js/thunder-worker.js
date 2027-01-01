/* works the thunder out away from the screen, so nothing stutters */
importScripts('bolt.js');
onmessage = e => { const { id, o, sr, q } = e.data, x = Bolt.makeThunder(Bolt.makeBolt(o), sr, q); postMessage({ id, l: x.l, r: x.r, delay: x.delay, first: x.first }, [x.l.buffer, x.r.buffer]); };
