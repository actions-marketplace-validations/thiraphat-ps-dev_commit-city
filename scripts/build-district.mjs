// Build the stats district from saved stats (see scripts/fetch-stats.mjs).
// usage: node scripts/build-district.mjs [out/stats.json] [out/district.svg] [theme: auto|night|snow|newyear]
import { readFileSync, writeFileSync } from 'node:fs';
import { renderDistrict } from '../src/district.mjs';

const [input = 'out/stats.json', output = 'out/district.svg', theme = 'auto'] = process.argv.slice(2);
const svg = renderDistrict(JSON.parse(readFileSync(input, 'utf8')), { theme });
writeFileSync(output, svg);
console.log(`${output}: ${(svg.length / 1024).toFixed(1)} KB`);
