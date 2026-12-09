# commit-city

Your year on GitHub, built as a pixel city at night.

![A year of contributions as a pixel city at night](https://raw.githubusercontent.com/thiraphat-ps-dev/commit-city/output/city.svg)

Every week of the last year is a building. The more you committed that week, the taller it stands; the more days you showed up, the more of its windows are lit. Your three busiest weeks get blinking antennas, and this week, which isn't over yet, is still going up under a crane. Stars twinkle, windows flicker, cars cross, the city shimmers upside down in the river, and the moon is in tonight's phase.

It is one animated SVG, rebuilt every day by a GitHub Action, that you show in your profile README like any image.

## Seasons

Through December the city gets snow on its roofs and in the air, and from 26 December to 7 January the sky fills with fireworks for the new year. It happens by itself (`theme: auto`), or you can hold one.

![The city at night, in the snow, and on New Year's Eve](docs/demo.gif)

## The stats district

The numbers a profile usually shows as cards, as one more street of the same city. It is the same width as the city, so the two stack.

![Totals on a billboard, languages as a tower, a window for every day of the streak](https://raw.githubusercontent.com/thiraphat-ps-dev/commit-city/output/district.svg)

- **The billboard** carries your totals: contributions since you joined and in the last year, pull requests, stars, repositories, your best day. Rows that would read zero are left off.
- **The tower** is built out of your languages, a storey per share of the code in your public repositories, each lit in its own colour.
- **The block** has a window for every day of the last 18 weeks, brighter the busier the day, and today's blinks. The flame beside your current streak burns while the streak does.

It follows the same seasons, and the lettering is a pixel font drawn into the SVG, so it looks the same everywhere. Ask for it with `stats_outputs` (below).

## Put it on your profile

1. In your profile repository (the one named after you), add `.github/workflows/commit-city.yml`:

   ```yaml
   name: commit-city
   on:
     schedule:
       - cron: '0 0 * * *' # every day
     workflow_dispatch:
   permissions:
     contents: write
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: thiraphat-ps-dev/commit-city@v1
           with:
             github_user_name: ${{ github.repository_owner }}
             outputs: dist/city.svg
             stats_outputs: dist/district.svg # leave this line out for the city alone
         - name: Put it on the output branch
           run: |
             cd dist
             git init -q -b output
             git add .
             git -c user.name='github-actions[bot]' -c user.email='41898282+github-actions[bot]@users.noreply.github.com' commit -qm 'Build the city'
             git push -fq "https://x-access-token:${{ github.token }}@github.com/${{ github.repository }}.git" output
   ```

2. Run it once from the Actions tab (**commit-city → Run workflow**).

3. Add the city to your `README.md`, with your user name in both places:

   ```markdown
   ![My year on GitHub as a pixel city](https://raw.githubusercontent.com/YOUR-NAME/YOUR-NAME/output/city.svg)
   ![My GitHub stats as a street of that city](https://raw.githubusercontent.com/YOUR-NAME/YOUR-NAME/output/district.svg)
   ```

## Inputs

| Input | Default | |
|---|---|---|
| `github_user_name` | (required) | Whose contributions to build from |
| `github_token` | `${{ github.token }}` | The workflow's own token reads public contributions. To count private ones too, pass a personal token with `read:user` |
| `outputs` | `dist/city.svg` | Where to write the SVG, one path per line |
| `stats_outputs` | (none) | Where to write the stats district, one path per line. Empty skips it |
| `theme` | `auto` | `auto` (snow in December, fireworks round New Year), `night`, `snow` or `newyear` |

## Run it yourself

No dependencies, just Node 20 or newer:

```sh
gh api graphql -f query='query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount date weekday}}}}}}' -F login=YOUR-NAME > data.json
node scripts/build.mjs data.json city.svg YOUR-NAME   # add snow or newyear to try a season
```

`node scripts/sample.mjs sample.json 150` makes up a quieter year to try it on.

The stats district:

```sh
GITHUB_TOKEN=$(gh auth token) node scripts/fetch-stats.mjs YOUR-NAME stats.json
node scripts/build-district.mjs stats.json district.svg
```

## License

MIT
