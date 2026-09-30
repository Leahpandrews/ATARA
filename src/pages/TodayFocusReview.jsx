import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { motion } from "framer-motion";
import { CheckCircle, Heart, CalendarDays, Sparkles, Link2, Lock } from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReadAloudButton from "@/components/ReadAloudButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

const isToday = (iso) => {
  if (!iso) return false;
  const d = new Date(iso);
  const now = new Date();
  return d.toDateString() === now.toDateString();
};

const formatTime = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
};

function ThoughtRow({ d, icon, color, bg }) {
  const Icon = icon;
  return (
    <Link
      to={`/thought/${d.id}`}
      className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow"
    >
      <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center shrink-0`}>
        <Icon className={`w-5 h-5 ${color}`} />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-sm text-foreground truncate">{d.title || "Untitled"}</h4>
        {d.ai_summary && <p className="text-xs text-muted-foreground mt-0.5 truncate">{d.ai_summary}</p>}
      </div>
    </Link>
  );
}

function Section({ title, icon: Icon, color, count, children, emptyText }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <Icon className={`w-4 h-4 ${color}`} />
        <h3 className="text-sm font-bold text-foreground">{title}</h3>
        <span className="text-xs text-muted-foreground">· {count}</span>
      </div>
      {count === 0 ? (
        <div className="p-4 rounded-3xl border border-dashed border-border/50 text-center">
          <p className="text-xs text-muted-foreground">{emptyText}</p>
        </div>
      ) : (
        <div className="space-y-2">{children}</div>
      )}
    </div>
  );
}

export default function TodayFocusReview() {
  const [dumps, setDumps] = useState([]);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [insight, setInsight] = useState("");
  const [insightLoading, setInsightLoading] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const { canUse } = useEntitlements();
  const canAiFocus = canUse("today_focus_ai");

  useEffect(() => {
    (async () => {
      try {
        const [allDumps, allEvents] = await Promise.all([
          base44.entities.BrainDump.list("-created_date", 200),
          base44.entities.CalendarEvent.list("-start_datetime", 100),
        ]);
        setDumps(allDumps || []);
        setEvents((allEvents || []).filter((e) => isToday(e.start_datetime)));
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (loading || !canAiFocus) return;
    const todos = dumps.filter((d) => d.brain_type === "DO");
    const remember = dumps.filter((d) => d.brain_type === "REMEMBER");
    if (todos.length + remember.length + events.length === 0) return;
    let active = true;
    setInsightLoading(true);
    (async () => {
      try {
        const items = [
          ...todos.map((x) => ({ kind: "todo", title: x.title, summary: x.ai_summary || "" })),
          ...remember.map((x) => ({ kind: "remember", title: x.title, summary: x.ai_summary || "" })),
          ...events.map((x) => ({ kind: "event", title: x.title, when: x.start_datetime })),
        ];
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `You are the "Connect" insight engine in a second-brain app. Look at the user's items for today and find one connecting pattern, theme, or tension across them — a genuine "aha" tying things together (2-3 sentences). Be specific and warm, referencing actual items. If there's genuinely nothing to connect, say so briefly.
Today's items: ${JSON.stringify(items)}
Respond with JSON: { insight: string }`,
          response_json_schema: {
            type: "object",
            properties: { insight: { type: "string" } },
            required: ["insight"],
          },
        });
        if (!active) return;
        const parsed = typeof res === "string" ? JSON.parse(res) : res;
        setInsight(parsed?.insight || "");
      } catch {
        if (active) setInsight("");
      } finally {
        if (active) setInsightLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [loading, dumps, events, canAiFocus]);

  const todos = dumps.filter((d) => d.brain_type === "DO");
  const remember = dumps.filter((d) => d.brain_type === "REMEMBER");

  return (
    <div className="min-h-screen pb-8">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Today's Focus</h2>
        <div className="w-6" />
      </div>

      {loading ? (
        <div className="px-5 space-y-4">
          <div className="p-5 rounded-3xl bg-card border border-border/30 h-24 animate-pulse" />
          <div className="p-4 rounded-3xl bg-card border border-border/30 h-16 animate-pulse" />
          <div className="p-4 rounded-3xl bg-card border border-border/30 h-16 animate-pulse" />
          <div className="p-4 rounded-3xl bg-card border border-border/30 h-16 animate-pulse" />
        </div>
      ) : (
        <div className="px-5 space-y-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-5 rounded-3xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20"
          >
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-primary uppercase tracking-wide">Today</span>
            </div>
            <h1 className="text-xl font-bold text-foreground leading-snug">
              {todos.length + events.length > 0
                ? "Here's what's on your plate today."
                : "Nothing on your plate today."}
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              {todos.length} to-do · {remember.length} to remember · {events.length} calendar event{events.length === 1 ? "" : "s"}
            </p>
          </motion.div>

          {!canAiFocus && (todos.length + remember.length + events.length > 0) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-5 rounded-3xl bg-gradient-to-br from-[#E4B762]/20 to-primary/5 border border-[#E4B762]/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-4 h-4 text-[#E4B762]" />
                <span className="text-xs font-semibold text-[#E4B762] uppercase tracking-wide">Connect Insight</span>
              </div>
              <p className="text-sm text-foreground leading-relaxed mb-3">
                ATARA can find patterns and connections across your day — a genuine "aha" tying your to-dos, reminders, and events together.
              </p>
              <button
                type="button"
                onClick={() => setUpgradeOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E4B762] text-white text-sm font-medium"
              >
                <Sparkles className="w-4 h-4" /> Unlock with ATARA Plus
              </button>
            </motion.div>
          )}

          {(insightLoading || insight) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-5 rounded-3xl bg-gradient-to-br from-[#E4B762]/20 to-primary/5 border border-[#E4B762]/20"
            >
              <div className="flex items-center gap-2 mb-2">
                <Link2 className="w-4 h-4 text-[#E4B762]" />
                <span className="text-xs font-semibold text-[#E4B762] uppercase tracking-wide">Connect Insight</span>
                {insight && !insightLoading && (
                  <ReadAloudButton
                    text={insight}
                    className="ml-auto px-2.5 py-1.5 rounded-full text-xs font-medium bg-[#E4B762]/15 text-[#a6841f] hover:bg-[#E4B762]/25"
                    label="Read aloud"
                  />
                )}
              </div>
              {insightLoading ? (
                <div className="space-y-2">
                  <div className="h-3 w-full rounded bg-[#E4B762]/20 animate-pulse" />
                  <div className="h-3 w-2/3 rounded bg-[#E4B762]/20 animate-pulse" />
                </div>
              ) : (
                <p className="text-sm text-foreground leading-relaxed">{insight}</p>
              )}
            </motion.div>
          )}

          <Section
            title="To-do items"
            icon={CheckCircle}
            color="text-[#747343]"
            count={todos.length}
            emptyText="No to-do items captured yet."
          >
            {todos.map((d) => (
              <ThoughtRow key={d.id} d={d} icon={CheckCircle} color="text-[#747343]" bg="bg-[#747343]/20" />
            ))}
          </Section>

          <Section
            title="Remember items"
            icon={Heart}
            color="text-[#D7895A]"
            count={remember.length}
            emptyText="Nothing to remember right now."
          >
            {remember.map((d) => (
              <ThoughtRow key={d.id} d={d} icon={Heart} color="text-[#D7895A]" bg="bg-[#D7895A]/20" />
            ))}
          </Section>

          <Section
            title="Today's calendar events"
            icon={CalendarDays}
            color="text-primary"
            count={events.length}
            emptyText="No events scheduled for today."
          >
            {events.map((ev) => (
              <div
                key={ev.id}
                className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <CalendarDays className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-sm text-foreground truncate">{ev.title || "Untitled event"}</h4>
                  {!ev.all_day && (
                    <p className="text-xs text-muted-foreground mt-0.5">{formatTime(ev.start_datetime)}</p>
                  )}
                </div>
              </div>
            ))}
          </Section>

          <Link
            to="/capture"
            className="w-full h-12 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" /> Capture a thought
          </Link>
        </div>
      )}
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="today_focus_ai" />
    </div>
  );
}