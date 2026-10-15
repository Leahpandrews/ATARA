import { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { base44 } from "@/api/base44Client";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";
import { Sparkles, Upload, FileText, Loader2, CheckCircle, AlertCircle, MessageSquare, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25 MB
const ACCEPTED_TYPES = ".json,.txt,.md,.csv,.html";

const sourceLabels = {
  chatgpt: "ChatGPT",
  claude: "Claude",
  gemini: "Gemini",
  perplexity: "Perplexity",
  unknown: "AI",
};

export default function ImportAI() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [status, setStatus] = useState("idle"); // idle | uploading | processing | done | error
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const [showInstructions, setShowInstructions] = useState(false);
  const { canUse } = useEntitlements();
  const [upgrade, setUpgrade] = useState({ open: false, feature: null });

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // ZIP check — can't extract ZIPs server-side.
    if (file.name.toLowerCase().endsWith(".zip")) {
      setError("Please unzip your ChatGPT export first and upload the conversations.json file inside.");
      setStatus("error");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Size check.
    if (file.size > MAX_FILE_SIZE) {
      setError("File is too large (25 MB max). Try exporting fewer conversations or a smaller file.");
      setStatus("error");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Entitlement check — same limits as photo/doc analysis.
    if (!canUse("photo_doc")) {
      setUpgrade({ open: true, feature: "photo_doc" });
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setFileName(file.name);
    setStatus("uploading");
    setError("");

    try {
      // Upload privately — AI conversations are personal.
      const upRes = await base44.integrations.Core.UploadPrivateFile({ file });
      const file_uri = upRes?.file_uri;
      if (!file_uri) throw new Error("Upload failed");

      // Create a temporary signed URL so the backend can read the private file.
      const signRes = await base44.integrations.Core.CreateFileSignedUrl({
        file_uri,
        expires_in: 300,
      });
      const signed_url = signRes?.signed_url;
      if (!signed_url) throw new Error("Could not generate file URL");

      setStatus("processing");

      const res = await base44.functions.invoke("import-ai-memory", {
        file_url: signed_url,
        file_name: file.name,
      });

      const data = res?.data || res;
      if (data?.error) throw new Error(data.error);

      setResult(data);
      setStatus("done");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Something went wrong. Please try again.";
      if (msg === "limit_reached") {
        setUpgrade({ open: true, feature: "photo_doc" });
        setStatus("idle");
        return;
      }
      setError(msg);
      setStatus("error");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const reset = () => {
    setStatus("idle");
    setResult(null);
    setError("");
    setFileName("");
  };

  // --- Processing state ---
  if (status === "uploading" || status === "processing") {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#fdf9ff] to-[#fbfaf7]">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Importing</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 flex flex-col items-center justify-center px-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-16 h-16 rounded-full bg-white shadow-sm flex items-center justify-center mb-6"
          >
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </motion.div>
          <h2 className="text-xl font-bold text-foreground text-center mb-2">
            {status === "uploading" ? "Uploading your file..." : "Organizing your conversations..."}
          </h2>
          <p className="text-sm text-muted-foreground text-center max-w-xs">
            {status === "uploading"
              ? "Securing your file for processing."
              : "ATARA is reading each conversation and sorting it into the right place. This can take 30-60 seconds for larger files."}
          </p>
          {fileName && (
            <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
              <FileText className="w-4 h-4" />
              <span className="truncate max-w-[200px]">{fileName}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  // --- Done state ---
  if (status === "done" && result) {
    const sourceLabel = sourceLabels[result.source] || "AI";
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Import Complete</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 px-5 flex flex-col items-center justify-center">
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", delay: 0.1 }}
            className="w-20 h-20 rounded-full bg-brand-green/15 flex items-center justify-center mb-6"
          >
            <CheckCircle className="w-10 h-10 text-brand-green" />
          </motion.div>

          <h3 className="text-2xl font-bold text-foreground text-center mb-2">
            {result.imported > 0 ? `${result.imported} conversations imported!` : "Already up to date"}
          </h3>
          <p className="text-sm text-muted-foreground text-center mb-6 max-w-xs">
            {result.imported > 0
              ? `Your ${sourceLabel} conversations have been organized into Think, Do, Remember, and Track.`
              : result.message || "All conversations in this file were already imported."}
          </p>

          {result.imported > 0 && (
            <div className="w-full max-w-sm space-y-2 mb-6">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border/30">
                <span className="text-sm text-muted-foreground">Source</span>
                <span className="text-sm font-semibold text-foreground">{sourceLabel}</span>
              </div>
              {result.deduped > 0 && (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border/30">
                  <span className="text-sm text-muted-foreground">Already imported</span>
                  <span className="text-sm font-semibold text-foreground">{result.deduped}</span>
                </div>
              )}
              {result.failed > 0 && (
                <div className="flex items-center justify-between p-3 rounded-2xl bg-card border border-border/30">
                  <span className="text-sm text-muted-foreground">Failed</span>
                  <span className="text-sm font-semibold text-foreground">{result.failed}</span>
                </div>
              )}
            </div>
          )}

          <div className="w-full max-w-sm space-y-3">
            <button
              onClick={() => navigate("/home")}
              className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
            >
              <Sparkles className="w-5 h-5" />
              View in ATARA
            </button>
            <button
              onClick={reset}
              className="w-full h-14 rounded-full bg-card border border-border/30 text-foreground font-semibold flex items-center justify-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Import Another File
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Error state ---
  if (status === "error") {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="flex items-center justify-between px-5 h-14">
          <BackButton />
          <h2 className="font-semibold text-foreground">Import Error</h2>
          <div className="w-6" />
        </div>
        <div className="flex-1 px-5 flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h3 className="text-xl font-bold text-foreground text-center mb-2">Couldn't import this file</h3>
          <p className="text-sm text-muted-foreground text-center mb-6 max-w-xs">{error}</p>
          <button
            onClick={reset}
            className="w-full max-w-sm h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
          >
            <Upload className="w-5 h-5" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // --- Idle state (main upload screen) ---
  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14">
        <BackButton />
        <h2 className="font-semibold text-foreground">Import from AI</h2>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
            <MessageSquare className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Import your AI conversations</h1>
            <p className="text-sm text-muted-foreground">ChatGPT, Claude, Gemini & more</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-5">
          Bring your conversations from other AI tools into ATARA. We'll automatically read and organize each one into the right place — Think, Do, Remember, or Track.
        </p>

        {/* Instructions */}
        <div className="rounded-2xl bg-card border border-border/30 mb-5 overflow-hidden">
          <button
            onClick={() => setShowInstructions((s) => !s)}
            className="w-full flex items-center justify-between p-4"
          >
            <span className="text-sm font-semibold text-foreground">How to export your conversations</span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform ${showInstructions ? "rotate-180" : ""}`} />
          </button>
          <AnimatePresence>
            {showInstructions && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-foreground">ChatGPT</p>
                    <p className="text-sm text-muted-foreground">
                      Settings → Data Controls → Export Data. Wait for the email, download the ZIP, unzip it, and upload the <span className="font-medium text-foreground">conversations.json</span> file here.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-foreground">Claude</p>
                    <p className="text-sm text-muted-foreground">
                      Settings → Account → Export Data. Upload the JSON file from the download.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <p className="text-sm font-medium text-foreground">Other AI tools</p>
                    <p className="text-sm text-muted-foreground">
                      Export as JSON or text (.json, .txt, .md, .csv, .html). We'll do our best to parse any format.
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Upload area */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_TYPES}
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full rounded-3xl border-2 border-dashed border-border/50 flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground hover:bg-muted/30 transition-colors"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
            <Upload className="w-7 h-7 text-primary" />
          </div>
          <p className="text-sm font-medium text-foreground">Tap to select a file</p>
          <p className="text-sm text-muted-foreground/70">JSON, TXT, MD, CSV, or HTML — up to 25 MB</p>
        </button>

        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
          <Sparkles className="w-4 h-4 text-primary shrink-0" />
          <p>Uses 1 photo/doc analysis credit per import (same as uploading a photo). Available on the free plan.</p>
        </div>
      </div>

      <UpgradeSheet
        open={upgrade.open}
        onClose={() => setUpgrade({ open: false, feature: null })}
        feature={upgrade.feature}
      />
    </div>
  );
}