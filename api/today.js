// GET /api/today -> today's reading, where "today" is the date in America/New_York (EST/EDT).
const plan = require('../data/plan.json');

// en-CA formats dates as YYYY-MM-DD, which matches the dates in plan.json.
const newYorkDate = (now) => now.toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
const newYorkWeekday = (now) => now.toLocaleDateString('en-US', { timeZone: 'America/New_York', weekday: 'long' });

module.exports = (req, res) => {
  const now = new Date();
  const date = newYorkDate(now);
  // ponytail: short cache so the answer changes within 5 minutes of midnight Eastern.
  res.setHeader('Cache-Control', 'public, s-maxage=300');

  if (newYorkWeekday(now) === 'Sunday') {
    return res.json({ date, restDay: true, message: "It's Sunday! No reading today. Rest and worship with your church family." });
  }

  for (const w of plan.weeks) {
    const reading = w.days.find((d) => d.date === date);
    if (reading) {
      const { days, ...week } = w;
      return res.json({ date, restDay: false, week, reading });
    }
  }

  res.status(404).json({ date, error: 'No reading for today. The plan runs from ' + plan.weeks[0].startDate + ' to ' + plan.weeks[plan.weeks.length - 1].endDate + '.' });
};
