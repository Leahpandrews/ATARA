// Build "add to calendar" links + an .ics data URL for a single event.
// Pure, client-side, no OAuth — the user approves the event in their own calendar.
// event: { title, description, location?, start, end, allDay }
// start/end: ISO string or Date.

const pad = (n) => String(n).padStart(2, "0");

const toDate = (d) => (d instanceof Date ? d : new Date(d));

// Google format: YYYYMMDDTHHMMSSZ (timed) or YYYYMMDD (all-day)
const googleFmt = (d, allDay) => {
  const dt = toDate(d);
  if (isNaN(dt)) return "";
  if (allDay) return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}`;
  return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth() + 1)}${pad(dt.getUTCDate())}T${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}${pad(dt.getUTCSeconds())}Z`;
};

// For an all-day event, the end is the day after start (exclusive)
const allDayEnd = (d) => {
  const dt = toDate(d);
  dt.setUTCDate(dt.getUTCDate() + 1);
  return googleFmt(dt, true);
};

const escapeIcs = (s) =>
  String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");

export function buildCalendarLinks(event) {
  const title = event.title || "Untitled event";
  const description = event.description || "";
  const location = event.location || "";
  const start = event.start;
  const allDay = !!event.allDay;
  const end = event.end || start;
  const enc = encodeURIComponent;

  const gStart = googleFmt(start, allDay);
  const gEnd = allDay ? allDayEnd(start) : googleFmt(end, allDay);

  const google = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${enc(title)}&dates=${gStart}/${gEnd}&details=${enc(description)}&location=${enc(location)}`;

  const startISO = toDate(start).toISOString();
  const endISO = toDate(end).toISOString();
  const outlook = `https://outlook.live.com/calendar/0/deeplink/compose?rru=addevent&path=/calendar/action/compose&startdt=${enc(startISO)}&enddt=${enc(endISO)}&subject=${enc(title)}&body=${enc(description)}&location=${enc(location)}`;

  const dtstamp = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const icsLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ATARA//Second Brain//EN",
    "BEGIN:VEVENT",
    `UID:${Date.now()}@ataraapp.com`,
    `DTSTAMP:${dtstamp}`,
    allDay ? `DTSTART;VALUE=DATE:${googleFmt(start, true)}` : `DTSTART:${googleFmt(start, false)}`,
    allDay ? `DTEND;VALUE=DATE:${allDayEnd(start)}` : `DTEND:${googleFmt(end, false)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    location ? `LOCATION:${escapeIcs(location)}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter(Boolean);
  const ics = icsLines.join("\r\n");
  const icsUrl = `data:text/calendar;charset=utf8,${enc(ics)}`;

  return { google, outlook, icsUrl, ics };
}