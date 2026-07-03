import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Settings, Brain, CheckCircle, Flame, Award, TrendingUp, Mail, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Switch } from "@/components/ui/switch";
import { useBrainDumps } from "@/hooks/useBrainData";

const achievements = [
  { title: "First Brain Dump", desc: "Captured your first thought", icon: Award, bg: "bg-yellow-100", color: "text-yellow-600" },
  { title: "Week Warrior", desc: "7-day streak achieved", icon: TrendingUp, bg: "bg-green-100", color: "text-green-600" },
  { title: "Idea Machine", desc: "50+ ideas captured", icon: Brain, bg: "bg-purple-100", color: "text-purple-600" },
];

export default function Profile() {
  const [optIn, setOptIn] = useState(false);
  const [profile, setProfile] = useState(null);
  const [loadingPref, setLoadingPref] = useState(true);
  const [saving, setSaving] = useState(false);

  const { data: dumps = [] } = useBrainDumps();

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setProfile(me);
        setOptIn(!!me.digest_opt_in);
      } catch (e) {
        // ignore
      } finally {
        setLoadingPref(false);
      }
    })();
  }, []);

  const stats = useMemo(() => {
    const total = dumps.length;
    const done = dumps.filter((d) => d.brain_type === "DO").length;

    // streak: consecutive days (ending today/yesterday) with at least one capture
    const days = new Set(
      (dumps || [])
        .filter((d) => d.created_date)
        .map((d) => new Date(d.created_date).toLocaleDateString("en-CA"))
    );
    let streak = 0;
    const cursor = new Date();
    for (let i = 0; i < 365; i++) {
      const key = cursor.toLocaleDateString("en-CA");
      if (days.has(key)) {
        streak++;
      } else if (i === 0) {
        // allow today to be empty, continue to yesterday
      } else {
        break;
      }
      cursor.setDate(cursor.getDate() - 1);
    }

    return [
      { label: "Thoughts Captured", value: String(total), icon: Brain, color: "text-primary" },
      { label: "Do Tasks", value: String(done), icon: CheckCircle, color: "text-green-500" },
      { label: "Days Streak", value: `${streak}`, icon: Flame, color: "text-orange-500" },
    ];
  }, [dumps]);

  const displayName = profile?.preferred_name || profile?.full_name || (profile?.email ? profile.email.split("@")[0] : "there");
  const initial = (displayName || "U").charAt(0).toUpperCase();
  const joinText = profile?.created_date
    ? `Organizing thoughts since ${new Date(profile.created_date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
    : "Organizing your thoughts";

  const toggleDigest = async (checked) => {
    const next = !optIn;
    setOptIn(next);
    setSaving(true);
    try {
      await base44.auth.updateMe({ digest_opt_in: next });
    } catch (e) {
      setOptIn(!next);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Profile</h2>
        <Link to="/settings">
          <Settings className="w-6 h-6 text-foreground" />
        </Link>
      </div>

      <div className="px-5">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-primary">{initial}</span>
          </div>
          <h1 className="text-xl font-bold text-foreground capitalize">{displayName}</h1>
          <p className="text-sm text-muted-foreground mt-1">{joinText}</p>
          {profile?.email && <p className="text-xs text-muted-foreground/70 mt-0.5">{profile.email}</p>}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Your Activity</h2>
        <div className="grid grid-cols-3 gap-3 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="text-2xl font-bold text-foreground">{stat.value}</span>
              </div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Recent Achievements</h2>
        <div className="space-y-3 mb-8">
          {achievements.map((ach) => (
            <div key={ach.title} className="flex items-center gap-4 p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
              <div className={`w-12 h-12 rounded-2xl ${ach.bg} flex items-center justify-center shrink-0`}>
                <ach.icon className={`w-6 h-6 ${ach.color}`} />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">{ach.title}</p>
                <p className="text-xs text-muted-foreground">{ach.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Settings</h2>
        <div className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-foreground">Daily Brain Digest</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                Get a morning email summary of your Remember thoughts and upcoming Do-brain events.
                {profile?.email ? <span className="block mt-1 text-foreground/70">Sends to {profile.email}</span> : null}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 pt-1">
              {saving && <Loader2 className="w-4 h-4 text-muted-foreground animate-spin" />}
              <Switch
                checked={optIn}
                disabled={loadingPref || saving}
                onCheckedChange={toggleDigest}
                aria-label="Daily digest opt in"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}