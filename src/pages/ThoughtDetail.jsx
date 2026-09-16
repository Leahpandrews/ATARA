import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import {
  ArrowLeft, Pencil, Save, Trash2, Sparkles, Tag, CheckCircle, X, Share2,
} from "lucide-react";
import { useCategories } from "@/hooks/useBrainData";
import { getBrainMeta } from "@/components/dashboard/brainMeta";
import AssistantEdit from "@/components/thoughts/AssistantEdit";
import ShareSheet from "@/components/thoughts/ShareSheet";
import Attachments from "@/components/thoughts/Attachments";
import DictateButton from "@/components/DictateButton";
import AskAtara from "@/components/thoughts/AskAtara";
import SheetSelect from "@/components/SheetSelect";
import { useOptimisticMutation } from "@/hooks/useOptimisticMutation";
import { useToast } from "@/components/ui/use-toast";

const fmtCreated = (iso) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

function SectionLabel({ icon: Icon, children }) {
  return (
    <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 mb-2.5">
      <Icon className="w-3.5 h-3.5" /> {children}
    </p>
  );
}

export default function ThoughtDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const autoAsk = searchParams.get("ask") === "1";
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: categories = [] } = useCategories();
  const updateThought = useOptimisticMutation({
    queryKey: ["brainDumps", "home"],
    mutationFn: ({ id, data }) => base44.entities.BrainDump.update(id, data),
    updateCache: (old, { id, data }) => (old || []).map((d) => (d.id === id ? { ...d, ...data } : d)),
    toastMsg: "Couldn't save changes. Please try again.",
  });
  const deleteThought = useOptimisticMutation({
    queryKey: ["brainDumps", "home"],
    mutationFn: (id) => base44.entities.BrainDump.delete(id),
    updateCache: (old, id) => (old || []).filter((d) => d.id !== id),
    toastMsg: "Couldn't delete thought. Please try again.",
  });

  const [thought, setThought] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [savedFlash, setSavedFlash] = useState(false);
  const [showShare, setShowShare] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const t = await base44.entities.BrainDump.get(id);
        if (!cancelled) setThought(t);
      } catch (e) {
        if (!cancelled) setThought(null);
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    if (thought) {
      setForm({
        title: thought.title || "",
        content: thought.content || "",
        tags: thought.tags || "",
        category: thought.category || "",
        brain_type: thought.brain_type || "THINK",
        actions: thought.actions || "",
      });
    }
  }, [thought]);

  // backfill suggested actions if missing
  useEffect(() => {
    if (!thought || thought.actions) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `Suggest 1-2 concise, actionable next steps for this thought. Return JSON {actions: string[]}.\nTitle: ${thought.title}\nContent: ${thought.content}`,
          response_json_schema: {
            type: "object",
            properties: { actions: { type: "array", items: { type: "string" } } },
            required: ["actions"],
          },
        });
        const parsed = typeof res === "string" ? JSON.parse(res) : res;
        const acts = (parsed.actions || []).join("|||");
        if (cancelled || !acts) return;
        await base44.entities.BrainDump.update(thought.id, { actions: acts });
        setThought((t) => (t ? { ...t, actions: acts } : t));
        setForm((f) => (f ? { ...f, actions: acts } : f));
      } catch (e) {}
    })();
    return () => {
      cancelled = true;
    };
  }, [thought?.id]);

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["brainDumps"] });
  };

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    try {
      const data = {
        title: form.title,
        content: form.content,
        tags: form.tags,
        category: form.category,
        brain_type: form.brain_type,
        actions: form.actions,
      };
      const updated = await updateThought.mutateAsync({ id, data });
      setThought(updated);
      setEditMode(false);
      setSavedFlash(true);
      setTimeout(() => setSavedFlash(false), 1800);
    } catch (e) {}
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteThought.mutateAsync(id);
      navigate("/");
    } catch (e) {}
    setDeleting(false);
  };

  const discardEdit = () => {
    setForm({
      title: thought.title || "",
      content: thought.content || "",
      tags: thought.tags || "",
      category: thought.category || "",
      brain_type: thought.brain_type || "THINK",
      actions: thought.actions || "",
    });
    setEditMode(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!thought) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-lg font-semibold text-foreground">Thought not found</p>
        <button onClick={() => navigate("/")} className="mt-4 text-sm text-primary font-medium">
          Back home
        </button>
      </div>
    );
  }

  const meta = getBrainMeta(thought.brain_type);
  const BrainIconCmp = meta.icon;
  const tagsList = (thought.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
  const actionsList = (thought.actions || "").split("|||").map((a) => a.trim()).filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14 sticky top-0 bg-background/80 backdrop-blur-xl z-20">
        <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center">
          <ArrowLeft className="w-5 h-5 text-foreground" />
        </button>
        <span className="text-sm font-semibold text-foreground">Thought</span>
        {editMode ? (
          <button onClick={discardEdit} className="w-10 h-10 flex items-center justify-center">
            <X className="w-5 h-5 text-foreground" />
          </button>
        ) : (
          <div className="flex items-center gap-1">
            <button onClick={() => setShowShare(true)} className="w-10 h-10 flex items-center justify-center">
              <Share2 className="w-5 h-5 text-foreground" />
            </button>
            <button onClick={() => setEditMode(true)} className="w-10 h-10 flex items-center justify-center">
              <Pencil className="w-5 h-5 text-foreground" />
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 px-5 pb-28">
        {editMode ? (
          <>
            <div className="relative mb-2">
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full text-2xl font-bold bg-transparent outline-none text-foreground pr-10"
              />
              <DictateButton value={form.title} onChange={(v) => setForm({ ...form, title: v })} className="absolute top-0 right-0 w-8 h-8" />
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <SheetSelect
                value={form.brain_type}
                onChange={(v) => setForm({ ...form, brain_type: v })}
                options={["THINK", "DO", "REMEMBER", "TRACK"].map((b) => ({ value: b, label: b }))}
                triggerClassName="px-4 py-1.5 rounded-full text-sm font-bold bg-muted text-foreground border border-border/40 w-auto"
              />
              <SheetSelect
                value={form.category}
                onChange={(v) => setForm({ ...form, category: v })}
                options={[
                  { value: "", label: "No category" },
                  ...(categories || []).map((c) => ({ value: c.name, label: c.name })),
                ]}
                triggerClassName="px-4 py-1.5 rounded-full text-sm font-bold bg-muted text-foreground border border-border/40 w-auto"
              />
            </div>

            <div className="mb-4">
              {thought.photo_url && (
                <img src={thought.photo_url} alt={thought.title} className="w-full max-h-60 object-cover rounded-2xl mb-3" />
              )}
              <div className="relative">
                <textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Edit your thought..."
                  className="w-full max-h-[45vh] overflow-y-auto p-4 rounded-3xl bg-card border border-border/30 text-foreground text-base leading-relaxed resize-none outline-none focus:ring-1 focus:ring-primary pr-12"
                />
                <DictateButton value={form.content} onChange={(v) => setForm({ ...form, content: v })} className="absolute top-2 right-2 w-9 h-9 bg-background/80 border border-border/40 shadow-sm" />
              </div>
            </div>

            <div className="mb-4">
              <label className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 mb-2">
                <Tag className="w-3.5 h-3.5" /> Tags (comma separated)
              </label>
              <input
                value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })}
                className="w-full h-10 rounded-2xl bg-card border border-border/30 px-4 text-sm outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="mb-4">
              <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Suggested Actions
              </p>
              <div className="relative">
                <textarea
                  value={form.actions}
                  onChange={(e) => setForm({ ...form, actions: e.target.value })}
                  placeholder="One action per line"
                  className="w-full max-h-32 overflow-y-auto p-3 rounded-2xl bg-card border border-border/30 text-sm outline-none focus:ring-1 focus:ring-primary resize-none pr-10"
                />
                <DictateButton value={form.actions} onChange={(v) => setForm({ ...form, actions: v })} className="absolute top-2 right-2 w-8 h-8 bg-background/80 border border-border/40 shadow-sm" />
              </div>
            </div>

            <AssistantEdit
              thought={form}
              categories={categories}
              onApplied={(updated) => setForm({ ...form, ...updated })}
            />
          </>
        ) : (
          <>
            {/* Your Capture — the original words, photo or document */}
            <section className="mb-6">
              <SectionLabel icon={Pencil}>Your Capture</SectionLabel>
              <div className="max-h-[45vh] overflow-y-auto p-4 rounded-3xl bg-card border border-border/30">
                {thought.photo_url && (
                  <img src={thought.photo_url} alt={thought.title} className="w-full max-h-60 object-cover rounded-2xl mb-3" />
                )}
                <p className="whitespace-pre-wrap text-foreground text-base leading-relaxed">{thought.content || "No content."}</p>
              </div>
              <div className="mt-3">
                <Attachments brainDumpId={thought.id} />
              </div>
            </section>

            {/* ATARA Understood — title, place, category, dates, actions */}
            <section className="mb-6">
              <SectionLabel icon={Sparkles}>ATARA Understood</SectionLabel>
              <h1 className="text-2xl font-bold text-foreground mb-3 leading-tight">
                {thought.title || "Untitled"}
              </h1>

              <div className="flex flex-wrap gap-2 mb-3">
                <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${meta.bg} ${meta.color} flex items-center gap-1.5`}>
                  <BrainIconCmp className="w-3.5 h-3.5" /> {meta.label}
                </span>
                {thought.category && (
                  <span className="px-3 py-1.5 rounded-full text-sm font-bold bg-muted text-foreground">
                    {thought.category}
                  </span>
                )}
                {thought.created_date && (
                  <span className="px-3 py-1.5 rounded-full text-sm font-medium bg-muted/40 text-muted-foreground">
                    {fmtCreated(thought.created_date)}
                  </span>
                )}
              </div>

              {tagsList.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {tagsList.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1.5 bg-muted/50 rounded-full text-sm font-medium text-muted-foreground"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {thought.ai_summary && (
                <div className="mb-3 p-4 rounded-3xl bg-primary/5 border border-primary/20">
                  <p className="text-sm text-foreground leading-relaxed">{thought.ai_summary}</p>
                </div>
              )}

              <div>
                <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-1.5 mb-2">
                  <CheckCircle className="w-3.5 h-3.5" /> Suggested Actions
                </p>
                {actionsList.length > 0 ? (
                  <div className="space-y-2">
                    {actionsList.map((a, i) => (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-muted/30">
                        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <CheckCircle className="w-4 h-4 text-primary" />
                        </div>
                        <span className="text-sm text-foreground">{a}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No actions yet.</p>
                )}
              </div>
            </section>

            {/* Ask ATARA — subsequent questions and generated answers */}
            <section className="mb-6 p-4 rounded-3xl bg-card border border-border/30">
              <AskAtara
                thought={thought}
                autoOpen={autoAsk}
                onUpdate={(u) => setThought(u)}
              />
            </section>
          </>
        )}
      </div>

      <div className="fixed bottom-0 inset-x-0 bg-background/90 backdrop-blur-xl border-t border-border/30 px-5 py-4 z-30">
        <div className="flex gap-3 max-w-md mx-auto">
          {editMode ? (
            <>
              <button
                onClick={discardEdit}
                className="flex-1 h-14 rounded-full border border-border/40 text-foreground font-semibold flex items-center justify-center"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-[2] h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-primary/20"
              >
                {saving ? (
                  <span className="w-5 h-5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-5 h-5" />
                )}
                {savedFlash ? "Saved!" : "Save"}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex-1 h-14 rounded-full border border-destructive/40 text-destructive font-semibold flex items-center justify-center gap-2"
              >
                <Trash2 className="w-5 h-5" /> Delete
              </button>
              <button
                onClick={() => setEditMode(true)}
                className="flex-[2] h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              >
                <Pencil className="w-5 h-5" /> Edit Thought
              </button>
            </>
          )}
        </div>
      </div>

      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-6"
          onClick={() => setConfirmDelete(false)}
        >
          <div className="bg-card rounded-3xl p-6 w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-foreground">Delete this thought?</h3>
            <p className="text-sm text-muted-foreground mt-1">This can't be undone.</p>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => setConfirmDelete(false)}
                className="flex-1 h-12 rounded-full border border-border/40 text-foreground font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 h-12 rounded-full bg-destructive text-destructive-foreground font-semibold disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showShare && <ShareSheet thought={thought} onClose={() => setShowShare(false)} />}
    </div>
  );
}