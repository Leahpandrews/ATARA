// Support form handler — sends the submitted form data to contact@ataraapp.com.
// Public (no auth required) so both logged-in and anonymous users can submit.
// POST body: { email?, category, subject?, message }

import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";

const SUPPORT_EMAIL = "contact@ataraapp.com";

export default async function (req: Request) {
  try {
    const base44 = createClientFromRequest(req);

    // Try to get the current user (optional — form is public).
    let userEmail = null;
    let userName = null;
    let userId = null;
    try {
      const user = await base44.auth.me();
      if (user) {
        userEmail = user.email;
        userName = user.full_name || user.email;
        userId = user.id;
      }
    } catch (e) {
      // not logged in — that's OK
    }

    const body = await req.json().catch(() => ({}));
    const { email, category, subject, message } = body;

    // Use provided email or logged-in user's email.
    const fromEmail = (email || userEmail || "").trim();
    if (!fromEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fromEmail)) {
      return Response.json({ error: "Please provide a valid email address." }, { status: 400 });
    }

    const cat = (category || "").trim();
    const msg = (message || "").trim();
    const subj = (subject || "").trim();

    if (!cat) {
      return Response.json({ error: "Please select a category." }, { status: 400 });
    }
    if (msg.length < 10) {
      return Response.json({ error: "Please enter a message (at least 10 characters)." }, { status: 400 });
    }

    const isLoggedIn = !!userId;
    const emailSubject = `[ATARA Support] ${cat}${subj ? ": " + subj : ""}`;

    const textBody = [
      "New support request from ATARA",
      "",
      `Name: ${userName || fromEmail}`,
      `Email: ${fromEmail}`,
      `Category: ${cat}`,
      `Subject: ${subj || "N/A"}`,
      `Account: ${isLoggedIn ? "Logged in (user ID: " + userId + ")" : "Not logged in"}`,
      "",
      "Message:",
      msg,
      "",
      "---",
      "Sent from the ATARA support form",
    ].join("\n");

    const htmlBody = `<div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#14293d;">
  <div style="background:#ca947d;padding:20px 28px;border-radius:16px 16px 0 0;">
    <h1 style="margin:0;color:#000;font-size:20px;">New Support Request</h1>
  </div>
  <div style="background:#faf6f0;padding:24px 28px;border:1px solid #e2d8cb;border-top:none;border-radius:0 0 16px 16px;">
    <table style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;">
      <tr><td style="padding:6px 0;font-weight:600;width:90px;vertical-align:top;">Name:</td><td style="padding:6px 0;">${escapeHtml(userName || fromEmail)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;vertical-align:top;">Email:</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(fromEmail)}" style="color:#ca947d;">${escapeHtml(fromEmail)}</a></td></tr>
      <tr><td style="padding:6px 0;font-weight:600;vertical-align:top;">Category:</td><td style="padding:6px 0;">${escapeHtml(cat)}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;vertical-align:top;">Subject:</td><td style="padding:6px 0;">${escapeHtml(subj || "N/A")}</td></tr>
      <tr><td style="padding:6px 0;font-weight:600;vertical-align:top;">Account:</td><td style="padding:6px 0;">${isLoggedIn ? "Logged in (ID: " + escapeHtml(userId) + ")" : "Not logged in"}</td></tr>
    </table>
    <h3 style="margin:24px 0 8px;font-size:16px;">Message</h3>
    <div style="padding:16px;background:#fff;border:1px solid #e2d8cb;border-radius:12px;white-space:pre-wrap;font-size:15px;line-height:1.6;">${escapeHtml(msg)}</div>
    <p style="margin:24px 0 0;color:#4b6681;font-size:12px;">Sent from the ATARA support form</p>
  </div>
</div>`;

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: SUPPORT_EMAIL,
      subject: emailSubject,
      html: htmlBody,
      text: textBody,
      from_name: "ATARA Support Form",
    });

    return Response.json({ success: true });
  } catch (error) {
    console.error("send-support-email error", error);
    return Response.json(
      { error: "Could not send your message. Please email us directly at contact@ataraapp.com." },
      { status: 500 }
    );
  }
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}