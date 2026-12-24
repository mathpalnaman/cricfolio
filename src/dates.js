const pad = (n) => String(n).padStart(2, "0");
const locale = () => (globalThis.document?.documentElement.lang === "hi" ? "hi-IN" : "en-IN");
const parse = (iso) => new Date(`${iso}T00:00`);
const format = (iso, options) => parse(iso).toLocaleDateString(locale(), options);

/** Date to "2026-01-31", in local time. */
export const toISO = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** The Saturday or Sunday of a weekend. 0 is the coming one (or today, on a Saturday), -1 is the one before. */
export function weekend(weeks, day = "sat", from = new Date()) {
  const date = new Date(from);
  const toSaturday = (6 - date.getDay() + 7) % 7;
  date.setDate(date.getDate() + toSaturday + weeks * 7 + (day === "sun" ? 1 : 0));
  return toISO(date);
}

export const dayName = (iso) => format(iso, { weekday: "short" });
export const dayNumber = (iso) => parse(iso).getDate();
export const monthName = (iso) => format(iso, { month: "short" });
/** "14:30" to "2:30 pm" */
export const clock = (time) => new Date(`2000-01-01T${time}`).toLocaleTimeString(locale(), { hour: "numeric", minute: "2-digit" });
export const longDate = (iso) => format(iso, { weekday: "long", day: "numeric", month: "long" });

export const dateRange = (start, end) => new Intl.DateTimeFormat(locale(), { day: "numeric", month: "short" }).formatRange(parse(start), parse(end));

/** "tomorrow", "in 9 days", or null once it has started. */
export function startsIn(iso, from = new Date()) {
  const days = Math.round((parse(iso) - parse(toISO(from))) / 86400000);
  return days < 0 ? null : new Intl.RelativeTimeFormat(locale(), { numeric: "auto" }).format(days, "day");
}
