import { createClientFromRequest } from 'npm:@base44/sdk@0.8.31';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    if (!user.digest_opt_in) return Response.json({ sent: false, reason: 'opted_out' });

    const remember = await base44.entities.BrainDump.filter({ brain_type: 'REMEMBER' }, '-created_date', 20);
    const events = await base44.entities.CalendarEvent.filter({ brain_type: 'DO' }, 'start_datetime', 100);

    const now = new Date();
    const horizon = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const upcoming = (events || [])
      .filter((e) => e.start_datetime && new Date(e.start_datetime) >= now && new Date(e.start_datetime) <= horizon)
      .slice(0, 10);

    const topRemember = (remember || []).slice(0, 5);

    const fmtDate = (d) =>
      new Date(d).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const fmtTime = (d) =>
      new Date(d).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

    const todayStr = now.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });

    const firstName = (user.full_name || user.email || 'there').split(' ')[0];
    const aiName = user.ai_name || '';

    const esc = (s) =>
      String(s || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

    const rememberRows = topRemember.length
      ? topRemember
          .map(
            (r) =>
              `<tr><td style="padding:10px 0;border-bottom:1px solid #eee;"><div style="font-weight:600;color:#1e2a4a;">${esc(
                r.title || 'Untitled'
              )}</div><div style="color:#666;font-size:13px;margin-top:3px;">${esc(
                (r.ai_summary || r.content || '').slice(0, 140)
              )}</div></td></tr>`
          )
          .join('')
      : `<tr><td style="padding:14px 0;color:#888;">Nothing in your Remember brain yet.</td></tr>`;

    const eventRows = upcoming.length
      ? upcoming
          .map(
            (e) =>
              `<tr><td style="padding:10px 0;border-bottom:1px solid #eee;"><div style="font-weight:600;color:#1e2a4a;">${esc(
                e.title || 'Untitled'
              )}</div><div style="color:#666;font-size:13px;margin-top:3px;">${
                e.all_day
                  ? fmtDate(e.start_datetime)
                  : `${fmtDate(e.start_datetime)} · ${fmtTime(e.start_datetime)}`
              }${e.description ? ' — ' + esc(e.description).slice(0, 100) : ''}</div></td></tr>`
          )
          .join('')
      : `<tr><td style="padding:14px 0;color:#888;">No upcoming Do-brain events on your calendar.</td></tr>`;

    const html = `<!DOCTYPE html><html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Helvetica,Arial,sans-serif;background:#f7f6f1;margin:0;padding:24px;">
  <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #ece9df;">
    <div style="background:#B3B396;color:#152A3F;padding:28px 28px 24px;">
      <div style="font-size:13px;letter-spacing:1px;text-transform:uppercase;opacity:0.85;">Daily Brain Digest</div>
      <div style="font-size:24px;font-weight:700;margin-top:6px;">Good morning, ${esc(firstName)} 👋</div>
      <div style="font-size:14px;opacity:0.9;margin-top:4px;">${esc(todayStr)}</div>
    </div>
    <div style="padding:24px 28px;">
      <h2 style="font-size:16px;color:#1e2a4a;margin:0 0 8px;">🧠 Memory Lane — Remember</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#333;">${rememberRows}</table>
      <h2 style="font-size:16px;color:#1e2a4a;margin:22px 0 8px;">✅ On Your Plate — Do</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;color:#333;">${eventRows}</table>
      <p style="font-size:13px;color:#999;margin-top:26px;line-height:1.5;">Sent automatically by your Second Brain. Upcoming events show the next 7 days; memories show your 5 most recent.</p>
    </div>
  </div>
</body></html>`;

    await base44.integrations.Core.SendEmail({
      to: user.email,
      from_name: aiName ? `Your ATARA Assistant, ${aiName}` : 'Your ATARA Assistant',
      subject: `Your ATARA daily digest — ${todayStr}`,
      body: html,
    });

    return Response.json({
      sent: true,
      to: user.email,
      rememberCount: topRemember.length,
      eventCount: upcoming.length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});