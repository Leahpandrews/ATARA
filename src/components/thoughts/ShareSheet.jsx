import { Mail, MessageSquare, X } from "lucide-react";

/**
 * Share sheet for a thought — email and text (SMS) options.
 * Uses native mailto: and sms: links to open the user's own apps.
 * `thought` is a BrainDump record.
 */
export default function ShareSheet({ thought, onClose }) {
  const title = thought.title || "Untitled thought";
  const content = thought.content || "";
  const summary = thought.ai_summary ? `\n\nSummary: ${thought.ai_summary}` : "";
  const body = `${title}\n\n${content}${summary}`;
  const encodedBody = encodeURIComponent(body);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center px-4 pb-4"
      onClick={onClose}
    >
      <div
        className="bg-card rounded-3xl w-full max-w-md shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 pb-3">
          <h3 className="text-lg font-bold text-foreground">Share thought</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center">
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>

        <div className="px-5 pb-6 space-y-3">
          <a
            href={`mailto:?subject=${encodedTitle}&body=${encodedBody}`}
            className="flex items-center gap-3 p-4 rounded-2xl bg-muted/40 hover:bg-muted/60 transition-colors"
          >
            <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground">Send as Email</p>
              <p className="text-xs text-muted-foreground">Opens your mail app — you review & send</p>
            </div>
          </a>

          <a
            href={`sms:?&body=${encodedBody}`}
            className="flex items-center gap-3 p-4 rounded-2xl bg-muted/40 hover:bg-muted/60 transition-colors"
          >
            <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <MessageSquare className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground">Text message</p>
              <p className="text-xs text-muted-foreground">Open in your messages app</p>
            </div>
          </a>

          <p className="text-xs text-muted-foreground/70 text-center pt-1">
            Shares the title, content{thought.ai_summary ? ", and AI summary" : ""} of this thought.
          </p>
        </div>
      </div>
    </div>
  );
}