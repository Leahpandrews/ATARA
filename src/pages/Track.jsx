import { useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { Sparkles, Plus } from "lucide-react";
import { useBrainDumps } from "@/hooks/useBrainData";
import { useTrackers } from "@/hooks/useTrackerData";
import { getBrainMeta } from "@/components/dashboard/brainMeta";
import moment from "moment";
import QuickLog from "@/components/trackers/QuickLog";
import MoodTracker from "@/components/trackers/MoodTracker";
import SymptomTracker from "@/components/trackers/SymptomTracker";
import HabitTracker from "@/components/trackers/HabitTracker";
import BookTracker from "@/components/trackers/BookTracker";
import ReadingTimeLog from "@/components/trackers/ReadingTimeLog";
import FitnessTracker from "@/components/trackers/FitnessTracker";
import CustomTrackerCard from "@/components/trackers/CustomTrackerCard";
import CreateTrackerSheet from "@/components/trackers/CreateTrackerSheet";
import { STANDARD_TRACKERS } from "@/lib/standardTrackers";

const tabs = STANDARD_TRACKERS;

export default function Track() {
  const [tab, setTab] = useState(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    return STANDARD_TRACKERS.some((s) => s.id === t) ? t : "mood";
  });
  const [showCreateTracker, setShowCreateTracker] = useState(false);
  const { data: dumps = [], isLoading } = useBrainDumps();
  const { data: trackers = [] } = useTrackers();
  const trackDumps = (dumps || []).filter((d) => d.brain_type === "TRACK");
  const meta = getBrainMeta("TRACK");
  const Icon = meta.icon;

  return (
    <div className="min-h-screen pb-28">
      <div className="flex items-center gap-3 px-5 h-14 mb-2">
        <BackButton />
        <h1 className="text-lg font-bold text-foreground">Track</h1>
      </div>

      <div className="px-5 space-y-6">
        <div>
          <p className="text-sm text-muted-foreground mb-3">
            Things you're monitoring over time — captured naturally or tracked structurally.
          </p>
          <QuickLog />
        </div>

        {/* Free-form track captures */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 px-1">
            <Icon className={`w-4 h-4 ${meta.color}`} />
            <h3 className="text-sm font-bold text-foreground">Your track captures</h3>
            <span className="text-xs text-muted-foreground">· {trackDumps.length}</span>
          </div>
          {isLoading ? (
            <div className="space-y-2">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-2xl bg-muted/40 animate-pulse" />
              ))}
            </div>
          ) : trackDumps.length === 0 ? (
            <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
              <p className="text-sm text-muted-foreground">No track captures yet.</p>
              <Link to="/capture" className="text-sm text-primary font-medium mt-1 inline-block">
                Capture one →
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {trackDumps.map((d) => (
                <Link
                  key={d.id}
                  to={`/thought/${d.id}`}
                  className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/30 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-5 h-5 ${meta.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-foreground truncate">{d.title || "Untitled"}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.category ? d.category + " · " : ""}
                      {d.created_date ? moment(d.created_date).fromNow() : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Custom trackers */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-foreground">Your trackers</h3>
            <button onClick={() => setShowCreateTracker(true)} className="text-xs font-medium text-primary flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Set up a tracker
            </button>
          </div>
          {trackers.length === 0 ? (
            <div className="p-5 rounded-3xl border border-dashed border-border/50 text-center">
              <p className="text-sm text-muted-foreground">No custom trackers yet.</p>
              <p className="text-xs text-muted-foreground/70 mt-0.5">Set one up to track anything over time — water, sleep, meds, anything.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {trackers.map((t) => (
                <CustomTrackerCard key={t.id} tracker={t} />
              ))}
            </div>
          )}
        </div>

        {/* Structured trackers */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Sparkles className="w-4 h-4 text-primary" />
            <h3 className="text-sm font-bold text-foreground">Structured trackers</h3>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {tab === "mood" && <MoodTracker />}
          {tab === "symptoms" && <SymptomTracker />}
          {tab === "habits" && <HabitTracker />}
          {tab === "reading" && (
            <div className="space-y-5">
              <ReadingTimeLog />
              <div className="pt-2 border-t border-border/30">
                <BookTracker />
              </div>
            </div>
          )}
          {tab === "fitness" && <FitnessTracker />}
        </div>
      </div>

      {showCreateTracker && <CreateTrackerSheet onClose={() => setShowCreateTracker(false)} />}
    </div>
  );
}