// The three roads. Everything that makes one look different from another lives here.
const saved = (() => { try { return localStorage.getItem('ll-map'); } catch { } })(), asked = new URLSearchParams(location.search).get('map'), named = /map-(\w+)/.exec(window.name)?.[1];
export const MAPS = {
  coast: { id: 'coast', name: 'Sunset Coast', dir: '', line: 'Bunty says his rickshaw is faster. Beat him down the ghat to Songaon jetty.', best: 'll-best',
    haze: [[.13, .20, .325], [.44, .335, .245], [.50, .33, .17]], fog: 1, sky: .85, disc: 1, sun: [1, .66, .36], sunI: 5.2, hemi: [0x7fa6d8, 0x6a4a34, .55], hemiL: [0xa9b6cc, 0xa07a58, 2.6], env: 1.6, shafts: 1, exp: .83, grade: [1.26, 1.27, .482],
    green: 0, wet: 0, sand: 0, sea: 1, grass: [[.43, .285, .105], [.27, .165, .07], [.115, .165, .038]], grassTip: [.16, .10, .04], leaf: [1, 1, 1], grassK: 1, kerb: 1048, stones: [95, 660, 1000], curves: [130, 300, 585, 745], boats: 1, sound: { sea: .12, wind: 1 } },
  monsoon: { id: 'monsoon', name: 'Monsoon Ghat', dir: 'm/monsoon/', line: 'The rain has started and Bunty has no brakes. Beat him up the ghat to the temple.', best: 'll-best-monsoon',
    haze: [[.205, .255, .285], [.30, .335, .345], [.05, .05, .05]], fog: 2.5, sky: .78, disc: 0, sun: [.93, .97, 1], sunI: 1.5, hemi: [0xb9c8d6, 0x4c5a3c, .75], hemiL: [0xc3d0da, 0x5d6a48, 3.4], env: 1.25, shafts: 0, exp: .98, grade: [1.42, 1.42, .47],
    green: 1, wet: 1, sand: 0, sea: 2, grass: [[.060, .135, .020], [.040, .095, .016], [.095, .175, .026]], grassTip: [.05, .06, .02], leaf: [.55, .95, .5], grassK: 1.15, kerb: 1290, stones: [95, 660, 1000], curves: [205, 405, 770, 1010], boats: 0, rain: 1, thin: 3, sound: { rain: .5, wind: .7 } },
  desert: { id: 'desert', name: 'Desert Morning', dir: 'm/desert/', line: 'Long bends, no traffic, no excuses. Beat Bunty across the dunes to the oasis.', best: 'll-best-desert',
    haze: [[.30, .345, .42], [.62, .47, .32], [.45, .30, .15]], fog: .8, sky: 1.55, disc: 1, sun: [1, .74, .46], sunI: 5.6, hemi: [0xc9cfdc, 0xc08048, 1.7], hemiL: [0xb4c4dc, 0xb88452, 2.7], env: 2.9, shafts: 1, exp: .86, grade: [1.2, 1.2, .488],
    green: 0, wet: 0, sand: 1, sea: 0, grass: [[.42, .31, .13], [.30, .20, .09], [.24, .22, .08]], grassTip: [.14, .10, .05], leaf: [1.05, 1, .82], grassK: .55, kerb: 0, stones: [95, 660, 1000], curves: [110, 300, 560, 760], boats: 0, sound: { wind: 1.7 } } };
export const M = MAPS[asked] || MAPS[named] || MAPS[saved] || MAPS.coast;
export const pickMap = id => { try { localStorage.setItem('ll-map', id); } catch { } window.name = window.name.replace(/map-\w+/, '').trim() + ' map-' + id; const u = new URL(location.href); if (u.searchParams.has('map')) { u.searchParams.delete('map'); location.replace(u); } else location.reload(); };
