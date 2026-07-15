import { Star, BookOpen, Trash2 } from "lucide-react";

const statusMeta = {
  want: { label: "Want" },
  reading: { label: "Reading" },
  read: { label: "Read" },
};
const stops = ["want", "reading", "read"];

export default function BookCard({ book, onStatusChange, onDelete }) {
  return (
    <div className="flex gap-3 p-3 rounded-2xl bg-card border border-border/30">
      <div className="w-12 h-16 rounded-lg overflow-hidden bg-muted/40 shrink-0 flex items-center justify-center">
        {book.cover_url ? (
          <img src={book.cover_url} alt="" className="w-full h-full object-cover" />
        ) : (
          <BookOpen className="w-5 h-5 text-muted-foreground/50" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground line-clamp-2">{book.title}</p>
            {book.author && <p className="text-xs text-muted-foreground truncate">{book.author}</p>}
          </div>
          <button
            onClick={() => onDelete(book.id)}
            className="w-7 h-7 flex items-center justify-center text-muted-foreground/40 hover:text-destructive shrink-0"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-1 mt-2 p-1 rounded-full bg-muted/40">
          {stops.map((s) => (
            <button
              key={s}
              onClick={() => onStatusChange(book, s)}
              className={`flex-1 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                book.status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground"
              }`}
            >
              {statusMeta[s].label}
            </button>
          ))}
        </div>

        {book.status === "read" && book.rating > 0 && (
          <div className="flex items-center gap-0.5 mt-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`w-3.5 h-3.5 ${book.rating >= s ? "text-accent fill-accent" : "text-muted-foreground/30"}`}
              />
            ))}
          </div>
        )}
        {book.status === "read" && book.notes && (
          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{book.notes}</p>
        )}
      </div>
    </div>
  );
}