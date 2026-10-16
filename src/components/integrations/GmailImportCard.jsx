import { useState } from "react";
import { Mail, Loader2, CheckCircle, AlertCircle, Inbox } from "lucide-react";
import { base44 } from "@/api/base44Client";

/**
 * Shows an "Import starred emails" button when Gmail is connected.
 * Calls the import-gmail-messages backend function and displays the result.
 */
export default function GmailImportCard({ connected }) {
  const [status, setStatus] = useState("idle"); // idle | importing | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleImport = async () => {
    if (status === "importing") return;
    setStatus("importing");
    setError("");
    try {
      const res = await base44.functions.invoke("import-gmail-messages", {});
      const data = res?.data || res;
      if (data?.error) throw new Error(data.error);
      setResult(data);
      setStatus("done");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Import failed. Make sure Gmail is connected.";
      setError(msg === "gmail_not_connected" ? "Gmail isn't connected yet." : msg);
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setResult(null);
    setError("");
  };

  if (!connected) return null;

  if (status === "importing") {
    return (
      <div className="rounded-2xl bg-muted/30 p-4 flex items-center gap-3">
        <Loader2 className="w-5 h-5 text-primary animate-spin shrink-0" />
        <div>
          <p className="text-sm font-medium text-foreground">Importing starred emails...</p>
          <p className="text-sm text-muted-foreground">Reading and organizing each email. This can take 30-60 seconds.</p>
        </div>
      </div>
    );
  }

  if (status === "done" && result) {
    return (
      <div className="rounded-2xl bg-brand-green/10 border border-brand-green/20 p-4">
        <div className="flex items-start gap-3 mb-3">
          <CheckCircle className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-foreground">
              {result.imported > 0 ? `${result.imported} emails imported!` : "Already up to date"}
            </p>
            <p className="text-sm text-muted-foreground">
              {result.imported > 0
                ? "Your starred emails have been organized into Think, Do, Remember, and Track."
                : result.message || "All starred emails were already imported."}
            </p>
          </div>
        </div>
        {result.imported > 0 && (
          <div className="flex gap-4 text-sm text-muted-foreground pl-8">
            {result.deduped > 0 && <span>Already imported: {result.deduped}</span>}
            {result.failed > 0 && <span>Failed: {result.failed}</span>}
            <span>Total found: {result.total}</span>
          </div>
        )}
        <button
          onClick={reset}
          className="mt-3 text-sm font-medium text-primary hover:underline pl-8"
        >
          Import again
        </button>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="rounded-2xl bg-red-50 border border-red-200 p-4">
        <div className="flex items-start gap-3 mb-2">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-foreground">{error}</p>
        </div>
        <button onClick={reset} className="text-sm font-medium text-primary hover:underline pl-8">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-muted/30 p-4">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Inbox className="w-4.5 h-4.5 text-primary" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Import starred emails</p>
          <p className="text-sm text-muted-foreground">
            Star emails in Gmail, then tap below to bring them into ATARA as organized thoughts.
          </p>
        </div>
      </div>
      <button
        onClick={handleImport}
        className="w-full h-11 rounded-full bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-2"
      >
        <Mail className="w-4 h-4" />
        Import starred emails
      </button>
    </div>
  );
}