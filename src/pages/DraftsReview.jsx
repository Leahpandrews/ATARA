import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { base44 } from "@/api/base44Client";
import {
  Pencil,
  Loader2,
  HelpCircle,
  AlertTriangle,
  Archive,
  Trash2,
  RotateCw,
  Check,
  ArrowRight,
  FileText,
  Camera,
  Mic,
  Paperclip,
  Sparkles,
} from "lucide-react";

const STATUS_META = {
  draft: { label: "Draft", icon: Pencil, color: "text-muted-foreground", bg: "bg-muted/50", desc: "Started but not finished" },
  uploading: { label: "Uploading", icon: Loader2, color: "text-blue-500", bg: "bg-blue-500/10", desc: "Photo/file still uploading" },
  processing: { label: "Processing", icon: Loader2, color: "text-amber-500", bg: "bg-amber-500/10", desc: "AI still working" },
  needs_review: { label: "Needs Review", icon: HelpCircle, color: "text-primary", bg: "bg-primary/10", desc: "Quick Check not finished" },
  failed: { label: "Failed", icon: AlertTriangle, color: "text-destructive", bg: "bg-destructive/10", desc: "Processing didn't complete" },
  archived: { label: "Archived", icon: Archive, color: "text-muted-foreground", bg: "bg-muted/30", desc: "Set aside" },
};

const ACTIVE_STATUSES = ["draft", "uploading", "processing", "needs_review", "failed"];

const SOURCE_ICON = {
  web_text: FileText,
  web_voice: Mic,
  photo_upload: Camera,
  file_upload: Paperclip,
  ios_siri: Sparkles,
  ios_action_button: Sparkles,
  android_widget: Sparkles,
  share_sheet: Sparkles,
  plaud_import: Sparkles,
  notion_import: Sparkles,
  email_forward: Sparkles,
};

function timeAgo(iso) {
  if (!iso) return "";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export default function DraftsReview() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [archived, setArchived] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const results = await Promise.all(
        ACTIVE_STATUSES.map((s) =>
          base44.entities.BrainDump.filter({ processing_status: s }, "-updated_date", 100).catch(() => [])
        )
      );
      const merged = results
        .flatMap((r) => r || [])
        .sort(
          (a, b) =>
            new Date(b.last_saved_at || b.updated_date || b.created_date).getTime() -
            new Date(a.last_saved_at || a.updated_date || a.created_date).getTime()
        );
      setItems(merged);
      try {
        const arch = await base44.entities.BrainDump.filter({ processing_status: "archived" }, "-updated_date", 50);
        setArchived(arch || []);
      } catch (e) {
        setArchived([]);
      }
    } catch (e) {
      setItems([]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = ACTIVE_STATUSES.reduce((acc, s) => {
    acc[s] = items.filter((i) => i.processing_status === s).length;
    return acc;
  }, {});

  const resume = (item) => {
    navigate("/capture", {
      state: {
        draftText: item.original_content || item.content || "",
        draftId: item.id,
        photoUrl: item.photo_url || "",
      },
    });
  };

  const confirmItem = async (item) => {
    setBusyId(item.id);
    const prev = items;
    setItems((xs) => xs.filter((x) => x.id !== item.id));
    try {
      await base44.entities.BrainDump.update(item.id, {
        processing_status: "confirmed",
        last_saved_at: new Date().toISOString(),
      });
    } catch (e) {
      setItems(prev);
    }
    setBusyId(null);
  };

  const archiveItem = async (item) => {
    setBusyId(item.id);
    const prevItems = items;
    const prevArchived = archived;
    setItems((xs) => xs.filter((x) => x.id !== item.id));
    setArchived((xs) => [{ ...item, processing_status: "archived" }, ...xs]);
    try {
      await base44.entities.BrainDump.update(item.id, {
        processing_status: "archived",
        last_saved_at: new Date().toISOString(),
      });
    } catch (e) {
      setItems(prevItems);
      setArchived(prevArchived);
    }
    setBusyId(null);
  };

  const deleteItem = async (item) => {
    setBusyId(item.id);
    const prevItems = items;
    const prevArchived = archived;
    setItems((xs) => xs.filter((x) => x.id !== item.id));
    setArchived((xs) => xs.filter((x) => x.id !== item.id));
    try {
      await base44.entities.BrainDump.delete(item.id);
    } catch (e) {
      setItems(prevItems);
      setArchived(prevArchived);
    }
    setBusyId(null);
  };

  const renderItem = (item) => {
    const meta = STATUS_META[item.processing_status] || STATUS_META.draft;
    const SrcIcon = SOURCE_ICON[item.capture_source] || FileText;
    const isDraft = item.processing_status === "draft";
    const isFailed = item.processing_status === "failed";
    const isReview = item.processing_status === "needs_review";
    const isInflight = item.processing_status === "uploading" || item.processing_status === "processing";
    const preview = item.title || item.original_content || item.content || "Untitled";
    return (
      <div key={item.id} className="p-4 rounded-2xl bg-card border border-border/30 shadow-sm">
        <div className="flex items-start gap-3">
          <div className={`w-11 h-11 rounded-xl ${meta.bg} flex items-center justify-center shrink-0`}>
            <meta.icon className={`w-4 h-4 ${meta.color} ${isInflight ? "animate-spin" : ""}`} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className={`text-sm font-semibold ${meta.color}`}>{meta.label}</span>
              <span className="text-sm text-muted-foreground/60">·</span>
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <SrcIcon className="w-3 h-3" /> {item.capture_source?.replace(/_/g, " ") || "capture"}
              </span>
            </div>
            <p className="text-sm font-medium text-foreground line-clamp-2">{preview}</p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {timeAgo(item.last_saved_at || item.updated_date || item.created_date)}
              {item.failure_reason ? ` · ${item.failure_reason}` : ""}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 mt-3">
          {(isDraft || isFailed) && (
            <button
              onClick={() => resume(item)}
              className="flex-1 min-w-[110px] h-11 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-1.5"
            >
              <RotateCw className="w-4 h-4" /> {isFailed ? "Retry" : "Resume"}
            </button>
          )}
          {isReview && (
            <>
              <button
                onClick={() => navigate(`/thought/${item.id}`)}
                className="flex-1 min-w-[100px] h-11 rounded-xl bg-muted/50 text-foreground text-sm font-medium flex items-center justify-center gap-1.5"
              >
                Review <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => confirmItem(item)}
                disabled={busyId === item.id}
                className="flex-1 min-w-[100px] h-11 rounded-xl bg-primary/10 text-primary text-sm font-medium flex items-center justify-center gap-1.5"
              >
                <Check className="w-4 h-4" /> Confirm
              </button>
            </>
          )}
          {isInflight && (
            <span className="flex-1 h-11 rounded-xl bg-muted/30 text-muted-foreground text-sm font-medium flex items-center justify-center">
              {item.processing_status === "uploading" ? "Still uploading…" : "Still processing…"}
            </span>
          )}
          <button
            onClick={() => archiveItem(item)}
            disabled={busyId === item.id}
            className="h-11 px-3 rounded-xl bg-muted/30 text-muted-foreground text-sm font-medium flex items-center justify-center"
          >
            <Archive className="w-4 h-4" />
          </button>
          <button
            onClick={() => deleteItem(item)}
            disabled={busyId === item.id}
            className="h-11 px-3 rounded-xl bg-destructive/10 text-destructive text-sm font-medium flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  const empty = items.length === 0 && archived.length === 0;

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <BackButton />
        <h2 className="font-semibold text-foreground">Drafts & Review</h2>
        <div className="w-6" />
      </div>
      <div className="px-5 space-y-5">
        <p className="text-sm text-muted-foreground px-1">
          Recover interrupted captures and finish anything that needs a second look.
        </p>

        <div className="flex flex-wrap gap-2">
          {ACTIVE_STATUSES.map((s) => {
            const m = STATUS_META[s];
            return (
              <div
                key={s}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full ${m.bg} ${m.color} text-sm font-medium`}
              >
                <m.icon className={`w-3.5 h-3.5 ${s === "uploading" || s === "processing" ? "animate-spin" : ""}`} />
                {m.label}
                <span className="font-bold">{counts[s] || 0}</span>
              </div>
            );
          })}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
          </div>
        ) : empty ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-2xl bg-muted/40 flex items-center justify-center mb-3">
              <Check className="w-7 h-7 text-brand-green" />
            </div>
            <p className="text-sm font-medium text-foreground">All caught up</p>
            <p className="text-sm text-muted-foreground mt-1">No drafts or items needing review.</p>
          </div>
        ) : (
          <>
            <div className="space-y-3">{items.map(renderItem)}</div>
            {archived.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-muted-foreground mb-2 px-1 mt-4">Archived</h3>
                <div className="space-y-3">{archived.map(renderItem)}</div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}