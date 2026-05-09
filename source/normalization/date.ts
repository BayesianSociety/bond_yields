export function toIsoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function daysAgo(days: number, now = new Date()) {
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() - days);
  return toIsoDate(date);
}

export function todayIso(now = new Date()) {
  return toIsoDate(now);
}

export function formatInTimeZone(date: Date, timeZone: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(date);
}
