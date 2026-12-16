// GET /api/plan              -> the whole plan
// GET /api/plan?week=12      -> one week
// GET /api/plan?date=2027-03-17 -> the reading for that date, with its week
const plan = require('../data/plan.json');

module.exports = (req, res) => {
  const { week, date } = req.query;
  res.setHeader('Cache-Control', 'public, s-maxage=86400');

  if (week) {
    const w = plan.weeks.find((x) => x.week === Number(week));
    return w ? res.json(w) : res.status(404).json({ error: 'Week must be 1-52' });
  }

  if (date) {
    for (const w of plan.weeks) {
      const reading = w.days.find((d) => d.date === date);
      if (reading) {
        const { days, ...weekInfo } = w;
        return res.json({ week: weekInfo, reading });
      }
    }
    return res.status(404).json({ error: 'No reading for that date (Sundays and dates outside the plan have none)' });
  }

  res.json(plan);
};
