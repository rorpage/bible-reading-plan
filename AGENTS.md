# New City Family Bible Reading Plan

A web page and JSON API for the New City Church "Big Story" Family Bible Reading Plan. The page shows today's reading, a week-by-week schedule, the 12-month roadmap, the "How to Use This Plan" section, and the six covenant epochs. The data was transcribed from the church's printed booklet (PDF). The site is hosted on Vercel.

## Communication rules

These rules apply to everything you write: replies, code, comments, commit messages, and docs.

- Use plain, literal language. Never use idioms, figures of speech, metaphors, slang, or clever wording.
- Never use Unicode characters such as em dashes, en dashes, ellipsis characters, smart quotes, arrows, or emoji. Use plain ASCII.
- Use the Oxford comma.

## Files

- `data/plan.json`: all plan content. This file is the only source of truth. Edit it directly to fix or change readings. There is no generator script.
- `api/plan.js`: a Vercel serverless function (CommonJS) that serves `data/plan.json`.
- `api/today.js`: a Vercel serverless function (CommonJS) that returns today's reading, using the date in Indianapolis (`America/Indiana/Indianapolis`).
- `api/_display.js`: shared code for both functions that builds the response for one date and the `display` object. Vercel does not serve files in `api/` whose names start with `_`.
- `index.html`: the whole front end (HTML, CSS, and vanilla JavaScript). No build step, no frameworks, and no dependencies. It gets its content from `/api/plan` and today's reading from `/api/today`.
- `README.md`: overview, API reference, and setup for people who visit the repository. Update it when the API or features change.
- `.vercelignore`: keeps the source PDF out of deployments.

## Data shape (`data/plan.json`)

- Top level: `title`, `subtitle`, `podcastUrl`, `theologicalVision`, `covenantEpochs`, `sources`, `howToUse`, `months`, `weeks`, and `appendix`.
- `weeks`: 52 entries. Each has `week`, `title`, `books`, `startDate`, `endDate`, `podcasts`, an optional `note`, and `days`.
- `days`: 6 entries per week, Monday through Saturday. Each has `week` (the parent week number), `date`, `day`, `passage`, `redemptiveFocus`, `kidsLine`, and `podcast`.
- Dates are ISO `YYYY-MM-DD`. Week 1 starts on a Monday and week 52 ends on a Saturday. The current data runs from 2027-01-04 to 2028-01-01. To reuse the plan for another year, change the dates in `plan.json`. There are no Sunday readings.
- Every Saturday reading is a Psalm.
- `podcast` is the Big Story episode id in the form `WW:DD` (for example, `11:03` is week 11, day 3).
- Verse ranges use a plain hyphen (`Genesis 1:1-27`), not a dash character.
- If you change dates or add or remove days, keep the rules above true. The page and the API depend on them.

## How it works

- Every API response has status 200 and a `display` object with three non-empty strings: `title`, `subtitle`, and `text`. This is for clients that cannot run logic, such as MagicMirror. There is no `error` field and no 404. `api/_display.js` builds `display` and is shared by both functions. Keep `display` always present when you change the API.
- `GET /api/plan` returns the whole plan. `?week=N` returns one week. `?date=YYYY-MM-DD` returns the same shape as `/api/today` for that date. A missing week or a bad date returns only `display`, which explains the problem. Responses are cached at the Vercel edge for one day.
- `GET /api/today` finds today's date in Indianapolis (`America/Indiana/Indianapolis`, EST/EDT) with `toLocaleDateString` and returns `{ date, restDay: false, week, reading, display }`, where `week` has no `days` array. On Sundays during the plan it returns `{ date, restDay: true, message, display }`, and `display` names Monday's reading. Before or after the plan it returns `{ date, restDay: false, display }`. The cache is 5 minutes so the answer changes soon after midnight in Indianapolis. Do not cache it longer.
- The page loads `/api/plan` and `/api/today` at the same time. It uses `todayResponse.date` (Indianapolis time) as "today" everywhere: the today box, the highlighted table row, and the week picker. It never uses the visitor's own clock.
- The today box: on a reading day it shows `todayResponse.reading`. On Sunday it shows `todayResponse.message` and then the next reading (Monday). Before the plan starts it shows the start date and the first reading. After the plan ends it shows a closing message.
- The week picker opens on today's week, or on the week of the next reading when there is no reading today.

## Running

- Local: run `vercel dev` (Vercel CLI), then open http://localhost:3000. Opening `index.html` as a file does not work, because the page needs the `/api/plan` function.
- Production: Vercel serves `index.html` as a static file and `api/plan.js` as a function with no configuration. No environment variables are needed.

## Style rules

- The theme copies https://newcityindy.org/ (a Squarespace site). The colors are CSS variables at the top of `index.html`: off-white `#fcfcfc` background, dark slate `#2c393e` text (the `--black` variable), gold-tan accent `#ebdcb9`, light accent `#f8f3e7`, and dark gray `#555`.
- The church site uses the Typekit fonts "calluna" (body) and "calluna-sans" (headings), which only load on the church's own domain. This site uses Alegreya and Alegreya Sans from Google Fonts as the closest free match, and Poppins for small meta text.
- Buttons are dark slate with white, uppercase, bold text and `letter-spacing: .3em`, like the church site.
- The header is dark slate with the church's yellow horizontal logo, which loads from the church's Squarespace CDN.
- The top section is white. The title is "Big Story Bible Reading Plan", with the "road to new creation" image (from the church's Squarespace CDN) to its left. The description is under the title. A small `ResizeObserver` script sets the image height to the height of the title and the description together. On narrow screens the image goes above the text at a fixed height. The today box comes next: it is the full width of the page content, uses the light accent background, and has larger text, because it is the main focus of the page.
- The footer has the gold-tan accent background with `#646464` text.
- Saturday rows use the light accent background.
- Do not put a year in titles or page text. Only the dates in `plan.json` name a year.
- Keep it simple: no frameworks, no build tools, and no new files unless needed.
- Any text from `plan.json` that goes into `innerHTML` must pass through the `esc()` helper in `index.html`. Use `textContent` where you can.
