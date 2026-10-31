// Gmail Reminder Nudge — sends due reminder nudges to the user via their own
// Gmail account. Called from the frontend when the user opens the app.
// Only sends for due, unnotified reminders — marks them as notified so the
// scheduled checkReminders (platform email) doesn't double-send.
//
// POST body: {} (no params)
// Returns: { sent, remaining }

import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

const GMAIL_ID = "6ad26fdafaa101d7612e2549";

// Collapses user-supplied text to one header-safe line: strips CR/LF and control
// characters so a reminder title or assistant name can't inject extra RFC822 headers.
function headerSafe(value: unknown): string {
  return String(value ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .trim();
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    // Get the user's Gmail connection
    let accessToken: string;
    try {
      ({ accessToken } = await base44.asServiceRole.connectors.getCurrentAppUserConnection(GMAIL_ID));
    } catch (e) {
      return Response.json({ error: "gmail_not_connected" }, { status: 401 });
    }
    if (!accessToken) return Response.json({ error: "gmail_not_connected" }, { status: 401 });

    const authHeader = { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" };

    // Get the user's Gmail address (may differ from app login email)
    let gmailAddress = user.email;
    try {
      const profileRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/profile", {
        headers: { Authorization: `Bearer ${accessToken}` },
        signal: AbortSignal.timeout(10000),
      });
      if (profileRes.ok) {
        const profile = await profileRes.json();
        if (profile.emailAddress) gmailAddress = profile.emailAddress;
      }
    } catch (e) {
      // fall back to app user email
    }

    // Find the user's due, unnotified reminders
    const reminders = await base44.entities.Reminder.filter({ status: "pending" });
    const now = new Date();
    const dueReminders = (reminders || []).filter(
      (r: any) => r.remind_at && new Date(r.remind_at) <= now && !r.notified
    );

    if (dueReminders.length === 0) {
      return Response.json({ sent: 0, remaining: 0 });
    }

    const aiName = (user as any).ai_name || "";
    const senderName = aiName ? `Your ATARA Assistant, ${aiName}` : "Your ATARA Assistant";
    let sentCount = 0;

    for (const reminder of dueReminders) {
      try {
        const firstName = ((user as any).preferred_name || user.full_name || gmailAddress || "there").split(" ")[0];
        const esc = (s: string) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        const html = `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f7f6f1;margin:0;padding:24px;">
<div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #ece9df;">
  <div style="background:#ca947d;color:#000000;padding:24px 28px;">
    <div style="font-size:13px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">⏰ Reminder</div>
    <div style="font-size:20px;font-weight:700;margin-top:6px;">Hey ${esc(firstName)}, don't forget...</div>
  </div>
  <div style="padding:24px 28px;">
    <p style="font-size:16px;font-weight:600;color:#1e2a4a;margin:0 0 8px;">${esc(reminder.title)}</p>
    <p style="font-size:14px;color:#666;margin:0;">This is your nudge to take action on this. Open ATARA to mark it done, snooze, or dismiss.</p>
  </div>
</div>
</body></html>`;

        const safeTitle = headerSafe(reminder.title) || "Reminder";
        const safeSender = headerSafe(senderName) || "Your ATARA Assistant";
        const rawEmail = [
          `To: ${gmailAddress}`,
          `From: ${safeSender} <${gmailAddress}>`,
          `Subject: Your ATARA reminder: ${safeTitle}`,
          "MIME-Version: 1.0",
          "Content-Type: text/html; charset=UTF-8",
          "",
          html,
        ].join("\r\n");

        const encoded = btoa(unescape(encodeURIComponent(rawEmail)))
          .replace(/\+/g, "-")
          .replace(/\//g, "_")
          .replace(/=+$/, "");

        const sendRes = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
          method: "POST",
          headers: authHeader,
          body: JSON.stringify({ raw: encoded }),
          signal: AbortSignal.timeout(15000),
        });

        if (sendRes.ok) {
          await base44.entities.Reminder.update(reminder.id, { notified: true });
          sentCount++;
        }
      } catch (e) {
        // skip this reminder on error, continue to next
      }
    }

    return Response.json({ sent: sentCount, remaining: dueReminders.length - sentCount });
  } catch (error) {
    console.error("send-gmail-nudge error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}