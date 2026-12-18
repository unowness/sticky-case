import { intoPlaces } from '../clay-battle/gamma.js';

// The four places of the map, each the country of one fight: its floor, its path, its light, what stands round its master.
// floor and path: ink, dark, middle, light. The floor takes the sky of the fight, the path its moon, so the two screens are
// one country. `sign`: the clay that points to its crystal from the edge of the screen. `stands`: drawing, height in metres, angle from the way in (degrees), metres from the camp's middle, turned over.
export const PLACES = {
  garden: { pal: 'night', sign: '#a9c43e', floor: ['#0d1c42', '#16336a', '#1b427f', '#225293'], path: ['#22403c', '#6a8440', '#bbd04f', '#cfe05a'], grass: '#1f7a6a', fog: '#10172e',
    stands: [['knight', 3.1, 62, 3.5], ['peacock', 2.9, 178, 4.3], ['runner', 3.1, -66, 3.7, 1], ['knight', 2.5, 122, 5.2, 1]] },
  gate: { pal: 'gate', sign: '#8a78c8', floor: ['#211a35', '#3a3157', '#473c69', '#56497e'], path: ['#4a362e', '#8b725c', '#e0bb74', '#f2d084'], grass: '#7a6238', fog: '#231a24',
    stands: [['gate', 2.7, 176, 4.2], ['hand', 2.8, -70, 3.8], ['grave', 1.7, 58, 2.9], ['grave', 1.4, 92, 4.3, 1], ['grave', 1.6, -118, 4.6, 1]] },
  clocks: { pal: 'alley', sign: '#d06a34', floor: ['#3b331c', '#675f30', '#81783a', '#9a9040'], path: ['#6a5a44', '#a59c72', '#e2ddc0', '#f0eeda'], grass: '#a2512e', fog: '#26161f',
    stands: [['clock', 4.4, 168, 4.2], ['dial', 1.9, 64, 3.4], ['cogs', 2.6, -64, 3.6], ['clock', 3.3, -128, 5.2, 1]] },
  hollow: { pal: 'teal', sign: '#cf4a86', floor: ['#06303a', '#0a5660', '#0e6a74', '#12808a'], path: ['#2a4e50', '#87a794', '#e5dbbb', '#f3ecd6'], grass: '#2aa08c', fog: '#0b2a31',
    stands: [['toadstool', 4.3, 174, 4.3], ['root', 2.5, -70, 3.9], ['gossips', 1.9, 60, 3.1], ['gossips', 1.5, 112, 4.6, 1], ['toadstool', 3.0, -126, 5.0, 1]] },
};
export const NAMES = Object.keys(PLACES);
intoPlaces(PLACES);
