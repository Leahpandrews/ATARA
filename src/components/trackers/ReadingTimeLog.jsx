import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useReadingLogs, useBooks } from "@/hooks/useTrackerData";
import { useOptimisticMutation, tempEntry } from "@/hooks/useOptimisticMutation";
import moment from "moment";
import { Plus, Clock, Trash2 } from "lucide-react";
import SheetSelect from "@/components/SheetSelect";
import DictateButton from "@/components/DictateButton";

export default function ReadingTimeLog() {
  const createReadingLog = useOptimisticMutation({
    queryKey: ["readingLogs"],
    mutationFn: (data) => base44.entities.ReadingLog.create(data),
    updateCache: (old, data) => [tempEntry(data), ...(old || [])],
    toastMsg: "Couldn't save reading session. Please try again.",
  });
  const deleteReadingLog = useOptimisticMutation({
    queryKey: ["readingLogs"],
    mutationFn: (id) => base44.entities.ReadingLog.delete(id),
    updateCache: (old, id) => (old || []).filter((l) => l.id !== id),
    toastMsg: "Couldn't delete session. Please try again.",
  });
  const { data: logs = [] } = useReadingLogs();
  const { data: books = [] } = useBooks();
  const [minutes, setMinutes] = useState("");
  const [bookId, setBookId] = useState("");
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);


  const handleAdd = async () => {
    const mins = parseInt(minutes, 10);
    if (!mins || mins <= 0) return;
    setSaving(true);
    try {
      await createReadingLog.mutateAsync({
        minutes: mins,
        book_id: bookId || "",
        notes: note.trim(),
      });
      setMinutes("");
      setNote("");
      setBookId("");
    } catch (e) {}
    setSaving(false);
  };

  const handleDelete = async (id) => {
    try {
      await deleteReadingLog.mutateAsync(id);
    } catch (e) {}
  };

  const todayKey = moment().format("YYYY-MM-DD");
  const todayTotal = logs
    .filter((l) => moment(l.created_date).format("YYYY-MM-DD") === todayKey)
    .reduce((sum, l) => sum + (l.minutes || 0), 0);

  const weekStart = moment().startOf("week");
  const weekTotal = logs
    .filter((l) => moment(l.created_date).isSameOrAfter(weekStart))
    .reduce((sum, l) => sum + (l.minutes || 0), 0);

  const bookTitle = (id) => books.find((b) => b.id === id)?.title;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex-1 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-sm text-muted-foreground">Today</p>
            <p className="text-lg font-bold text-foreground">{todayTotal}<span className="text-sm font-medium text-muted-foreground"> min</span></p>
          </div>
          <div className="rounded-2xl bg-card border border-border/30 p-3">
            <p className="text-sm text-muted-foreground">This week</p>
            <p className="text-lg font-bold text-foreground">{weekTotal}<span className="text-sm font-medium text-muted-foreground"> min</span></p>
          </div>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-[#747343]/15 flex items-center justify-center shrink-0">
          <Clock className="w-6 h-6 text-[#747343]" />
        </div>
      </div>

      <div className="rounded-2xl bg-muted/30 p-3 space-y-2">
        <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Log reading time</p>
        <input
          value={minutes}
          onChange={(e) => setMinutes(e.target.value.replace(/[^0-9]/g, ""))}
          placeholder="Minutes (e.g. 30)"
          inputMode="numeric"
          className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 text-sm outline-none"
        />
        {books.length > 0 && (
          <SheetSelect
            value={bookId}
            onChange={setBookId}
            options={[
              { value: "", label: "No specific book" },
              ...books.map((b) => ({ value: b.id, label: b.title })),
            ]}
            triggerClassName="w-full rounded-2xl bg-card border border-border/30 px-3 text-sm text-foreground"
          />
        )}
        <div className="relative">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note (optional)..."
            className="w-full h-11 rounded-2xl bg-card border border-border/30 px-4 pr-11 text-sm outline-none"
          />
          <DictateButton value={note} onChange={setNote} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
        </div>
        <button
          onClick={handleAdd}
          disabled={saving || !minutes}
          className="w-full h-11 rounded-2xl bg-primary text-primary-foreground font-medium flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Plus className="w-4 h-4" /> Log session
        </button>
      </div>

      {logs.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Recent sessions</p>
          {logs.slice(0, 8).map((l) => (
            <div key={l.id} className="flex items-center gap-3 p-3 rounded-2xl bg-card border border-border/30">
              <div className="w-10 h-10 rounded-xl bg-[#747343]/15 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5 text-[#747343]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{l.minutes} minutes</p>
                {(bookTitle(l.book_id) || l.notes) && (
                  <p className="text-sm text-muted-foreground truncate">
                    {bookTitle(l.book_id) ? bookTitle(l.book_id) : ""}
                    {bookTitle(l.book_id) && l.notes ? " · " : ""}
                    {l.notes}
                  </p>
                )}
              </div>
              <span className="text-sm text-muted-foreground">{moment(l.created_date).fromNow()}</span>
              <button onClick={() => handleDelete(l.id)} className="w-8 h-8 flex items-center justify-center text-muted-foreground/50 hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}