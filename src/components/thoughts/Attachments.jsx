import { useState, useEffect, useRef } from "react";
import {
  Upload,
  Link2,
  Trash2,
  File,
  FileText,
  Image as ImageIcon,
  X,
  Loader2,
} from "lucide-react";
import { base44 } from "@/api/base44Client";
import ReadAloudButton from "@/components/ReadAloudButton";
import { isAudioFile, transcribeAudioUrl } from "@/lib/mediaFileUtils";
import { useEntitlements } from "@/hooks/useEntitlements";
import UpgradeSheet from "@/components/UpgradeSheet";
import DictateButton from "@/components/DictateButton";

// Only allow http/https URLs for link attachments — prevents javascript:/data: XSS
function safeLinkUrl(url) {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") return url;
    return "";
  } catch {
    return "";
  }
}

function iconFor(name, contentType) {
  if (contentType?.startsWith("image/") || /\.(png|jpe?g|gif|webp|svg)$/i.test(name || ""))
    return ImageIcon;
  if (contentType === "application/pdf" || /\.(pdf|docx?|txt|md|rtf|csv|xlsx?)$/i.test(name || ""))
    return FileText;
  return File;
}

export default function Attachments({ brainDumpId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showLink, setShowLink] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkName, setLinkName] = useState("");
  const [savingLink, setSavingLink] = useState(false);
  const [audioTranscripts, setAudioTranscripts] = useState({});
  const [transcribing, setTranscribing] = useState(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const fileInput = useRef(null);
  const { canUse, trackUsage } = useEntitlements();

  const load = async () => {
    try {
      const [data, bd] = await Promise.all([
        base44.entities.Attachment.filter({ brain_dump_id: brainDumpId }),
        base44.entities.BrainDump.get(brainDumpId).catch(() => null),
      ]);
      const list = data || [];
      setItems(list);
      if (bd?.transcript && bd?.original_audio_url) {
        const map = {};
        list.forEach((a) => {
          if (a.kind === "file" && a.file_url === bd.original_audio_url) {
            map[a.id] = bd.transcript;
          }
        });
        setAudioTranscripts(map);
      }
    } catch (e) {
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [brainDumpId]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const up = await base44.integrations.Core.UploadFile({ file });
      const created = await base44.entities.Attachment.create({
        brain_dump_id: brainDumpId,
        name: file.name,
        kind: "file",
        file_url: up.file_url,
        source: "upload",
        content_type: file.type || "",
      });
      if (isAudioFile(file.name, file.type) && created?.id) {
        if (!canUse("voice_seconds")) {
          setUpgradeOpen(true);
        } else {
          setTranscribing(created.id);
          try {
            const transcript = await transcribeAudioUrl(up.file_url);
            if (transcript) {
              await base44.entities.BrainDump.update(brainDumpId, {
                transcript,
                original_audio_url: up.file_url,
              });
              setAudioTranscripts((m) => ({ ...m, [created.id]: transcript }));
            }
          } catch (e) {
            if (e?.response?.status === 403) setUpgradeOpen(true);
          }
          setTranscribing(null);
        }
      }
      await load();
    } catch (err) {
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const saveLink = async () => {
    const url = linkUrl.trim();
    if (!url) return;
    // Validate URL scheme — only allow http/https to prevent javascript:/data: XSS
    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return;
    } catch {
      return;
    }
    setSavingLink(true);
    try {
      let name = linkName.trim();
      if (!name) {
        try {
          name = new URL(url).hostname.replace(/^www\./, "");
        } catch {
          name = url;
        }
      }
      await base44.entities.Attachment.create({
        brain_dump_id: brainDumpId,
        name,
        kind: "link",
        link_url: url,
        source: "other",
      });
      setLinkUrl("");
      setLinkName("");
      setShowLink(false);
      await load();
    } catch (e) {
    } finally {
      setSavingLink(false);
    }
  };

  const remove = async (id) => {
    try {
      await base44.entities.Attachment.delete(id);
      setItems((xs) => xs.filter((x) => x.id !== id));
    } catch (e) {}
  };

  return (
    <div className="mb-4 rounded-3xl bg-card border border-border/30 p-4">
      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
        Files & Links
      </p>

      {items.length > 0 && (
        <div className="space-y-2 mb-3">
          {items.map((a) => {
            const Icon = a.kind === "link" ? Link2 : iconFor(a.name, a.content_type);
            const rawHref = a.kind === "link" ? a.link_url : a.file_url;
            // Sanitize link URLs to http/https only; file URLs come from the app's own upload service
            const href = a.kind === "link" ? safeLinkUrl(rawHref) : rawHref;
            const isImage = a.kind === "file" && (a.content_type?.startsWith("image/") || /\.(png|jpe?g|gif|webp)$/i.test(a.name || ""));
            return (
              <div key={a.id} className="space-y-1.5">
              <div
                className="flex items-center gap-3 p-2.5 rounded-2xl bg-muted/30"
              >
                {isImage && a.file_url ? (
                  <img
                    src={a.file_url}
                    alt={a.name}
                    className="w-10 h-11 rounded-lg object-cover shrink-0"
                  />
                ) : (
                  <div className="w-10 h-11 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 text-primary" />
                  </div>
                )}
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0"
                  >
                    <p className="text-sm font-medium text-foreground truncate">{a.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {a.kind === "link" ? a.link_url : a.kind}
                    </p>
                  </a>
                ) : (
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{a.name}</p>
                    <p className="text-sm text-muted-foreground">Invalid link</p>
                  </div>
                )}
                <button
                  onClick={() => remove(a.id)}
                  className="w-11 h-11 flex items-center justify-center text-muted-foreground hover:text-destructive shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              {a.kind === "file" && isAudioFile(a.name, a.content_type) && transcribing === a.id && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground pl-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-primary" /> Transcribing…
                </div>
              )}
              {audioTranscripts[a.id] && (
                <div className="p-3 rounded-2xl bg-muted/20 border border-border/20">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">Transcript</span>
                    <ReadAloudButton
                      text={audioTranscripts[a.id]}
                      className="px-2 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary hover:bg-primary/20"
                      label="Read aloud"
                    />
                  </div>
                  <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{audioTranscripts[a.id]}</p>
                </div>
              )}
              </div>
            );
          })}
        </div>
      )}

      {showLink && (
        <div className="space-y-2 mb-3 p-3 rounded-2xl bg-muted/30">
          <input
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="Paste a Google Drive, Dropbox, OneDrive… link"
            className="w-full h-11 rounded-xl bg-card border border-border/30 px-3 text-sm outline-none focus:ring-1 focus:ring-primary"
            autoFocus
          />
          <div className="relative">
            <input
              value={linkName}
              onChange={(e) => setLinkName(e.target.value)}
              placeholder="Label (optional)"
              className="w-full h-11 rounded-xl bg-card border border-border/30 px-3 pr-11 text-sm outline-none focus:ring-1 focus:ring-primary"
            />
            <DictateButton value={linkName} onChange={setLinkName} className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9" />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowLink(false)}
              className="flex-1 h-11 rounded-full border border-border/40 text-foreground text-sm font-medium flex items-center justify-center gap-1.5"
            >
              <X className="w-4 h-4" /> Cancel
            </button>
            <button
              onClick={saveLink}
              disabled={!linkUrl.trim() || savingLink}
              className="flex-1 h-11 rounded-full bg-primary text-primary-foreground text-sm font-medium disabled:opacity-50"
            >
              {savingLink ? "Saving…" : "Save link"}
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2">
        <input
          ref={fileInput}
          type="file"
          onChange={handleUpload}
          className="hidden"
        />
        <button
          onClick={() => fileInput.current?.click()}
          disabled={uploading}
          className="flex-1 h-11 rounded-full border border-border/40 text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/40 disabled:opacity-50"
        >
          {uploading ? (
            <span className="w-4 h-4 border-2 border-muted-foreground border-t-transparent rounded-full animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          Upload file
        </button>
        <button
          onClick={() => setShowLink((s) => !s)}
          className="flex-1 h-11 rounded-full border border-border/40 text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-muted/40"
        >
          <Link2 className="w-4 h-4" /> Paste link
        </button>
      </div>
      <UpgradeSheet open={upgradeOpen} onClose={() => setUpgradeOpen(false)} feature="voice_seconds" />
    </div>
  );
}