import { useState, useEffect, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import { Settings, CheckCircle, Flame, Award, TrendingUp, Bell, ChevronRight, Camera, Loader2 } from "lucide-react";
import { MosaicImg } from "@/components/brand/BrandLogos";
import { base44 } from "@/api/base44Client";
import { useBrainDumps } from "@/hooks/useBrainData";

const ACHIEVEMENT_DEFS = [
  { title: "First Thought Captured", desc: "Captured your first thought", icon: Award, bg: "bg-mustard-100", color: "text-mustard-600", check: (s) => s.total >= 1 },
  { title: "Week Warrior", desc: "7-day streak achieved", icon: TrendingUp, bg: "bg-coral-100", color: "text-coral-600", check: (s) => s.streak >= 7 },
  { title: "Idea Machine", desc: "50+ ideas captured", icon: MosaicImg, bg: "bg-navy-100", color: "text-navy-600", check: (s) => s.total >= 50 },
  { title: "Getting Organized", desc: "10 thoughts organized", icon: CheckCircle, bg: "bg-[#747343]/15", color: "text-[#747343]", check: (s) => s.total >= 10 },
  { title: "Doer", desc: "5 tasks in your Do Brain", icon: CheckCircle, bg: "bg-[#747343]/15", color: "text-[#747343]", check: (s) => s.done >= 5 },
];

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileRef = useRef(null);

  const { data: dumps = [] } = useBrainDumps();

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setProfile(me);
      } catch (e) {}
    })();
  }, []);

  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const up = await base44.integrations.Core.UploadFile({ file });
      await base44.auth.updateMe({ avatar_url: up.file_url });
      setProfile((p) => (p ? { ...p, avatar_url: up.file_url } : p));
    } catch (e) {}
    setUploadingAvatar(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const statsRaw = useMemo(() => {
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

    return { total, done, streak };
  }, [dumps]);

  const stats = useMemo(() => [
    { label: "Thoughts Captured", value: String(statsRaw.total), icon: MosaicImg, color: "text-primary" },
    { label: "Do Tasks", value: String(statsRaw.done), icon: CheckCircle, color: "text-[#747343]" },
    { label: "Days Streak", value: `${statsRaw.streak}`, icon: Flame, color: "text-coral-600" },
  ], [statsRaw]);

  const achievements = useMemo(
    () => ACHIEVEMENT_DEFS.filter((a) => a.check(statsRaw)),
    [statsRaw]
  );

  const displayName = profile?.preferred_name || profile?.full_name || (profile?.email ? profile.email.split("@")[0] : "there");
  const initial = (displayName || "U").charAt(0).toUpperCase();
  const joinText = profile?.created_date
    ? `Organizing thoughts since ${new Date(profile.created_date).toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
    : "Organizing your thoughts";

  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <div className="w-11" />
        <h2 className="font-semibold text-foreground">Profile</h2>
        <Link to="/settings" className="w-11 h-11 flex items-center justify-center">
          <Settings className="w-6 h-6 text-foreground" />
        </Link>
      </div>

      <div className="px-5">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-4">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img src={profile.avatar_url} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-2xl font-bold text-primary">{initial}</span>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg border-2 border-background"
              aria-label="Change profile photo"
            >
              {uploadingAvatar ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            </button>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleAvatarPick} className="hidden" />
          </div>
          <h1 className="text-xl font-bold text-foreground capitalize">{displayName}</h1>
          <p className="text-sm text-muted-foreground mt-1">{joinText}</p>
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
          {achievements.length ? (
            achievements.map((ach) => (
              <div key={ach.title} className="flex items-center gap-4 p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
                <div className={`w-12 h-12 rounded-2xl ${ach.bg} flex items-center justify-center shrink-0`}>
                  <ach.icon className={`w-6 h-6 ${ach.color}`} />
                </div>
                <div>
                  <p className="font-semibold text-sm text-foreground">{ach.title}</p>
                  <p className="text-xs text-muted-foreground">{ach.desc}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
              <p className="text-sm text-muted-foreground text-center">
                No achievements yet — capture your first thought to start earning!
              </p>
            </div>
          )}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Settings</h2>
        <Link to="/settings/notifications" className="block">
          <div className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground">Notifications</p>
                <p className="text-xs text-muted-foreground mt-0.5">Reminders, email nudges & daily digest</p>
              </div>
              <ChevronRight className="w-5 h-5 text-muted-foreground/60 shrink-0" />
            </div>
          </div>
        </Link>
      </div>
    </div>
  );
}