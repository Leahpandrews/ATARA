import { useState } from "react";
import { Star, X, Send } from "lucide-react";
import { motion } from "framer-motion";
import DictateButton from "@/components/DictateButton";

export default function RatingModal({ book, onClose, onSave }) {
  const [rating, setRating] = useState(book?.rating || 0);
  const [notes, setNotes] = useState(book?.notes || "");
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave({ rating, notes });
    setSaving(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4"
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm bg-card rounded-3xl p-5 shadow-xl border border-border/30"
      >
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-semibold text-foreground">How was it?</p>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-muted-foreground">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-muted-foreground mb-4 line-clamp-1">{book?.title}</p>

        <div className="flex justify-center gap-2 mb-5">
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} onClick={() => setRating(s)} className="p-0.5">
              <Star
                className={`w-8 h-8 transition-colors ${
                  rating >= s ? "text-accent fill-accent" : "text-muted-foreground/40"
                }`}
              />
            </button>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mb-2">Want to record any thoughts about this book?</p>
        <div className="relative mb-4">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Type or talk..."
            rows={3}
            className="w-full bg-muted/40 border border-border/30 rounded-2xl p-3 text-sm outline-none resize-none pr-10"
          />
          <DictateButton value={notes} onChange={setNotes} className="absolute bottom-2 right-2 w-8 h-8" />
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full h-12 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Send className="w-4 h-4" /> Save
        </button>
      </motion.div>
    </motion.div>
  );
}