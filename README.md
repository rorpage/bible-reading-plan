# New City Family Bible Reading Plan

A web page and JSON API for the New City Church "Big Story" Family Bible Reading Plan: a 52-week reading plan through Scripture for families, with readings Monday through Saturday.

The page shows today's reading (or the next one on Sundays), a week-by-week schedule, the 12-month roadmap, the "Look, Learn, Live" table questions, and the six covenant epochs. Each reading pairs with the daily [New City Big Story podcast](https://www.newcityindy.org/bigstory).

## Setup

Deploy to Vercel (import the repository). No build settings and no environment variables are needed.

## Running locally

```sh
npm i -g vercel
vercel dev
```

Then open http://localhost:3000. Opening `index.html` as a file does not work, because the page loads its data from `/api/plan`.

## API

All endpoints use `GET`, need no authentication, and return JSON.

### The `display` object

Every response has status 200 and a `display` object with three strings: `title`, `subtitle`, and `text`. They are always present and never empty, including on Sundays, for dates outside the plan, and for bad input. Use them when the client cannot run any logic on the response, such as a MagicMirror module that shows values from a JSON path.

```json
"display": {
  "title": "Deuteronomy 6:1-15",
  "subtitle": "Wednesday, March 17 - Week 11: Deuteronomy & The Great Shema",
  "text": "The Shema: Love the Lord with All Your Heart. Hear, O Israel: Love the Lord your God with all your heart!"
}
```

On Sunday, `title` is "Sunday: Rest Day" and `subtitle` and `text` name Monday's reading. Before the plan starts, they show the start date and the first reading. After the plan ends, they show a closing message.

### Whole plan

```sh
curl "http://localhost:3000/api/plan"
```

Returns the full plan: `title`, `subtitle`, `podcastUrl`, `theologicalVision`, `covenantEpochs`, `sources`, `howToUse`, `months`, `weeks`, and `appendix`.

### One week

```sh
curl "http://localhost:3000/api/plan?week=1"
```

```json
{
  "week": 1,
  "title": "Creation, Eden, & the Fall",
  "books": "Genesis & Psalms",
  "startDate": "2027-01-04",
  "endDate": "2027-01-09",
  "podcasts": "01:01-06",
  "days": [
    {
      "week": 1,
      "date": "2027-01-04",
      "day": "Mon",
      "passage": "Genesis 1:1-27, 31",
      "redemptiveFocus": "God Creates a Good World & Man in His Image",
      "kidsLine": "God made everything good, and He made us to know Him!",
      "podcast": "01:01"
    }
  ]
}
```

- `week` (number): 1 to 52
- `books` (string): the books covered that week
- `podcasts` (string): the range of Big Story podcast episodes for the week
- `note` (string, optional): a note about the week (only week 34 has one)
- `days` (array): 6 readings, Monday through Saturday. Every Saturday is a Psalm.
  - `week` (number): the week this day belongs to
  - `date` (string): ISO date
  - `day` (string): `Mon` to `Sat`
  - `passage` (string): the Scripture passage
  - `redemptiveFocus` (string): the redemptive focus
  - `kidsLine` (string): the kids line and big idea
  - `podcast` (string): the Big Story episode id, in the form `week:day`

The response also has a `display` object. A week outside 1 to 52 returns only a `display` object that says so.

### One day

```sh
curl "http://localhost:3000/api/plan?date=2027-03-17"
```

```json
{
  "date": "2027-03-17",
  "restDay": false,
  "week": {
    "week": 11,
    "title": "Deuteronomy & The Great Shema",
    "books": "Deuteronomy & Psalms",
    "startDate": "2027-03-15",
    "endDate": "2027-03-20",
    "podcasts": "11:01-06"
  },
  "reading": {
    "week": 11,
    "date": "2027-03-17",
    "day": "Wed",
    "passage": "Deuteronomy 6:1-15",
    "redemptiveFocus": "The Shema: Love the Lord with All Your Heart",
    "kidsLine": "Hear, O Israel: Love the Lord your God with all your heart!",
    "podcast": "11:03"
  },
  "display": { "title": "Deuteronomy 6:1-15", "...": "..." }
}
```

This is the same shape as `/api/today` below. On a Sunday or a date outside the plan, `week` and `reading` are left out, and `display` says what to show.

### Today's reading

```sh
curl "http://localhost:3000/api/today"
```

"Today" is the current date in Indianapolis (Eastern Time, EST/EDT, `America/Indiana/Indianapolis`), no matter where the caller is.

On Monday through Saturday:

```json
{
  "date": "2027-03-17",
  "restDay": false,
  "week": { "week": 11, "title": "Deuteronomy & The Great Shema", "...": "..." },
  "reading": {
    "week": 11,
    "date": "2027-03-17",
    "day": "Wed",
    "passage": "Deuteronomy 6:1-15",
    "redemptiveFocus": "The Shema: Love the Lord with All Your Heart",
    "kidsLine": "Hear, O Israel: Love the Lord your God with all your heart!",
    "podcast": "11:03"
  },
  "display": { "title": "Deuteronomy 6:1-15", "...": "..." }
}
```

On Sunday:

```json
{
  "date": "2027-01-10",
  "restDay": true,
  "message": "It's Sunday! No reading today. Rest and worship with your church family.",
  "display": {
    "title": "Sunday: Rest Day",
    "subtitle": "Next reading: Monday, January 11 - Week 2: Noah, the Flood, & the Preservation Covenant",
    "text": "It's Sunday! No reading today. Rest and worship with your church family. Next reading: Genesis 6:9-22."
  }
}
```

- `date` (string): today's date in Indianapolis
- `restDay` (boolean): `true` on Sundays during the plan, when there is no reading
- `week` and `reading`: the same shapes as the `?date=` response above. They are left out when there is no reading.
- `display` (object): see [The `display` object](#the-display-object)

Before the plan starts or after it ends, the response has only `date`, `restDay: false`, and `display`. Responses are cached for 5 minutes.

For MagicMirror, point a module that reads JSON values at `/api/today` and show `display.title`, `display.subtitle`, and `display.text`.

## How it is built

- `data/plan.json`: all plan content, transcribed from the printed booklet. Edit this file to change a reading or to move the plan to another year.
- `api/plan.js`: a Vercel serverless function that serves the plan data.
- `api/today.js`: a Vercel serverless function that returns today's reading for the date in Indianapolis.
- `api/_display.js`: shared code that builds the `display` object and the response for one date. Vercel does not serve files in `api/` whose names start with `_`.
- `index.html`: the page, in vanilla HTML, CSS, and JavaScript. Its look follows [newcityindy.org](https://newcityindy.org/).

Plan content by New City Church, Indianapolis.
