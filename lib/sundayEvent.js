const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const MONTH_SHORT_UPPER = [
  "JAN", "FEB", "MAR", "APR", "MAY", "JUN",
  "JUL", "AUG", "SEP", "OCT", "NOV", "DEC",
];

const MONTH_SHORT_TITLE = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Computes the Sunday event schedule in IST (+05:30):
 * - Monday 00:00:00 IST -> Saturday 23:59:59.999 IST:
 *     isSunday = false, targetTimestamp = upcoming Sunday 00:00:00.000 IST
 * - Sunday 00:00:00 IST -> Sunday 23:59:59.999 IST:
 *     isSunday = true (announcement bar + countdown hidden all day Sunday; resumes Monday 00:00:00 IST)
 */
export function getUpcomingSundayEvent(nowMs = Date.now()) {
  const istNow = new Date(nowMs + IST_OFFSET_MS);
  const dayOfWeek = istNow.getUTCDay(); // 0 = Sunday, 1 = Monday, ..., 6 = Saturday
  const isSunday = dayOfWeek === 0;
  const daysUntilSunday = (7 - dayOfWeek) % 7;

  const targetIstDate = new Date(
    Date.UTC(
      istNow.getUTCFullYear(),
      istNow.getUTCMonth(),
      istNow.getUTCDate() + daysUntilSunday,
      0,
      0,
      0,
      0
    )
  );

  const year = targetIstDate.getUTCFullYear();
  const monthIdx = targetIstDate.getUTCMonth();
  const dateNum = targetIstDate.getUTCDate();
  const monthPadded = String(monthIdx + 1).padStart(2, "0");
  const dayPadded = String(dateNum).padStart(2, "0");

  return {
    isSunday,
    targetTimestamp: targetIstDate.getTime() - IST_OFFSET_MS,
    shortDateUpper: `${MONTH_SHORT_UPPER[monthIdx]} ${dateNum}`,
    shortDateTitle: `${MONTH_SHORT_TITLE[monthIdx]} ${dateNum}`,
    displayDate: `Sunday, ${MONTH_SHORT_TITLE[monthIdx]} ${dateNum}`,
    isoDate: `${year}-${monthPadded}-${dayPadded}`,
  };
}
