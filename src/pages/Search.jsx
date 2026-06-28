import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Search as SearchIcon } from "lucide-react";

const tabs = ["All", "Notes", "Lists", "Photos", "Voice"];

const results = [
  { title: "Summer vacation packing list", type: "List", time: "2h ago", emoji: "🧳" },
  { title: "Podcast idea: AI in education", type: "Note", time: "5h ago", emoji: "🎙️" },
  { title: "Birthday gift ideas for Mom", type: "List", time: "Yesterday", emoji: "🎁" },
  { title: "Business idea: meal prep delivery", type: "Note", time: "2d ago", emoji: "💡" },
];

export default function Search() {
  const [query, setQuery] = useState("");
  const [activeTab, setActiveTab] = useState("All");

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center gap-3 px-5 h-14 mb-2">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <div className="flex-1 flex items-center gap-2 px-4 py-2.5 bg-muted/50 rounded-full">
          <SearchIcon className="w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your brain..."
            className="flex-1 bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground"
            autoFocus
          />
        </div>
      </div>

      <div className="px-5">
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${activeTab === tab ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"}`}
            >
              {tab}
            </button>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Top Results</h2>
        <div className="space-y-2 mb-6">
          {results.slice(0, 2).map((r) => (
            <div key={r.title} className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-xl">{r.emoji}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground truncate">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.type} · {r.time}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">More Results</h2>
        <div className="space-y-2">
          {results.slice(2).map((r) => (
            <div key={r.title} className="flex items-center gap-3 p-4 rounded-2xl bg-card border border-border/30 shadow-sm cursor-pointer hover:shadow-md transition-shadow">
              <div className="w-10 h-10 rounded-xl bg-muted/50 flex items-center justify-center text-xl">{r.emoji}</div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm text-foreground truncate">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.type} · {r.time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}