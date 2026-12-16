// GET /api/plan              -> the whole plan
// GET /api/plan?week=12      -> one week
// GET /api/plan?date=2027-03-17 -> the reading for that date, with its week
// Every response has a `display` object (see _display.js) and status 200, even when there is no match.
const { plan, dayResponse, weekDisplay } = require('./_display');

module.exports = (req, res) => {
  const { week, date } = req.query;
  res.setHeader('Cache-Control', 'public, s-maxage=86400');

  if (week) {
    const w = plan.weeks.find((x) => x.week === Number(week));
    if (w) return res.json({ ...w, display: weekDisplay(w) });
    return res.json({ display: { title: 'No such week', subtitle: `Week "${week}" is not in the plan.`, text: 'Use a week number from 1 to 52.' } });
  }

  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(date + 'T12:00:00Z'))) {
      return res.json({ date, restDay: false, display: { title: 'Not a date', subtitle: `"${date}" is not a date.`, text: 'Use a date in the form YYYY-MM-DD.' } });
    }
    const isSunday = new Date(date + 'T12:00:00Z').getUTCDay() === 0;
    return res.json(dayResponse(date, isSunday));
  }

  res.json({ ...plan, display: { title: plan.title, subtitle: plan.subtitle, text: `${plan.weeks.length} weeks, from ${plan.weeks[0].startDate} to ${plan.weeks[plan.weeks.length - 1].endDate}.` } });
};
