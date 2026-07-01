import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search as SearchIcon, Mic } from "lucide-react";
import moment from "moment";
import { useBrainDumps } from "@/hooks/useBrainData";
import { getBrainMeta } from "@/components/dashboard/brainMeta";

const tabs = ["All", "Think", "Do", "Remember", "Connect"];
const tabToBrain = { Think: "THINK", Do: "DO", Remember: "REMEMBER", Connect: "CONNECT" };

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");
  const { data: dumps = [], isLoading } = useBrainDumps();

  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interim += t;
      }
      setQuery((finalText + interim).trim());
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    return () => {
      try {
        rec.stop();
      } catch (e) {}
    };
  }, []);

  const toggleDictate = () => {
    const rec = recognitionRef.current;
    if (!rec) return;
    if (listening) {
      rec.stop();
      setListening(false);
    } else {
      try {
        rec.start();
        setListening(true);
      } catch (e) {}
    }
  };

  const q = query.trim().toLowerCase();
  const filtered = (dumps || []).filter((d) => {
    if (activeTab !== "All" && d.brain_type !== tabToBrain[activeTab]) return false;
    if (!q) return true;
    return [d.title, d.content, d.tags, d.category, d.ai_summary].some((f) =>
      (f || "").toLowerCase().includes(q)
    );
  });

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
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-muted/50 rounded-full">
          <SearchIcon className="w-4 h-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your brain..."
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
          <button
            onClick={toggleDictate}
            title="Dictate search"
            className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
              listening ? "bg-destructive/15 text-destructive animate-pulse" : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Mic className="w-4 h-4" />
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

        {isLoading ? (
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
      </div>
    </div>
  );
}