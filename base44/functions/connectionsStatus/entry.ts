import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

const DRIVE_ID = "6a58f678edae0ac85b8f0cd0";
const CALENDAR_ID = "6a58f7239b9f119afcee6f96";
const GMAIL_ID = "6ad26fdafaa101d7612e2549";

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const status = {
      drive: { connected: false },
      calendar: { connected: false },
      gmail: { connected: false },
    };

    // Google Drive
    try {
      const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(DRIVE_ID);
      const r = await fetch(
        'https://www.googleapis.com/drive/v3/files?pageSize=5&fields=files(id,name,mimeType)&q=trashed=false',
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (r.ok) {
        const j = await r.json();
        status.drive = {
          connected: true,
          files: (j.files || []).map((f) => ({ id: f.id, name: f.name, mimeType: f.mimeType })),
        };
      }
    } catch (e) {
      /* not connected */
    }

    // Google Calendar
    try {
      const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(CALENDAR_ID);
      const timeMin = encodeURIComponent(new Date().toISOString());
      const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=5&singleEvents=true&orderBy=startTime&timeMin=${timeMin}`;
      const r = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } });
      if (r.ok) {
        const j = await r.json();
        status.calendar = {
          connected: true,
          events: (j.items || []).map((ev) => ({
            id: ev.id,
            summary: ev.summary,
            start: ev.start ? (ev.start.dateTime || ev.start.date) : null,
          })),
        };
      }
    } catch (e) {
      /* not connected */
    }

    // Gmail
    try {
      const { accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(GMAIL_ID);
      const r = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (r.ok) {
        const j = await r.json();
        status.gmail = { connected: true, emailAddress: j.emailAddress };
      }
    } catch (e) {
      /* not connected */
    }

    return Response.json(status);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});