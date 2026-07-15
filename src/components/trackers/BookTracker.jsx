import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { useBooks } from "@/hooks/useTrackerData";
import { AnimatePresence } from "framer-motion";
import BookSearch from "./BookSearch";
import BookCard from "./BookCard";
import RatingModal from "./RatingModal";

const groups = [
  { id: "want", label: "Want to Read" },
  { id: "reading", label: "Reading" },
  { id: "read", label: "Read" },
];

export default function BookTracker() {
  const { data: books = [] } = useBooks();
  const queryClient = useQueryClient();
  const [ratingBook, setRatingBook] = useState(null);

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["books"] });

  const handleStatusChange = async (book, newStatus) => {
    if (newStatus === book.status) return;
    if (newStatus === "read") {
      setRatingBook(book);
      return;
    }
    try {
      await base44.entities.Book.update(book.id, { status: newStatus });
      refresh();
    } catch (e) {}
  };

  const handleRatingSave = async ({ rating, notes }) => {
    if (!ratingBook) return;
    try {
      await base44.entities.Book.update(ratingBook.id, { status: "read", rating, notes });
      refresh();
    } catch (e) {}
    setRatingBook(null);
  };

  const handleDelete = async (id) => {
    try {
      await base44.entities.Book.delete(id);
      refresh();
    } catch (e) {}
  };

  return (
    <div className="space-y-5">
      <BookSearch />
      {books.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-6">
          No books yet. Search a title above to start your list!
        </p>
      ) : (
        groups.map((g) => {
          const list = books.filter((b) => b.status === g.id);
          if (list.length === 0) return null;
          return (
            <div key={g.id} className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {g.label} · {list.length}
              </p>
              {list.map((b) => (
                <BookCard key={b.id} book={b} onStatusChange={handleStatusChange} onDelete={handleDelete} />
              ))}
            </div>
          );
        })
      )}

      <AnimatePresence>
        {ratingBook && (
          <RatingModal
            book={ratingBook}
            onClose={() => setRatingBook(null)}
            onSave={handleRatingSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}