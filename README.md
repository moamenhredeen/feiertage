# Feiertage in Deutschland

A monthly calendar of the public holidays in Germany, for every Bundesland.

- Pick a Bundesland on a small tile map of Germany. The city of Augsburg has its own entry because of the Friedensfest.
- See how many holidays each Bundesland has, and which months have any.
- Jump to the current month or to the next holiday.
- Find Brückentage: workdays between two free days, with the length of the break you get.
- Click a holiday to read about it on the German Wikipedia.
- Share or bookmark a view: the address contains the Bundesland and month, e.g. `?land=BY&monat=2027-05`.
- Light and dark theme. The first visit follows the system setting.
- Use the left and right arrow keys to change the month.

There is no backend and no API. The holidays are calculated in the browser.

## Development

Requires Node.js 22.17 or newer.

```sh
npm install
npm run dev      # start the development server
npm run check    # type check
npm run build    # build the static site into build/
npm run preview  # preview the built site
```

## Project structure

| File | Purpose |
| --- | --- |
| `src/routes/+page.svelte` | The whole page: calendar, months, holiday list and tile map |
| `src/routes/layout.css` | Colors of both themes |
| `src/lib/feiertage.js` | Holidays and Brückentage for a year and Bundesland |
| `src/lib/wikipedia.js` | Wikipedia link for each holiday |

Built with [SvelteKit](https://svelte.dev/docs/kit), [Tailwind CSS](https://tailwindcss.com) and [feiertagejs](https://github.com/sfakir/feiertagejs).

## About the data

The dates come from `feiertagejs`. Some details to know:

- **Berlin:** the one-off holidays on 8 May 2020, 8 May 2025 and 17 June 2028 are missing in `feiertagejs`, so they are added in `src/lib/feiertage.js`.
- **Bayern:** Mariä Himmelfahrt (15 August) is shown for the whole state, but it is only a holiday in municipalities with a mostly Catholic population.
- **Sachsen and Thüringen:** Fronleichnam is only a holiday in some municipalities and is not shown.
- **Brandenburg:** Ostersonntag and Pfingstsonntag are official holidays and are counted.
- The calendar starts in 2017, because the rules for earlier years are not fully covered.

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages, see `.github/workflows/deploy.yml`. In the repository settings, **Pages → Source** must be set to **GitHub Actions**.
