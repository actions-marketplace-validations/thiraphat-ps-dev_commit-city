// commit-city, the stats district: the numbers a profile usually shows as cards, as one more
// street of the same city. A billboard carries the totals, a tower is built out of your languages
// (a storey per share), and an apartment block lights a window for every active day of the last
// weeks, with a flame that burns while the streak does. One self-contained animated SVG.

import { seasonFor } from './render.mjs';
import { summarize } from './stats.mjs';
import { text, textWidth } from './font.mjs';

const W = 440; // same width as the city, so the two stack
const H = 142;
const GROUND = 128;

const hash = (...n) => {
  const v = Math.sin(n.reduce((a, b, i) => a + b * (12.9898 + i * 78.233), 0)) * 43758.5453;
  return v - Math.floor(v);
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${extra}/>`;
const num = (n) => n.toLocaleString('en-US');

const rgb = (hex) => {
  const h = hex.replace('#', '');
  const f = h.length === 3 ? [...h].map((c) => c + c).join('') : h.padEnd(6, '0');
  return [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
};
/** `a` with `t` of `b` mixed in. */
const mix = (a, b, t) => {
  const [x, y] = [rgb(a), rgb(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
/** A language colour that still reads as a lit window against the night. */
const neon = (hex) => {
  const [r, g, b] = rgb(hex);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return lum < 0.45 ? mix(hex, '#ffffff', 0.45 - lum + 0.1) : hex;
};

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const day = (iso) => `${MONTHS[+iso.slice(5, 7) - 1]} ${+iso.slice(8, 10)}`;
/** "AUG 12 - AUG 31, 2024", without the year when it is this one. */
const span = (start, end, today) => `${day(start)} - ${day(end)}${end.slice(0, 4) === today.slice(0, 4) ? '' : ', ' + end.slice(0, 4)}`;

const INK = { dim: '#7d7ab8', soft: '#a9a8e0', bright: '#e4e6ff', gold: '#ffd27a', pale: '#ffe9a8', ice: '#8fd3ff' };
const FLAME = [
  ['...o...', '..oo...', '..ooo..', '.ooyo..', '.oyyoo.', 'ooyyyoo', 'oyywyyo', 'oyywyyo', '.oyyyo.', '..ooo..'],
  ['....o..', '...oo..', '..ooo..', '..oyoo.', '.ooyyo.', 'ooyyyoo', 'oyywyyo', 'oyywyyo', '.oyyyo.', '..ooo..'],
];
const sprite = (x, y, rows, colors) =>
  rows.map((row, r) => [...row].map((c, i) => (colors[c] ? rect(x + i, y + r, 1, 1, colors[c]) : '')).join('')).join('');

// Lettering that floats on the sky rather than on a wall: each piece remembers its box, so the
// snow can be kept from falling across it.
let boxes = [];
const label = (x, y, str, fill, opts = {}) => {
  const { scale = 1, align = 'start' } = opts;
  const w = textWidth(str, scale);
  const left = align === 'end' ? x - w : align === 'middle' ? x - Math.round(w / 2) : x;
  boxes.push([left - 2, y - 2, w + 4, 5 * scale + 4]);
  return text(x, y, str, fill, opts);
};

// ------------------------------------------------------------------ the three landmarks

/** The billboard: who this is, and the totals. */
function billboard(add, stats, sum, snow) {
  const [x, y, w, h] = [8, 14, 140, 84];
  // legs and a brace
  for (const px of [x + 20, x + w - 22]) add(rect(px, y + h, 2, GROUND - y - h, '#3a3270') + rect(px - 1, GROUND - 2, 4, 2, '#2e2a5c'));
  add(rect(x + 22, y + h + 8, w - 44, 1, '#2e2a5c'));
  // the board
  add(rect(x - 1, y - 1, w + 2, h + 2, '#4a4080') + rect(x, y, w, h, '#0b0a20'));
  add(rect(x, y, w, 1, '#6a5fb0'));
  // lamps leaning over the top
  for (const lx of [x + 22, x + Math.round(w / 2) - 1, x + w - 24]) {
    add(rect(lx, y - 4, 1, 3, '#4a4080') + rect(lx - 1, y - 5, 3, 1, '#ffe6a0'));
  }
  if (snow) add(rect(x - 1, y - 2, w + 2, 2, '#e8eefc') + rect(x + 40, y, 3, 1, '#e8eefc') + rect(x + 97, y, 2, 1, '#e8eefc'));

  // header: the login, and how long they have been here
  const since = `SINCE ${stats.joined.slice(0, 4)}`;
  let login = stats.login.toUpperCase();
  const room = w - 12;
  const withSince = textWidth(login) + 8 + textWidth(since) <= room;
  while (!withSince && textWidth(login) > room) login = login.slice(0, -1);
  add(text(x + 6, y + 6, login, INK.gold));
  if (withSince) add(text(x + w - 6, y + 6, since, INK.dim, { align: 'end' }));
  add(rect(x + 6, y + 14, w - 12, 1, '#2e2a5c'));

  // rows: only the ones with something to say, six at most
  const rows = [
    ['CONTRIBUTIONS', num(sum.total), true],
    ['THIS YEAR', num(sum.year), true],
    ['PULL REQUESTS', num(stats.prs), stats.prs > 0],
    ['STARS EARNED', num(stats.stars), stats.stars > 0],
    ['PUBLIC REPOS', num(stats.repos), stats.repos > 0],
    ['BEST DAY', num(sum.best.count), sum.best.count > 0],
    ['ACTIVE DAYS', `${sum.activeYear}/365`, sum.activeYear > 0],
    ['ISSUES', num(stats.issues), stats.issues > 0],
    ['FOLLOWERS', num(stats.followers), stats.followers > 0],
  ]
    .filter((r) => r[2])
    .slice(0, 6);
  rows.forEach(([label, value], i) => {
    const ry = y + 20 + i * 11;
    add(text(x + 6, ry, label, INK.soft));
    add(text(x + w - 6, ry, value, i < 2 ? INK.pale : INK.bright, { align: 'end' }));
    const from = x + 6 + textWidth(label) + 3;
    const to = x + w - 6 - textWidth(value) - 3;
    let dots = '';
    for (let dx = from + ((to - from) % 3); dx < to; dx += 3) dots += rect(dx, ry + 4, 1, 1, '#2e2a5c');
    add(dots);
  });
  return [x - 2, y - 6, w + 4, h + 8];
}

/** The language tower: a storey per share, biggest on top, each lit in its own colour. */
function tower(add, stats, snow) {
  const [x, w, top] = [178, 36, 38];
  add(label(x, 16, 'TOP LANGUAGES', INK.dim));
  const total = stats.languages.reduce((a, l) => a + l.size, 0);
  if (!total) {
    add(rect(x, GROUND - 20, w, 20, '#2a2350') + label(x + w + 8, GROUND - 14, 'NO CODE YET', INK.soft));
    return [x - 2, 10, 116, GROUND - 10];
  }
  const shown = stats.languages.slice(0, 4).map((l) => ({ ...l }));
  const rest = stats.languages.slice(4).reduce((a, l) => a + l.size, 0);
  if (rest / total >= 0.005) shown.push({ name: 'Other', color: '#8f8fc8', size: rest });

  // storey heights: by share, but never too thin to hold a row of windows
  const full = GROUND - top;
  const hs = shown.map((l) => Math.max(8, Math.round((l.size / total) * full)));
  hs[0] += full - hs.reduce((a, b) => a + b, 0);

  let y = top;
  const labels = [];
  shown.forEach((lang, i) => {
    const h = hs[i];
    const lit = neon(lang.color);
    const body = mix(lang.color, '#17143a', 0.8);
    const out = [rect(x, y, w, h, body), rect(x, y, 1, h, mix(lang.color, '#17143a', 0.55)), rect(x, y, w, 1, mix(lang.color, '#17143a', 0.4))];
    for (let wy = y + 3; wy + 2 <= y + h - 1; wy += 4)
      for (let k = 0; k < 8; k++) {
        const on = hash(i, wy, k) < 0.78;
        const flick = on && hash(i, wy, k, 9) < 0.05 ? ` class="fl f${Math.floor(hash(k, wy) * 3)}"` : '';
        out.push(rect(x + 3 + k * 4, wy, 2, 2, on ? lit : mix(lang.color, '#0d0b22', 0.88), flick));
      }
    add(out.join(''));
    labels.push({ lang, lit, mid: y + Math.round(h / 2) - 2, pct: (lang.size / total) * 100 });
    y += h;
  });
  // the roof: a plant room and a mast
  add(rect(x + 6, top - 4, w - 12, 4, '#2a2350') + rect(x + 6, top - 4, w - 12, 1, '#4a4080') + rect(x + 17, top - 11, 1, 7, '#4a4080'));
  add(rect(x + 17, top - 12, 1, 1, '#ff4a4a', ' class="bk"'));
  if (snow) add(rect(x, top - 1, 6, 2, '#e8eefc') + rect(x + w - 6, top - 1, 6, 2, '#e8eefc') + rect(x + 6, top - 5, w - 12, 2, '#e8eefc'));

  // the legend, each line level with its storey but never crowding the next
  for (let i = 1; i < labels.length; i++) labels[i].y = Math.max(labels[i].mid, (labels[i - 1].y ?? labels[i - 1].mid) + 8);
  labels[0].y ??= labels[0].mid;
  for (let i = labels.length - 1, floor = GROUND - 8; i >= 0; i--, floor -= 8) labels[i].y = Math.min(labels[i].y, floor);
  for (const l of labels) {
    const name = l.lang.name.length > 11 ? l.lang.name.slice(0, 10) + '.' : l.lang.name;
    const pct = l.pct < 1 ? '<1%' : `${Math.round(l.pct)}%`;
    add(rect(x + w, l.mid + 2, 3, 1, l.lit) + (l.y !== l.mid ? rect(x + w + 3, Math.min(l.y, l.mid) + 2, 1, Math.abs(l.y - l.mid) + 1, l.lit) : '') + rect(x + w + 3, l.y + 2, 3, 1, l.lit));
    add(label(x + w + 8, l.y, name, INK.bright));
    add(label(x + w + 8 + textWidth(name) + 4, l.y, pct, l.lit));
  }
  return [x - 2, 10, 116, GROUND - 10];
}

/** The streak: two big numbers, and a block with a window for every day of the last weeks. */
function streak(add, stats, sum, today, snow) {
  const [lx, rx] = [304, 372];
  const alive = sum.current > 0;
  add(label(lx, 16, 'CURRENT STREAK', INK.dim) + label(rx, 16, 'LONGEST STREAK', INK.dim));
  // the flame: burning while the streak is, cold embers when it isn't
  boxes.push([lx - 2, 24, 11, 14]);
  if (alive) {
    const colors = { o: '#ff8a3a', y: '#ffd24a', w: '#fff2c0' };
    add(`<g class="fa">${sprite(lx, 26, FLAME[0], colors)}</g><g class="fb">${sprite(lx, 26, FLAME[1], colors)}</g>`);
  } else add(sprite(lx, 26, FLAME[0], { o: '#3a3568', y: '#2a2654', w: '#2a2654' }));
  const big = (x, n, fill) => {
    const s = num(n);
    add(label(x, 25, s, fill, { scale: 3 }));
    add(label(x + textWidth(s, 3) + 4, 35, n === 1 ? 'DAY' : 'DAYS', INK.soft));
  };
  big(lx + 11, sum.current, alive ? INK.gold : INK.dim);
  big(rx, sum.longest.length, INK.ice);
  if (sum.longest.length) add(label(432, 46, span(sum.longest.start, sum.longest.end, today), INK.dim, { align: 'end' }));

  // the block: a column per week, a row per weekday, oldest on the left
  const weeks = 18;
  const [bx, bw, top] = [314, weeks * 6 + 2, GROUND - 46];
  const byDate = new Map(stats.days.map((d) => [d.date, d.count]));
  const t = new Date(`${today}T00:00:00Z`);
  const first = new Date(t.getTime() - (t.getUTCDay() + (weeks - 1) * 7) * 864e5);
  const cells = [];
  for (let c = 0; c < weeks; c++)
    for (let r = 0; r < 7; r++) {
      const date = new Date(first.getTime() + (c * 7 + r) * 864e5).toISOString().slice(0, 10);
      if (date <= today) cells.push({ c, r, date, count: byDate.get(date) ?? 0 });
    }
  const peak = Math.max(1, ...cells.map((d) => d.count));
  const glow = ['#7a6238', '#c9a255', '#ffd27a', '#fff2c0'];
  const out = [rect(bx, top, bw, GROUND - top, '#2a2350'), rect(bx, top, 1, GROUND - top, '#3d3572'), rect(bx, top, bw, 1, '#4a4080')];
  for (const d of cells) {
    const level = d.count ? Math.min(3, Math.floor((Math.log1p(d.count) / Math.log1p(peak)) * 4)) : -1;
    const isToday = d.date === today;
    out.push(rect(bx + 2 + d.c * 6, top + 3 + d.r * 5, 4, 3, level < 0 ? '#16132f' : glow[level], isToday && level >= 0 ? ' class="td"' : ''));
    if (isToday && level < 0) out.push(rect(bx + 2 + d.c * 6, top + 3 + d.r * 5, 4, 3, '#3d3572', ' class="td"'));
  }
  // the ground floor: a door under a lamp, two shop fronts
  const gy = top + 38;
  out.push(rect(bx, gy, bw, 1, '#4a4080'), rect(bx + 1, gy + 1, bw - 1, GROUND - gy - 1, '#221d46'));
  const door = bx + Math.round(bw / 2) - 2;
  out.push(rect(door, gy + 2, 5, GROUND - gy - 2, '#0d0b22'), rect(door + 1, gy + 1, 3, 1, '#ffe6a0'));
  for (const sx of [bx + 10, bx + bw - 30]) out.push(rect(sx, gy + 3, 20, 3, '#1d3a5a'), rect(sx, gy + 3, 20, 1, INK.ice, ' opacity=".55"'));
  // on the roof: a water tank
  out.push(rect(bx + 8, top - 6, 7, 5, '#3a3060'), rect(bx + 8, top - 6, 7, 1, '#4a4080'), rect(bx + 9, top - 1, 1, 1, '#2a2350'), rect(bx + 13, top - 1, 1, 1, '#2a2350'));
  if (snow) out.push(rect(bx, top - 1, bw, 2, '#e8eefc'), rect(bx + 8, top - 7, 7, 1, '#e8eefc'), rect(bx + 40, top + 1, 2, 1, '#e8eefc'));
  add(out.join(''));
  add(label(bx + bw, top - 9, `LAST ${weeks} WEEKS`, INK.dim, { align: 'end' }));
  return [lx - 2, 10, W - lx, GROUND - 10];
}

// ------------------------------------------------------------------ the district

/**
 * stats: what fetchStats returns ({ login, joined, prs, stars, repos, languages, days, ... }).
 * opts: { date, theme } (the same themes as the city: auto | night | snow | newyear).
 */
export function renderDistrict(stats, { date = new Date(), theme = 'auto' } = {}) {
  const season = seasonFor(theme, date);
  const today = date.toISOString().slice(0, 10);
  const sum = summarize(stats.days, today);
  const back = [];
  const front = [];
  boxes = [];

  // the landmarks first, to learn where the sky has to stay quiet behind the lettering
  const quiet = [
    billboard((s) => front.push(s), stats, sum, season.snow),
    tower((s) => front.push(s), stats, season.snow),
    streak((s) => front.push(s), stats, sum, today, season.snow),
  ];
  const busy = (x, y) => quiet.some(([qx, qy, qw, qh]) => x >= qx && x < qx + qw && y >= qy && y < qy + qh);

  // ---- sky, as over the city
  const sky = ['#070a1c', '#0b1030', '#121846', '#1b1f58', '#262563', '#33296a'];
  const band = Math.ceil(GROUND / sky.length);
  sky.forEach((col, i) => back.push(rect(0, i * band, W, band + 1, col)));
  sky.slice(1).forEach((col, i) => back.push(rect(0, (i + 1) * band - 2, W, 2, `url(#k${i + 1})`)));
  for (let i = 0; i < 110; i++) {
    const x = Math.floor(hash(i, 1) * W);
    const y = Math.floor(hash(i, 2) ** 1.4 * 100);
    if (busy(x, y)) continue;
    const tw = i % 3 === 0 ? ` class="tw t${i % 4}"` : '';
    back.push(rect(x, y, 1, 1, hash(i, 3) < 0.2 ? '#ffe7b0' : '#cfd8ff', tw));
  }
  // ---- the rest of town, far off
  for (let x = 0; x < W; x += 6) {
    const h = 5 + Math.floor(hash(x, 7) * 12);
    back.push(rect(x, GROUND - h, 6, h, '#1d1a4a'));
  }

  // ---- the street: lamps between the landmarks, cars both ways
  const street = [rect(0, GROUND, W, H - GROUND, '#14122c'), rect(0, GROUND, W, 1, '#3a3270')];
  if (season.snow) street.push(rect(0, GROUND - 1, W, 2, '#dfe6f6'));
  for (let x = 4; x < W; x += 14) street.push(rect(x, GROUND + 7, 6, 1, '#262250'));
  for (const x of [161, 294]) {
    street.push(rect(x, GROUND - 9, 1, 9, '#3a3270'), rect(x - 1, GROUND - 10, 3, 1, '#ffe6a0'));
    street.push(`<g opacity=".16">${rect(x - 4, GROUND - 6, 9, 6, '#ffd27a')}</g>`);
  }
  street.push(`<g class="car c1">${rect(0, GROUND + 3, 6, 2, '#5a4a8a')}${rect(6, GROUND + 3, 1, 1, '#fff2c0')}${rect(-1, GROUND + 4, 1, 1, '#ff5a5a')}</g>`);
  street.push(`<g class="car c2">${rect(0, GROUND + 9, 6, 2, '#3a5a8a')}${rect(-1, GROUND + 9, 1, 1, '#fff2c0')}${rect(6, GROUND + 10, 1, 1, '#ff5a5a')}</g>`);

  // snow falls behind the landmarks, and is clipped away from the lettering on the sky
  const snow = [];
  if (season.snow)
    for (let i = 0; i < 70; i++) {
      const x = Math.floor(hash(i, 61) * (W + 20));
      const big = hash(i, 62) < 0.2;
      const dur = (big ? 6 : 9) + hash(i, 63) * 5;
      snow.push(`<rect class="sn" x="${x}" y="-4" width="${big ? 2 : 1}" height="${big ? 2 : 1}" fill="#ffffff" opacity="${big ? 0.8 : 0.5}" style="animation-duration:${dur.toFixed(2)}s;animation-delay:${(-hash(i, 64) * dur).toFixed(2)}s"/>`);
    }

  const style = `
    .tw{animation:tw 3.2s ease-in-out infinite}.t1{animation-delay:-.8s}.t2{animation-delay:-1.6s}.t3{animation-delay:-2.4s}
    @keyframes tw{0%,100%{opacity:1}50%{opacity:.15}}
    .fl{animation:fl 7s steps(1) infinite}.f1{animation-delay:-2.3s}.f2{animation-delay:-4.6s}
    @keyframes fl{0%,100%{opacity:1}40%{opacity:.1}48%{opacity:1}52%{opacity:.1}60%{opacity:1}}
    .bk{animation:bk 1.4s steps(1) infinite}@keyframes bk{0%,100%{opacity:1}50%{opacity:0}}
    .td{animation:td 1.8s ease-in-out infinite}@keyframes td{0%,100%{opacity:1}50%{opacity:.35}}
    .fa,.fb{animation:fa .5s steps(1) infinite}.fb{animation-name:fb}
    @keyframes fa{0%,100%{opacity:1}50%{opacity:0}}@keyframes fb{0%,100%{opacity:0}50%{opacity:1}}
    .car{animation:drive 11s linear infinite}.c2{animation-name:back;animation-duration:15s;animation-delay:-6s}
    @keyframes drive{from{transform:translateX(-12px)}to{transform:translateX(${W + 12}px)}}
    @keyframes back{from{transform:translateX(${W + 12}px)}to{transform:translateX(-12px)}}
    .sn{animation:sn linear infinite}
    @keyframes sn{from{transform:translate(0,0)}to{transform:translate(-26px,${H + 8}px)}}
    @media (prefers-reduced-motion:reduce){*{animation:none!important}.fb{opacity:0}.sn{transform:translateY(50px)}}`;
  const dithers = sky
    .slice(1)
    .map((col, i) => `<pattern id="k${i + 1}" width="2" height="2" patternUnits="userSpaceOnUse">${rect(0, 0, 2, 2, sky[i])}${rect(0, 0, 1, 1, col)}${rect(1, 1, 1, 1, col)}</pattern>`)
    .join('');
  const top = stats.languages[0]?.name;
  const label = esc(
    `@${stats.login} on GitHub: ${num(sum.total)} contributions, ${num(sum.year)} in the last year` +
      `${top ? `, mostly ${top}` : ''}; current streak ${sum.current} days, longest ${sum.longest.length}. Drawn as a city street at night.`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}" shape-rendering="crispEdges" role="img" aria-label="${label}">
<title>${label}</title>
<defs>${dithers}<clipPath id="air"><path clip-rule="evenodd" d="M0 0h${W}v${H}h${-W}z${boxes.map(([x, y, w, h]) => `M${x} ${y}h${w}v${h}h${-w}z`).join('')}"/></clipPath></defs>
<style>${style}</style>
${back.join('\n')}
${street.join('\n')}
<g clip-path="url(#air)">${snow.join('\n')}</g>
${front.join('\n')}
</svg>`;
}
