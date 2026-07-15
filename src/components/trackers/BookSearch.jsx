import { useState } from "react";
import { searchBooks } from "@/functions/searchBooks";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import DictateButton from "@/components/DictateButton";
import { Search, Plus, Loader2, X } from "lucide-react";

export default function BookSearch() {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState([]);
  const [adding, setAdding] = useState(null);
  const queryClient = useQueryClient();

  const handleSearch = async () => {
    if (!query.trim()) return;
    setSearching(true);
    setResults([]);
    try {
      const res = await searchBooks({ query: query.trim() });
      const data = res.data || res;
      setResults((data && data.results) || []);
    } catch (e) {
      setResults([]);
    }
    setSearching(false);
  };

  const handleAdd = async (book) => {
    setAdding(book.title);
    try {
      await base44.entities.Book.create({
        title: book.title,
        author: book.author,
        cover_url: book.cover_url,
        source_url: book.source_url,
        status: "want",
      });
      queryClient.invalidateQueries({ queryKey: ["books"] });
      setResults([]);
      setQuery("");
    } catch (e) {}
    setAdding(null);
  };

  return (
    <div className="space-y-3">
      <div className="relative">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          placeholder="Type or talk a book title..."
          className="w-full h-12 rounded-2xl bg-muted/40 border border-border/30 pl-4 pr-20 text-sm outline-none focus:ring-1 focus:ring-primary"
        />
        <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-1">
          <DictateButton value={query} onChange={setQuery} className="w-9 h-9" />
          <button
            onClick={handleSearch}
            disabled={searching || !query.trim()}
            className="h-9 w-9 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50"
          >
            {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {(searching || results.length > 0) && (
        <div className="space-y-2">
          {searching && results.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-2">Searching Open Library...</p>
          )}
          {results.map((r, i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-2xl bg-card border border-border/30">
              <div className="w-9 h-12 rounded bg-muted/40 overflow-hidden shrink-0 flex items-center justify-center">
                {r.cover_url ? (
                  <img src={r.cover_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <Search className="w-4 h-4 text-muted-foreground/40" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground line-clamp-1">{r.title}</p>
                <p className="text-xs text-muted-foreground truncate">
                  {r.author}
                  {r.year ? ` · ${r.year}` : ""}
                </p>
              </div>
              <button
                onClick={() => handleAdd(r)}
                disabled={adding === r.title}
                className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-50 shrink-0"
              >
                {adding === r.title ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
              </button>
            </div>
          ))}
          {results.length > 0 && (
            <button
              onClick={() => setResults([])}
              className="flex items-center gap-1 text-xs text-muted-foreground mx-auto"
            >
              <X className="w-3 h-3" /> Close results
            </button>
          )}
        </div>
      )}
    </div>
  );
}