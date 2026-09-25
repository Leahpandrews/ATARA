import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { checkEntitlement, recordUsage } from '../../shared/entitlementCheck.ts';

Deno.serve(async (req) => {
  let base44;
  try {
    base44 = createClientFromRequest(req);
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  let user;
  try {
    user = await base44.auth.me();
  } catch {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  // Server-side entitlement check — weekly_review is a metered feature
  // (free: 1/month, plus: 4/month, premium: unlimited). The client-side
  // canUse() check is only a UX pre-check; this is the authoritative gate.
  const db = base44.asServiceRole;
  const check = await checkEntitlement(db, user.id, 'weekly_review');
  if (!check.allowed) {
    return Response.json({ error: 'limit_reached', reason: check.reason }, { status: 403 });
  }

  try {
    // Fetch recent brain dumps and filter to past 7 days
    const dumps = await base44.entities.BrainDump.list('-created_date', 200);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const weekDumps = (dumps || []).filter(
      (d) => d.created_date && new Date(d.created_date) >= weekAgo
    );

    if (weekDumps.length === 0) {
      return Response.json({ hasData: false });
    }

    // Count by brain type
    const counts = { THINK: 0, DO: 0, REMEMBER: 0, TRACK: 0 };
    weekDumps.forEach((d) => {
      if (counts[d.brain_type] !== undefined) counts[d.brain_type]++;
    });

    // Condensed data for LLM analysis
    const condensed = weekDumps.map((d) => ({
      t: d.title,
      b: d.brain_type,
      c: d.category || '',
      tags: d.tags || '',
      s: (d.content || '').slice(0, 150),
      d: d.created_date,
    }));

    const firstName = (user.preferred_name || user.full_name || user.email || 'there').split(' ')[0];

    const llmRes = await db.integrations.Core.InvokeLLM({
      prompt: `You are the CONNECT brain in a "Second Brain" app — your job is to find patterns and connections across the user's week that they might not see themselves.

User's name: ${firstName}
Their captures from the past 7 days (${weekDumps.length} total):
${JSON.stringify(condensed)}

Brain type counts: THINK=${counts.THINK} (ideas/creative), DO=${counts.DO} (tasks/actions), REMEMBER=${counts.REMEMBER} (memories/milestones), TRACK=${counts.TRACK} (things monitored over time — mood, habits, fitness, symptoms).

Analyze their week and generate a review. Be specific — reference actual topics and content from their captures. Be warm but honest. Don't be generic or repetitive.

Respond with JSON:
- headline: a catchy, personalized one-sentence summary of their week (e.g. "You were brimming with ideas this week, ${firstName}!")
- patterns: array of 2-3 specific patterns you noticed. Each is a full sentence with a concrete observation. Examples: "You captured 12 work ideas but only 2 became tasks — there's a backlog of unactioned ideas.", "Your REMEMBER brain was quiet this week — only 1 memory captured.", "Most of your DO items clustered around Tuesday — that was your high-energy day."
- connect_insight: one deeper insight (2-3 sentences) that ties multiple thoughts together or reveals something about how they're thinking. This should feel like a genuine "aha" — a theme across brain types, a tension between thinking and doing, or an emerging priority.
- suggestions: array of 1-2 actionable next steps based on the patterns (e.g. "Action 3 of your unactioned THINK items this week")`,
      response_json_schema: {
        type: 'object',
        properties: {
          headline: { type: 'string' },
          patterns: { type: 'array', items: { type: 'string' } },
          connect_insight: { type: 'string' },
          suggestions: { type: 'array', items: { type: 'string' } },
        },
        required: ['headline', 'patterns', 'connect_insight', 'suggestions'],
      },
    });

    let review;
    if (typeof llmRes === 'string') {
      try {
        review = JSON.parse(llmRes);
      } catch {
        review = null;
      }
    } else {
      review = llmRes;
    }

    // Record usage after a successful LLM call
    await recordUsage(db, check.entitlement, 'weekly_review', 1);

    return Response.json({
      hasData: true,
      review: {
        ...(review || {}),
        headline:
          review?.headline || `Here's how your week settled, ${firstName}.`,
        patterns: review?.patterns || [],
        connect_insight: review?.connect_insight || '',
        suggestions: review?.suggestions || [],
        stats: {
          total: weekDumps.length,
          ...counts,
        },
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});