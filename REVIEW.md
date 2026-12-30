# Reviewing the data

Every Monday morning, GitHub visits the official pages behind this site. If a page changed, a link broke or a link moved, it opens one issue titled like “Source check: 3 pages changed”. It never edits the site. A person checks every change.

## When a school is flagged

1. **Open the official page** from the issue. The issue quotes some of the new wording, but read the whole page.
2. **Compare it with the site.** Open the school's card and “See details”, and check requirements, GPA, tests, tuition, deadlines and experiences.
3. **Update what's different.** The README's “How to update the school data” says which file holds what. If the page is unclear, say so on the site rather than guess.
4. **Update the “checked” date**, even if nothing needed fixing. Only do this for pages you actually read. See the table below.
5. **Add a changelog entry** under “What's new” in `public/index.html` if a student would notice the change.
6. **Push to a branch**, check the Vercel preview, merge into `main`, then tick the item and close the issue.

For a broken or moved link, find the right official page, read it, and replace the link in the data file.

## Where the “checked” dates are

A card shows the oldest date among that school's details, GPA method and experiences. So it only moves forward once all of them have been rechecked.

| Data | Date for one school | Date for all of them |
| --- | --- | --- |
| Canadian school | its date in `CHECKED`, in `schools-canada.js` | |
| Seats for Ontario residents | add `chk:'July 5, 2027',` inside its entry in `SEATS`, in `schools-canada.js` | `SEATS_CHECKED` |
| School abroad | add `chk:'July 5, 2027',` right after its `id` in `schools-abroad.js` | `US_CHECKED`, `INTL_CHECKED` |
| GPA method | add `chk:'July 5, 2027',` at the start of its entry in `gpa-methods.js` | `GPA_CHECKED` |
| Experiences | add `chk:'July 5, 2027',` at the start of its entry in `experiences.js` | `EXP_CHECKED` |
| Tests | | `TESTS_CHECKED` in `tests.js` |
| uOttawa programs | `chk` on the program, in `uottawa-programs.js` | |

After 6 months without a check, the site shows “May be out of date” by itself.

## Every July: full refresh

Do this in early July, before application cycles open. Don't wait for an issue.

- [ ] Every Canadian school: requirements, GPA, tests, seats and tuition
- [ ] Every school abroad, and the exchange rates (`FX` and `FX_DATE`)
- [ ] All deadlines, for the new cycle
- [ ] Casper, Canadian DAT and American DAT: dates, fees and rules
- [ ] The new uOttawa catalogue: courses and programs
- [ ] Pages listed as “couldn't be read” in the latest check
- [ ] Every “checked” date, and a changelog entry

## What the weekly check can miss

- **Some sites refuse automated visits.** The issue and the run's summary list them under “couldn't be read”. Open those by hand.
- **Dates are ignored unless the sentence is about something that matters**, such as a deadline, application, interview, test or fee.
- **Individual uOttawa course pages** aren't visited, only the program pages and the main course list.
- **GitHub can pause scheduled checks** after 60 days with no activity in the repository. To turn it back on: Actions, Source check, Enable workflow.

To run it any time: Actions, Source check, Run workflow.
