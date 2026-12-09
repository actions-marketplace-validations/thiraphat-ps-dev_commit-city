// Save the stats the district is drawn from.
// usage: GITHUB_TOKEN=... node scripts/fetch-stats.mjs <login> [out/stats.json]
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fetchStats } from '../src/stats.mjs';

const [login, output = 'out/stats.json'] = process.argv.slice(2);
const token = process.env.GITHUB_TOKEN;
if (!login || !token) {
  console.error('usage: GITHUB_TOKEN=... node scripts/fetch-stats.mjs <login> [out/stats.json]');
  process.exit(1);
}
const stats = await fetchStats(login, token);
mkdirSync(dirname(output), { recursive: true });
writeFileSync(output, JSON.stringify(stats));
console.log(`${output}: ${stats.days.length} days, ${stats.repos} repos, ${stats.languages.length} languages`);
