# Predental Guide

A website for students applying to dental school. You enter your courses and GPA, and it shows which Canadian dental schools you match and what's missing at the rest. It also covers accredited schools abroad, deadlines, admission tests, an experience log and short practice questions.

It's a plain website: HTML, CSS and JavaScript, with no build step, accounts or database. What students enter is saved only in their own browser.

## How the files are organized

Everything visitors can load is in `public/`.

| Where | What's in it |
| --- | --- |
| `public/index.html` | The text and layout of every page, including the changelog |
| `public/privacy.html` | The Privacy page |
| `public/css/styles.css` | Colours, spacing and layout |
| `public/data/` | School, course, deadline and test data. **Most updates happen here.** |
| `public/js/` | How the site works, about one file per page or feature |
| `public/images/`, `favicon.*`, `apple-touch-icon.png` | Share preview image and icons |
| `public/fonts/`, `public/vendor/` | Fonts, the 3D globe library and the PDF reader, kept here so nothing loads from other sites |
| `vercel.json` | Hosting settings |
| `REVIEW.md` | How to review a page the weekly check flagged, and the July refresh |
| `scripts/check-sources.mjs` | The weekly check of official pages, run by `.github/workflows/source-check.yml` |

The scripts are listed at the bottom of `index.html`: data first, then the app. They share names, so keep that order.

## How to update the school data

| To change | Edit |
| --- | --- |
| A Canadian school's requirements, GPA or sources | `data/schools-canada.js` |
| A school abroad, or the exchange rates | `data/schools-abroad.js` |
| A deadline | `data/deadlines.js` |
| Which tests a school takes, or study resources | `data/tests.js` |
| What a school says about experiences | `data/experiences.js` |
| How a Canadian school calculates GPA | `data/gpa-methods.js`, and `js/gpa-estimates.js` for the rules behind the estimates |
| uOttawa courses | `data/uottawa-courses.js` |
| uOttawa programs | `data/uottawa-programs.js` |
| Practice questions | `data/practice-questions.js` |
| Pin locations on the globe | `data/school-locations.js` |

1. Find the school by its short id, like `toronto` or `ubc`. The same id is used in every data file.
2. Change only the text between the quotes. Keep the quotes, commas and brackets. Inside a value, write an apostrophe as `’`, because a straight `'` ends the text.
3. Update the checked date. For Canadian schools it's `CHECKED`, at the bottom of `data/schools-canada.js`. Other data files have a line ending in `_CHECKED`, and `REVIEW.md` shows how to date one school at a time. After 6 months the site adds “May be out of date” by itself.
4. If seats or residency rules changed, update the school in `SEATS` too, at the bottom of `data/schools-canada.js`. It fills the “Seats open to Ontario residents” box on the card. Schools abroad use their seats row, or a `seat` entry if the number is shared or limited. Never guess a number.
5. If the change is worth telling students about, add it under “What's new” in `index.html`, and move the previous entry into “Older updates”.

### Example: a deadline

```js
{s:'dal', t:'Applications open', d:'2026-07-15'},
```

`s` is the school, `t` is the text and `d` is the date (year-month-day). For a period, add `e` for the last day. If the year isn't confirmed, use `when:'May'` and explain why in `w`, instead of `d`. It then shows under “Not confirmed yet” and isn't added to calendars.

### Adding a school

A new school needs an entry in its schools file and in `school-locations.js`. A Canadian one also needs entries in `CHECKED`, `SEATS`, `gpa-methods.js` and `experiences.js`. The "10 Canadian schools" wording is typed directly in `index.html` and `js/schools.js` (and so is the number of schools abroad, on the About page), so update it there too.

## Transcript import

`js/transcript-parser.js` turns the text of a uOttawa unofficial transcript into a list of courses. If uOttawa changes its layout or symbols, that's the file to update (`TR_SYM` holds the grade symbols). `js/transcript.js` is the pop-up where students check the list. Transcripts are read in the browser and never sent anywhere, so please keep it that way, and never add a real transcript to this repository.

## Keeping it simple

- Animations are short (0.15 to 0.4 seconds), never loop, and turn off for anyone who has “reduce motion” on. They're in `js/motion.js` and at the end of `css/styles.css`.
- Each page has a title, one sentence and one dark button. Everything else is a light button or a link.
- Green, amber and red are only for status. Everything else is neutral.
- Long explanations go in a folded section, like “Learn more”.
- Missing requirements, eligibility problems, conflicting dates and unconfirmed details always stay on the school cards.

## Publishing changes

Vercel publishes this repository automatically.

- **Push to `main`:** the live site updates in about a minute.
- **Push to any other branch:** Vercel makes a separate preview link. Check it, then merge into `main`.

If a change breaks something, open the project on Vercel, go to Deployments, and use Instant Rollback to bring back the previous version.

## Visitor numbers

Open the project on Vercel and go to Analytics. The counter is the small script at the end of the `<head>` in `index.html` and `privacy.html`. It only works on Vercel, so an error about `/_vercel/insights/script.js` on your own computer is normal.

## Seeing it on your own computer

Opening `index.html` by double-clicking won't work. With [Node.js](https://nodejs.org) installed, run this in the project folder and open the address it shows:

```bash
npx serve public
```

## Changing the site address

The share preview needs the full address. If the site moves to its own domain, replace the old address at the top of `index.html` and `privacy.html`.

## Credits

- Map outlines: [Natural Earth](https://www.naturalearthdata.com/), through world-atlas
- Globe: [globe.gl](https://github.com/vasturiano/globe.gl) (MIT licence)
- PDF reader: [PDF.js](https://mozilla.github.io/pdf.js/) by Mozilla (Apache 2.0 licence)
- Fonts: Figtree and Inter Tight (SIL Open Font License)
