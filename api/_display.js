// Shared by api/plan.js and api/today.js. Vercel does not serve files in api/ that start with "_".
//
// Every response gets a `display` object with three plain strings: `title`, `subtitle`, and `text`.
// They are always present and never empty, so a client that cannot run logic (for example
// a MagicMirror module that shows JSON values) can always show them.
const plan = require('../data/plan.json');

const first = plan.weeks[0].days[0];
const lastWeek = plan.weeks[plan.weeks.length - 1];

const longDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });
const weekWithoutDays = ({ days, ...week }) => week;
const findWeek = (date) => plan.weeks.find((w) => w.days.some((d) => d.date === date));
const nextReading = (date) => plan.weeks.flatMap((w) => w.days).find((d) => d.date > date);

const readingDisplay = (reading, week, label) => ({
  title: reading.passage,
  subtitle: `${label}${longDate(reading.date)} - Week ${week.week}: ${week.title}`,
  text: `${reading.redemptiveFocus}. ${reading.kidsLine}`,
});

// The body for one date. Used by /api/today and /api/plan?date=.
// isSunday is passed in because each caller already knows the weekday.
function dayResponse(date, isSunday) {
  const week = findWeek(date);
  if (week) {
    const reading = week.days.find((d) => d.date === date);
    return { date, restDay: false, week: weekWithoutDays(week), reading, display: readingDisplay(reading, week, '') };
  }

  const next = nextReading(date);
  const nextDisplay = next && readingDisplay(next, findWeek(next.date), 'Next reading: ');

  if (isSunday && next && date >= first.date) {
    const message = "It's Sunday! No reading today. Rest and worship with your church family.";
    return { date, restDay: true, message, display: { title: 'Sunday: Rest Day', subtitle: nextDisplay.subtitle, text: `${message} Next reading: ${next.passage}.` } };
  }
  if (next) {
    return { date, restDay: false, display: { title: `The plan starts ${longDate(first.date)}`, subtitle: nextDisplay.subtitle, text: `First reading: ${first.passage}. ${first.redemptiveFocus}.` } };
  }
  return { date, restDay: false, display: { title: 'The reading plan is complete', subtitle: `The plan ended ${longDate(lastWeek.endDate)}.`, text: 'Thank you for reading the Big Story with us.' } };
}

function weekDisplay(week) {
  return { title: `Week ${week.week}: ${week.title}`, subtitle: `${longDate(week.startDate)} to ${longDate(week.endDate)}`, text: week.days.map((d) => `${d.day}: ${d.passage}`).join(' | ') };
}

module.exports = { plan, dayResponse, weekDisplay };
