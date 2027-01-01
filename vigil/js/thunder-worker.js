/* works the thunder out away from the screen, so nothing stutters. The same few arrays travel back and forth, so an hour of thunder takes no more memory than a minute of it. */
importScripts('bolt.js');
const spare = [];
onmessage = e => {
  const m = e.data; if (m.back) { if (spare.length < 6) spare.push(m.back); return; }
  const n = Math.ceil(m.sr * 17) * 4, b = spare.pop(), use = b && b[0].byteLength === n ? b : [new ArrayBuffer(n), new ArrayBuffer(n)], x = Bolt.makeThunder(Bolt.makeBolt(m.o), m.sr, Object.assign({}, m.q, { use }));
  postMessage({ id: m.id, l: x.l, r: x.r, delay: x.delay, first: x.first }, [x.l.buffer, x.r.buffer]);
};
