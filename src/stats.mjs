// Fetch and shape the numbers the stats district draws: totals, streaks, languages.
// No dependencies: Node's own fetch talks to the GitHub GraphQL API.

const gql = async (token, query, variables) => {
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: { authorization: `bearer ${token}`, 'content-type': 'application/json', 'user-agent': 'commit-city' },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GitHub API answered ${res.status} ${res.statusText}`);
  const json = await res.json();
  if (json.errors?.length) throw new Error(json.errors.map((e) => e.message).join('; '));
  return json.data;
};

/** Everything the district needs, in two requests. */
export async function fetchStats(login, token) {
  const head = await gql(
    token,
    `query($login: String!) {
      user(login: $login) {
        login name createdAt
        followers { totalCount }
        pullRequests { totalCount }
        issues { totalCount }
        contributionsCollection { contributionYears }
        repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100, orderBy: { field: STARGAZERS, direction: DESC }) {
          totalCount
          nodes { stargazerCount languages(first: 10, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } } }
        }
      }
    }`,
    { login },
  );
  const user = head.user;
  if (!user) throw new Error(`No user "${login}"`);
  const years = [...user.contributionsCollection.contributionYears].sort();
  const body = years
    .map((y) => `y${y}: contributionsCollection(from: "${y}-01-01T00:00:00Z", to: "${y}-12-31T23:59:59Z") { contributionCalendar { weeks { contributionDays { contributionCount date } } } }`)
    .join('\n');
  const cal = await gql(token, `query($login: String!) { user(login: $login) { ${body} } }`, { login });
  const days = years
    .flatMap((y) => cal.user[`y${y}`].contributionCalendar.weeks.flatMap((w) => w.contributionDays))
    .map((d) => ({ date: d.date, count: d.contributionCount }));

  const langs = new Map();
  for (const repo of user.repositories.nodes)
    for (const { size, node } of repo.languages.edges) {
      const cur = langs.get(node.name) ?? { name: node.name, color: node.color || '#8f8fc8', size: 0 };
      cur.size += size;
      langs.set(node.name, cur);
    }
  return {
    login: user.login,
    name: user.name,
    joined: user.createdAt.slice(0, 10),
    followers: user.followers.totalCount,
    prs: user.pullRequests.totalCount,
    issues: user.issues.totalCount,
    repos: user.repositories.totalCount,
    stars: user.repositories.nodes.reduce((a, r) => a + r.stargazerCount, 0),
    languages: [...langs.values()].sort((a, b) => b.size - a.size),
    days,
  };
}

const iso = (d) => d.toISOString().slice(0, 10);

/** Totals and streaks out of the day-by-day history. `today` is a YYYY-MM-DD string. */
export function summarize(days, today) {
  const past = days.filter((d) => d.date <= today).sort((a, b) => (a.date < b.date ? -1 : 1));
  const yearAgo = iso(new Date(Date.parse(today) - 364 * 864e5));
  let total = 0;
  let year = 0;
  let activeYear = 0;
  let best = { date: today, count: 0 };
  let longest = { length: 0, start: null, end: null };
  let run = 0;
  let runStart = null;
  for (const d of past) {
    total += d.count;
    if (d.date >= yearAgo) {
      year += d.count;
      if (d.count) activeYear++;
    }
    if (d.count > best.count) best = d;
    if (d.count) {
      if (!run) runStart = d.date;
      run++;
      if (run > longest.length) longest = { length: run, start: runStart, end: d.date };
    } else run = 0;
  }
  // the streak is still alive if today hasn't happened yet: count back from yesterday then
  let current = 0;
  let i = past.length - 1;
  if (i >= 0 && past[i].date === today && !past[i].count) i--;
  for (; i >= 0 && past[i].count; i--) current++;
  return { total, year, activeYear, best, longest, current };
}
