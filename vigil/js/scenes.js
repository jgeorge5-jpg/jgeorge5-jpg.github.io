/* Everything a person can pick: the rains, the thunder voices, the music, the places. Plain data. */
const RAINS = [
  ['stone', 'Stone ledge', 'Hard, bright drops on a rooftop ledge'],
  ['downpour', 'Downpour', 'A wall of rain in the open'],
  ['street', 'Wet street', 'Puddles and pavement'],
  ['glass', 'Window glass', 'Ticking on a tall window, heard from inside'],
  ['steel', 'Steel roof', 'Ringing on sheet metal'],
  ['cape', 'Under the cape', 'Heavy cloth, close to your ears'],
  ['leaves', 'Grounds', 'Through the trees around the house'],
  ['drizzle', 'Drizzle', 'Thin and slow'],
  ['cavemouth', 'Cave mouth', 'The storm outside, heard from deep in'],
];
const VOICES = [
  ['mix', 'Surprise me', 'A different kind every time'],
  ['ripper', 'Ripper', 'Tears open right above you'],
  ['cannon', 'Cannon', 'One huge blast and its echo'],
  ['titan', 'Titan', 'Slow, very low, very big'],
  ['roll', 'Long roll', 'Travels across the whole sky'],
];
const TRACKS = [
  ['vigil', 'Vigil', 'Low strings and horns over the city', 'slow'],
  ['cavern', 'Cavern', 'Dark drones, gongs, a piano far down', 'still'],
  ['pursuit', 'Pursuit', 'Driving cellos, drums and brass', 'fast'],
  ['manor', 'Manor', 'A piano alone in a big house', 'quiet'],
];
/* values run 0 to 1. rain.types holds each rain's own level */
const SCENES = [
  { id: 'rooftop', name: 'Rooftop', line: 'Rain on stone, the city far below', view: 'ledge',
    rain: { vol: .7, types: { stone: .85, downpour: .35 }, heavy: .55, crisp: .62, body: .45 }, thunder: { vol: .95, often: .58, close: .6, power: .7, voice: 'mix' }, space: 'open',
    bats: { vol: .5, often: .4, roost: false }, wind: .34, cave: 0, falls: 0, city: { vol: .42, sirens: true, bell: false } },
  { id: 'cave', name: 'The cave', line: 'Falling water, wings overhead, the storm outside', view: 'cave', far: 'grounds',
    rain: { vol: .5, types: { cavemouth: .7 }, heavy: .45, crisp: .4, body: .5 }, thunder: { vol: .9, often: .4, close: .5, power: .85, voice: 'roll' }, space: 'cave',
    bats: { vol: .7, often: .6, roost: true }, wind: .12, cave: .7, falls: .6, city: { vol: 0, sirens: false, bell: false } },
  { id: 'manor', name: 'Manor window', line: 'Tall glass, an empty house', view: 'window', far: 'grounds',
    rain: { vol: .75, types: { glass: .9, leaves: .3 }, heavy: .5, crisp: .55, body: .5 }, thunder: { vol: .9, often: .42, close: .52, power: .75, voice: 'roll' }, space: 'inside',
    bats: { vol: .3, often: .15, roost: false }, wind: .38, cave: 0, falls: 0, city: { vol: 0, sirens: false, bell: false } },
  { id: 'cape', name: 'Under the cape', line: 'Close, heavy drops and nothing else', view: 'ledge',
    rain: { vol: .8, types: { cape: .95, downpour: .22 }, heavy: .6, crisp: .6, body: .6 }, thunder: { vol: .95, often: .5, close: .74, power: .8, voice: 'titan' }, space: 'open',
    bats: { vol: .35, often: .25, roost: false }, wind: .46, cave: 0, falls: 0, city: { vol: .2, sirens: false, bell: false } },
  { id: 'cathedral', name: 'Cathedral', line: 'A bell, an echo, bats in the tower', view: 'spires',
    rain: { vol: .65, types: { stone: .5, street: .55 }, heavy: .5, crisp: .6, body: .45 }, thunder: { vol: 1, often: .42, close: .62, power: .85, voice: 'cannon' }, space: 'open',
    bats: { vol: .65, often: .55, roost: true }, wind: .4, cave: 0, falls: 0, city: { vol: .22, sirens: false, bell: true } },
  { id: 'safehouse', name: 'Safehouse', line: 'Under a steel roof by the docks', view: 'window',
    rain: { vol: .72, types: { steel: .9, street: .25 }, heavy: .6, crisp: .55, body: .45 }, thunder: { vol: .9, often: .45, close: .6, power: .8, voice: 'titan' }, space: 'inside',
    bats: { vol: .2, often: .1, roost: false }, wind: .3, cave: 0, falls: 0, city: { vol: .5, sirens: true, bell: false } },
  { id: 'black', name: 'Black rain', line: 'The worst of it, straight overhead', view: 'ledge',
    rain: { vol: .82, types: { downpour: 1, street: .5 }, heavy: 1, crisp: .7, body: .6 }, thunder: { vol: 1, often: .86, close: .9, power: 1, voice: 'ripper' }, space: 'open',
    bats: { vol: .4, often: .3, roost: false }, wind: .72, cave: 0, falls: 0, city: { vol: .15, sirens: false, bell: false } },
  { id: 'dead', name: 'Dead of night', line: 'Far off and slow, for falling asleep', view: 'ledge',
    rain: { vol: .55, types: { drizzle: .8, leaves: .45 }, heavy: .3, crisp: .5, body: .4 }, thunder: { vol: .6, often: .3, close: .16, power: .5, voice: 'roll' }, space: 'open',
    bats: { vol: .15, often: .08, roost: false }, wind: .22, cave: 0, falls: 0, city: { vol: .2, sirens: false, bell: false } },
];
