import { createClientFromRequest } from 'npm:@base44/sdk@0.8.38';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const users = await base44.asServiceRole.entities.User.list();
    const now = new Date();
    let totalDeleted = 0;
    const perUser = {};

    for (const u of users || []) {
      const days = u.auto_delete_attachments_enabled
        ? u.auto_delete_attachments_days || 0
        : 0;
      if (!days || days <= 0) continue;
      const cutoff = new Date(now.getTime() - days * 24 * 60 * 60 * 1000).toISOString();
      try {
        const res = await base44.asServiceRole.entities.Attachment.deleteMany({
          created_by_id: u.id,
          created_date: { $lt: cutoff },
        });
        const removed =
          (res && (res.deleted_count || res.count || res.deleted)) || 0;
        perUser[u.id] = removed;
        totalDeleted += removed;
      } catch (e) {
        perUser[u.id] = `error: ${e.message}`;
      }
    }

    return Response.json({ processed: true, totalDeleted, perUser });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});