import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { ArrowLeft, Search as SearchIcon, Sparkles, Loader2, Plus, Bookmark } from "lucide-react";
import moment from "moment";
import { useBrainDumps } from "@/hooks/useBrainData";
import { useThoughtIntelligence, INTENT_LABELS } from "@/hooks/useThoughtIntelligence";
import { useToast } from "@/components/ui/use-toast";
import { base44 } from "@/api/base44Client";
import { getBrainMeta } from "@/components/dashboard/brainMeta";
import DictateButton from "@/components/DictateButton";
import ReadAloudButton from "@/components/ReadAloudButton";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";

const tabs = ["All", "Think", "Do", "Remember", "Track"];
const tabToBrain = { Think: "THINK", Do: "DO", Remember: "REMEMBER", Track: "TRACK" };

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const [aiMode, setAiMode] = useState(false);
  const { data: dumps = [], isLoading } = useBrainDumps();
  const { data: aiData, loading: aiLoading } = useThoughtIntelligence(dumps, query, aiMode);
  const { toast } = useToast();
  const navigate = useNavigate();
  const [acting, setActing] = useState(false);
  const { canUse, trackUsage } = useEntitlements();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const trackedQueryRef = useRef(null);

  useEffect(() => {
    if (synthesis && aiMode && trackedQueryRef.current !== query) {
      trackedQueryRef.current = query;
      trackUsage("smart_search");
    }
  }, [synthesis, aiMode, query, trackUsage]);

  const q = query.trim().toLowerCase();
  const baseList = (dumps || []).filter(
    (d) => activeTab === "All" || d.brain_type === tabToBrain[activeTab]
  );

  let filtered;
  let synthesis = null;
  if (aiMode && q && aiData) {
    const ids = aiData.matches || [];
    filtered = ids
      .map((id) => dumps.find((d) => d.id === id))
      .filter(Boolean)
      .filter((d) => activeTab === "All" || d.brain_type === tabToBrain[activeTab]);
    if (aiData.answer) {
      synthesis = {
        answer: aiData.answer,
        intent: aiData.intent,
        sourceCount: aiData.sourceCount != null ? aiData.sourceCount : filtered.length,
      };
    }
  } else {
    filtered = baseList.filter((d) =>
      !q
        ? true
        : [d.title, d.content, d.tags, d.category, d.ai_summary].some((f) =>
            (f || "").toLowerCase().includes(q)
          )
    );
  }

  const saveSynthesis = async (brainType, label) => {
    if (!synthesis || acting) return;
    setActing(true);
    try {
      const created = await base44.entities.BrainDump.create({
        title: `${label}: ${query.trim()}`,
        content: synthesis.answer,
        brain_type: brainType,
        category: "From Search",
        ai_summary: "Created from cross-thought synthesis.",
      });
      toast({ title: "Saved", description: `${label} created from this synthesis.` });
      navigate(`/thought/${created.id}`);
    } catch (e) {
      toast({ title: "Could not save", description: "Please try again.", variant: "destructive" });
    }
    setActing(false);
  };

  const renderResult = (r) => {
    const meta = getBrainMeta(r.brain_type);
    const Icon = meta.icon;
    return (
      <Link
        key={r.id}
        to={`/thought/${r.id}`}
        className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
      >
        <div className={`w-10 h-10 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
          <Icon className={`w-5 h-5 ${meta.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm text-foreground truncate">{r.title || "Untitled"}</p>
          <p className="text-xs text-muted-foreground">
            {meta.label}
            {r.category ? " · " + r.category : ""} · {r.created_date ? moment(r.created_date).fromNow() : ""}
          </p>
        </div>
      </Link>
    );
  };

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center gap-3 px-5 h-14 mb-2">
        <BackButton />
        <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-muted/50 rounded-full">
          <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your thoughts..."
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
          <DictateButton value={query} onChange={setQuery} className="w-8 h-8 bg-card border border-border/40 shadow-sm shrink-0" />
          <button
            type="button"
            onClick={() => {
              if (!aiMode && !canUse("smart_search")) {
                setUpgradeOpen(true);
                return;
              }
              setAiMode((v) => !v);
            }}
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              aiMode ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
            }`}
            aria-label="AI semantic search"
            title="AI semantic search"
          >
            {aiLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      <div className="px-5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                activeTab === tab ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {isLoading || aiLoading ? (
          <div className="space-y-2">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-16 rounded-2xl bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-6 rounded-3xl border border-dashed border-border/50 text-center">
            <p className="text-sm text-muted-foreground">
              {q || activeTab !== "All" ? "No thoughts match your search." : "No thoughts captured yet."}
            </p>
            <Link to="/capture" className="text-sm text-primary font-medium mt-1 inline-block">
              Capture one →
            </Link>
          </div>
        ) : (
          <>
            {synthesis ? (
              <>
                <div className="rounded-3xl bg-card border border-primary/30 shadow-sm p-5 mb-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-primary" />
                    <span className="text-xs font-semibold uppercase tracking-wide text-primary">
                      {INTENT_LABELS[synthesis.intent] || "Synthesis"}
                    </span>
                    <ReadAloudButton
                      text={synthesis.answer}
                      className="ml-auto px-2.5 py-1.5 rounded-full text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20"
                      label="Read aloud"
                    />
                  </div>
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">{synthesis.answer}</p>
                  <div className="flex items-center gap-1.5 mt-3 text-xs text-muted-foreground">
                    <span>
                      Based on {synthesis.sourceCount} thought{synthesis.sourceCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-4">
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => saveSynthesis("DO", "Follow-up")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-primary text-primary-foreground text-xs font-medium disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" /> Create a task
                    </button>
                    <button
                      type="button"
                      disabled={acting}
                      onClick={() => saveSynthesis("THINK", "Summary")}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-muted/60 text-foreground text-xs font-medium disabled:opacity-50"
                    >
                      <Bookmark className="w-3.5 h-3.5" /> Save this summary
                    </button>
                  </div>
                </div>
                <h2 className="text-lg font-bold text-foreground mb-3">Supporting Thoughts</h2>
                <div className="space-y-2 mb-6">{filtered.map(renderResult)}</div>
              </>
            ) : (
              <>
                {aiMode && q && (
                  <div className="flex items-center gap-1.5 mb-3 text-xs text-muted-foreground">
                    <Sparkles className="w-3.5 h-3.5 text-primary" />
                    <span>AI matched by meaning</span>
                  </div>
                )}
                <h2 className="text-lg font-bold text-foreground mb-3">Top Results</h2>
                <div className="space-y-2 mb-6">{filtered.slice(0, 2).map(renderResult)}</div>
                {filtered.length > 2 && (
                  <>
                    <h2 className="text-lg font-bold text-foreground mb-3">More Results</h2>
                    <div className="space-y-2">{filtered.slice(2).map(renderResult)}</div>
                  </>
                )}
              </>
            )}
          </>
        )}
      </div>
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="smart_search" />
    </div>
  );
}