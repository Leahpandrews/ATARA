import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Scheduled task: authenticate the caller and require admin role. The workflow
    // runner invokes this with an admin session, so the cron trigger still works;
    // external callers without a valid session get 401, non-admins get 403.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    // Find all pending reminders that haven't been emailed yet
    const reminders = await base44.asServiceRole.entities.Reminder.filter(
      { status: 'pending' },
      'remind_at',
      200
    );

    const now = new Date();
    const dueReminders = (reminders || []).filter(
      (r) => r.remind_at && new Date(r.remind_at) <= now && !r.notified
    );

    if (dueReminders.length === 0) {
      return Response.json({ due: 0, sent: 0 });
    }

    // Load all users to look up email + opt-in preference
    const users = await base44.asServiceRole.entities.User.list();
    const userMap = {};
    (users || []).forEach((u) => { userMap[u.id] = u; });

    let sentCount = 0;
    for (const reminder of dueReminders) {
      const owner = userMap[reminder.created_by_id];
      if (!owner || !owner.email) continue;
      if (!owner.reminder_email_opt_in) continue;

      try {
        const firstName = (owner.preferred_name || owner.full_name || owner.email || 'there').split(' ')[0];
        const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

        const html = `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f7f6f1;margin:0;padding:24px;">
  <div style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #ece9df;">
    <div style="background:#B3B396;color:#152A3F;padding:24px 28px;">
      <div style="font-size:13px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">⏰ Reminder</div>
      <div style="font-size:20px;font-weight:700;margin-top:6px;">Hey ${esc(firstName)}, don't forget...</div>
    </div>
    <div style="padding:24px 28px;">
      <p style="font-size:16px;font-weight:600;color:#1e2a4a;margin:0 0 8px;">${esc(reminder.title)}</p>
      <p style="font-size:14px;color:#666;margin:0;">This is your nudge to take action on this. Open Brain Dump to mark it done, snooze, or dismiss.</p>
    </div>
  </div>
</body></html>`;

        const aiName = owner.ai_name || '';
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: owner.email,
          from_name: aiName ? `Your ATARA Assistant, ${aiName}` : 'Your ATARA Assistant',
          subject: `Your ATARA reminder: ${reminder.title}`,
          body: html,
        });

        await base44.asServiceRole.entities.Reminder.update(reminder.id, { notified: true });
        sentCount++;
      } catch (e) {
        // skip this reminder on error, continue to next
      }
    }

    return Response.json({ due: dueReminders.length, sent: sentCount });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});