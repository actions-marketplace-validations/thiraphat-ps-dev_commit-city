// A tiny pixel font (5 rows tall, mostly 3 wide), drawn as rects so the SVG needs no font at all:
// an <img> in a README can't load one, and system monospace never lands on the pixel grid.

const G = {
  A: '.#./#.#/###/#.#/#.#',
  B: '##./#.#/##./#.#/##.',
  C: '.##/#../#../#../.##',
  D: '##./#.#/#.#/#.#/##.',
  E: '###/#../##./#../###',
  F: '###/#../##./#../#..',
  G: '.##/#../#.#/#.#/.##',
  H: '#.#/#.#/###/#.#/#.#',
  I: '###/.#./.#./.#./###',
  J: '..#/..#/..#/#.#/.#.',
  K: '#.#/#.#/##./#.#/#.#',
  L: '#../#../#../#../###',
  M: '#...#/##.##/#.#.#/#...#/#...#',
  N: '#..#/##.#/#.##/#..#/#..#',
  O: '.#./#.#/#.#/#.#/.#.',
  P: '##./#.#/##./#../#..',
  Q: '.#./#.#/#.#/.#./..#',
  R: '##./#.#/##./#.#/#.#',
  S: '.##/#../.#./..#/##.',
  T: '###/.#./.#./.#./.#.',
  U: '#.#/#.#/#.#/#.#/###',
  V: '#.#/#.#/#.#/#.#/.#.',
  W: '#...#/#...#/#.#.#/##.##/#...#',
  X: '#.#/#.#/.#./#.#/#.#',
  Y: '#.#/#.#/.#./.#./.#.',
  Z: '###/..#/.#./#../###',
  0: '###/#.#/#.#/#.#/###',
  1: '.#./##./.#./.#./###',
  2: '###/..#/###/#../###',
  3: '###/..#/###/..#/###',
  4: '#.#/#.#/###/..#/..#',
  5: '###/#../###/..#/###',
  6: '###/#../###/#.#/###',
  7: '###/..#/..#/..#/..#',
  8: '###/#.#/###/#.#/###',
  9: '###/#.#/###/..#/###',
  ' ': '../../../../..',
  '.': './././././#',
  ',': '../../../.#/#.',
  ':': './#/./#/.',
  '-': '.../.../###/.../...',
  _: '.../.../.../.../###',
  '+': '.../.#./###/.#./...',
  '/': '..#/..#/.#./#../#..',
  '%': '#.#/..#/.#./#../#.#',
  '#': '#.#/###/#.#/###/#.#',
  "'": '#/#/././.',
  '!': '#/#/#/./#',
  '?': '###/..#/.#./.../.#.',
};
const glyph = (ch) => (G[ch] ?? G['?']).split('/');

/** How wide `str` is, in pixels, at `scale`. */
export function textWidth(str, scale = 1) {
  const s = String(str).toUpperCase();
  let w = 0;
  for (const ch of s) w += glyph(ch)[0].length + 1;
  return Math.max(0, w - 1) * scale;
}

/** `str` as rects with its top-left at (x, y). align: 'start' | 'end' | 'middle'. */
export function text(x, y, str, fill, { scale = 1, align = 'start', extra = '' } = {}) {
  const s = String(str).toUpperCase();
  if (align === 'end') x -= textWidth(s, scale);
  else if (align === 'middle') x -= Math.round(textWidth(s, scale) / 2);
  let d = '';
  let cx = x;
  for (const ch of s) {
    const rows = glyph(ch);
    rows.forEach((row, r) => {
      // one path segment per run of lit pixels
      for (let c = 0; c < row.length; c++) {
        if (row[c] !== '#') continue;
        let e = c;
        while (row[e + 1] === '#') e++;
        d += `M${cx + c * scale} ${y + r * scale}h${(e - c + 1) * scale}v${scale}h${-(e - c + 1) * scale}z`;
        c = e;
      }
    });
    cx += (rows[0].length + 1) * scale;
  }
  return d ? `<path d="${d}" fill="${fill}"${extra}/>` : '';
}
