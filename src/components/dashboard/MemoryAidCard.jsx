import { useState, useEffect } from "react";
import { Sparkles, Send, Footprints } from "lucide-react";
import { MosaicImg } from "@/components/brand/BrandLogos";
import { base44 } from "@/api/base44Client";
import WhatWasIDoing from "@/components/memoryaid/WhatWasIDoing";

export default function MemoryAidCard() {
  const [enabled, setEnabled] = useState(null);
  const [crumb, setCrumb] = useState("");
  const [saving, setSaving] = useState(false);
  const [todayCount, setTodayCount] = useState(0);
  const [recallOpen, setRecallOpen] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setEnabled(!!me.memory_aid_enabled);
        if (me.memory_aid_enabled) {
          await refreshCount();
        }
      } catch (e) {
        setEnabled(false);
      }
    })();
  }, []);

  const refreshCount = async () => {
    try {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      const crumbs = await base44.entities.Breadcrumb.list("-created_date", 50);
      const today = (crumbs || []).filter(
        (c) => c.created_date && new Date(c.created_date) >= start
      );
      setTodayCount(today.length);
    } catch (e) {}
  };

  const handleDrop = async () => {
    if (!crumb.trim()) return;
    setSaving(true);
    try {
      await base44.entities.Breadcrumb.create({ content: crumb.trim() });
      setCrumb("");
      await refreshCount();
    } catch (e) {}
    setSaving(false);
  };

  if (enabled === null) return null;
  if (!enabled) return null;

  return (
    <>
      <div className="mx-5 p-4 rounded-3xl bg-card border border-primary/20 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
            <MosaicImg className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-bold text-foreground">Breadcrumbs</p>
            {todayCount > 0 && (
              <p className="text-xs text-muted-foreground">
                {todayCount} breadcrumb{todayCount === 1 ? "" : "s"} today
              </p>
            )}
          </div>
        </div>

        {/* Quick breadcrumb input */}
        <div className="flex items-center gap-2 mb-3">
          <input
            value={crumb}
            onChange={(e) => setCrumb(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleDrop()}
            placeholder="Just searched... / was about to... / thinking about..."
            className="flex-1 h-11 px-3 bg-muted/30 rounded-xl text-sm text-foreground placeholder:text-muted-foreground/50 outline-none focus:ring-1 focus:ring-primary"
          />
          <button
            onClick={handleDrop}
            disabled={!crumb.trim() || saving}
            className="w-11 h-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center disabled:opacity-40 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

        {/* What was I doing button */}
        <button
          onClick={() => setRecallOpen(true)}
          className="w-full h-11 rounded-xl bg-primary/10 text-primary font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/15 transition-colors"
        >
          <Sparkles className="w-4 h-4" />
          What was I doing?
        </button>
      </div>

      <WhatWasIDoing open={recallOpen} onClose={() => setRecallOpen(false)} />
    </>
  );
}