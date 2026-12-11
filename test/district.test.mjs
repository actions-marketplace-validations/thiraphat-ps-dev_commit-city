import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../src/stats.mjs';
import { renderDistrict } from '../src/district.mjs';
import { textWidth } from '../src/font.mjs';

const days = (start, counts) => counts.map((count, i) => ({ date: new Date(Date.parse(start) + i * 864e5).toISOString().slice(0, 10), count }));
const stats = (over = {}) => ({ login: 'octocat', joined: '2019-10-28', followers: 0, prs: 3, issues: 0, repos: 2, stars: 0, languages: [{ name: 'TypeScript', color: '#3178c6', size: 70 }, { name: 'CSS', color: '#663399', size: 30 }], days: days('2026-11-01', [1, 2, 0, 4, 5, 6, 0, 1, 1]), ...over });

test('summarize counts totals, the best day and both streaks', () => {
  const s = summarize(days('2026-11-01', [1, 2, 0, 4, 5, 6, 0, 1, 1]), '2026-11-09');
  assert.equal(s.total, 20);
  assert.equal(s.best.count, 6);
  assert.deepEqual(s.longest, { length: 3, start: '2026-11-04', end: '2026-11-06' });
  assert.equal(s.current, 2);
});

test('a quiet today does not break the streak yet, a quiet yesterday does', () => {
  assert.equal(summarize(days('2026-11-01', [1, 1, 0]), '2026-11-03').current, 2);
  assert.equal(summarize(days('2026-11-01', [1, 0, 0]), '2026-11-03').current, 0);
  assert.equal(summarize(days('2026-11-01', [1, 1, 5]), '2026-11-02').current, 2); // days after today are ignored
});

test('the district is one self-contained svg, with or without data', () => {
  for (const s of [stats(), stats({ languages: [], days: [], prs: 0, repos: 0 }), stats({ login: 'a-very-long-login-name-that-goes-on-and-on' })]) {
    const svg = renderDistrict(s, { date: new Date('2026-11-09T12:00:00Z'), theme: 'snow' });
    assert.match(svg, /^<svg [^>]*viewBox="0 0 440 142"/);
    assert.ok(svg.trimEnd().endsWith('</svg>'));
    assert.doesNotMatch(svg, /NaN|undefined|<text|href=/);
  }
});

test('text is measured in pixels', () => {
  assert.equal(textWidth('AB'), 7);
  assert.equal(textWidth('1', 3), 9);
});
