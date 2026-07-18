import { useState, useEffect } from "react";
import { Loader2, Brain, Footprints, Trash2, Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

export default function SettingsMemoryAid() {
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [saving, setSaving] = useState(false);
  const [crumbs, setCrumbs] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setEnabled(!!me.memory_aid_enabled);
        if (me.memory_aid_enabled) await fetchCrumbs();
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const fetchCrumbs = async () => {
    try {
      const list = await base44.entities.Breadcrumb.list("-created_date", 30);
      setCrumbs(list || []);
    } catch (e) {}
  };

  const handleToggle = async (val) => {
    setEnabled(val);
    setSaving(true);
    try {
      await base44.auth.updateMe({ memory_aid_enabled: val });
      if (val) await fetchCrumbs();
      else setCrumbs([]);
    } catch (e) {
      setEnabled(!val);
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    setCrumbs((prev) => prev.filter((c) => c.id !== id));
    try {
      await base44.entities.Breadcrumb.delete(id);
    } catch (e) {
      await fetchCrumbs();
    }
  };

  const formatTime = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    const now = new Date();
    const isToday = d.toDateString() === now.toDateString();
    if (isToday) {
      return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    }
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="Breadcrumbs" />
      <div className="px-5 space-y-6">
        {/* Opt-in toggle */}
        <SettingCard title="Breadcrumbs" description="Let your assistant help you retrace your steps when you forget what you were doing.">
          <SettingToggleRow
            title="Enable Breadcrumbs"
            description="Drop quick breadcrumbs throughout your day. When you can't remember what you were about to do, your assistant looks at recent breadcrumbs and thoughts to help you recall."
            checked={enabled}
            onChange={handleToggle}
          />
        </SettingCard>

        {/* Privacy notice */}
        {enabled && (
          <SettingCard title="Privacy" description="How your breadcrumbs are stored and used.">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm text-foreground">
                  Breadcrumbs are short notes you manually log — nothing is tracked automatically.
                </p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  They're stored in your private account and only used when you ask "What was I doing?" to help your assistant retrace your steps. You can delete any breadcrumb at any time below.
                </p>
              </div>
            </div>
          </SettingCard>
        )}

        {/* How it works */}
        {enabled && (
          <SettingCard title="How it works" description="Three simple steps.">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Footprints className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Drop breadcrumbs</p>
                  <p className="text-xs text-muted-foreground">Quick-log what you're searching, thinking, or about to do from the home screen.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Brain className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Forget something?</p>
                  <p className="text-xs text-muted-foreground">Open the app and tap "What was I doing?" on the home screen.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Shield className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">Your assistant retraces</p>
                  <p className="text-xs text-muted-foreground">It looks at your recent breadcrumbs and captured thoughts, then surfaces what you were probably working on.</p>
                </div>
              </div>
            </div>
          </SettingCard>
        )}

        {/* Recent breadcrumbs */}
        {enabled && (
          <SettingCard title="Recent Breadcrumbs" description="Tap the trash icon to delete any breadcrumb.">
            {crumbs.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">
                No breadcrumbs yet. Drop one from the home screen!
              </p>
            ) : (
              <div className="space-y-2">
                {crumbs.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-start gap-3 p-3 rounded-xl bg-muted/20"
                  >
                    <div className="w-2 h-2 rounded-full bg-primary/40 mt-2 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-foreground break-words">{c.content}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatTime(c.created_date)}</p>
                    </div>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SettingCard>
        )}
      </div>
    </div>
  );
}