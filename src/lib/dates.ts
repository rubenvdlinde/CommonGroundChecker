/**
 * Time zone in which every date in the UI is shown. Fixing it keeps the
 * server render (container time zone) and the browser render identical.
 */
export const DISPLAY_TIME_ZONE = "Europe/Amsterdam";

const dateTimeFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: DISPLAY_TIME_ZONE,
});

/** Formats an ISO timestamp as a Dutch date and time, e.g. "5-3-2026, 10:05:04". */
export function formatDateTime(value: string | number | Date): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Invalid Date" : dateTimeFormat.format(date);
}

const dateFormat = new Intl.DateTimeFormat("nl-NL", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: DISPLAY_TIME_ZONE,
});

/** Formats an ISO timestamp as a Dutch date, e.g. "5-3-2026". */
export function formatDate(value: string | number | Date): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Invalid Date" : dateFormat.format(date);
}
