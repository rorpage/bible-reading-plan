// GET /api/today -> today's reading, where "today" is the date in Indianapolis (America/Indiana/Indianapolis, EST/EDT).
// Always status 200 with a `display` object (see _display.js), including on Sundays and outside the plan.
const { dayResponse } = require('./_display');

const TIME_ZONE = 'America/Indiana/Indianapolis';
// en-CA formats dates as YYYY-MM-DD, which matches the dates in plan.json.
const indianapolisDate = (now) => now.toLocaleDateString('en-CA', { timeZone: TIME_ZONE });
const indianapolisWeekday = (now) => now.toLocaleDateString('en-US', { timeZone: TIME_ZONE, weekday: 'long' });

module.exports = (req, res) => {
  const now = new Date();
  // ponytail: short cache so the answer changes within 5 minutes of midnight in Indianapolis.
  res.setHeader('Cache-Control', 'public, s-maxage=300');
  res.json(dayResponse(indianapolisDate(now), indianapolisWeekday(now) === 'Sunday'));
};
