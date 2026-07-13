import { useState, useEffect } from "react";
import { Loader2, Bell, BellOff, Mail, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

const styles = [
  {
    id: "quiet",
    label: "Quiet",
    description: "In-app only. See reminders on your home screen — no emails.",
    email: false,
    digest: false,
  },
  {
    id: "daily",
    label: "Daily",
    description: "In-app reminders + a morning digest email summarizing your day.",
    email: false,
    digest: true,
  },
  {
    id: "active",
    label: "Active",
    description: "In-app reminders + email nudges for due items + daily digest.",
    email: true,
    digest: true,
  },
];

export default function SettingsNotifications() {
  const [loading, setLoading] = useState(true);
  const [notifEnabled, setNotifEnabled] = useState(false);
  const [style, setStyle] = useState("daily");
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [digestOptIn, setDigestOptIn] = useState(false);
  const [savingField, setSavingField] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setNotifEnabled(!!me.notification_enabled);
        setStyle(me.notification_style || "daily");
        setReminderEnabled(!!me.reminder_enabled);
        setEmailOptIn(!!me.reminder_email_opt_in);
        setDigestOptIn(!!me.digest_opt_in);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const handleMasterToggle = async (val) => {
    setNotifEnabled(val);
    setSavingField("master");
    try {
      const updates = { notification_enabled: val };
      if (val) {
        const s = styles.find((s) => s.id === style);
        updates.reminder_enabled = true;
        updates.reminder_email_opt_in = s.email;
        updates.digest_opt_in = s.digest;
        setReminderEnabled(true);
        setEmailOptIn(s.email);
        setDigestOptIn(s.digest);
      } else {
        updates.reminder_enabled = false;
        updates.reminder_email_opt_in = false;
        updates.digest_opt_in = false;
        setReminderEnabled(false);
        setEmailOptIn(false);
        setDigestOptIn(false);
      }
      await base44.auth.updateMe(updates);
    } catch (e) {
      setNotifEnabled(!val);
    }
    setSavingField(null);
  };

  const handleStyleChange = async (newStyle) => {
    const prevStyle = style;
    setStyle(newStyle);
    setSavingField("style");
    const s = styles.find((s) => s.id === newStyle);
    try {
      await base44.auth.updateMe({
        notification_style: newStyle,
        reminder_email_opt_in: s.email,
        digest_opt_in: s.digest,
      });
      setEmailOptIn(s.email);
      setDigestOptIn(s.digest);
    } catch (e) {
      setStyle(prevStyle);
    }
    setSavingField(null);
  };

  const handleToggleReminders = async (val) => {
    setReminderEnabled(val);
    setSavingField("reminders");
    try {
      await base44.auth.updateMe({ reminder_enabled: val });
    } catch (e) {
      setReminderEnabled(!val);
    }
    setSavingField(null);
  };

  const handleToggleEmail = async (val) => {
    setEmailOptIn(val);
    setSavingField("email");
    try {
      await base44.auth.updateMe({ reminder_email_opt_in: val });
    } catch (e) {
      setEmailOptIn(!val);
    }
    setSavingField(null);
  };

  const handleToggleDigest = async (val) => {
    setDigestOptIn(val);
    setSavingField("digest");
    try {
      await base44.auth.updateMe({ digest_opt_in: val });
    } catch (e) {
      setDigestOptIn(!val);
    }
    setSavingField(null);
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
      <SettingsSubHeader title="Notifications" />
      <div className="px-5 space-y-6">
        {/* Master Toggle */}
        <SettingCard
          title="Notifications"
          description="Control how and when Brain Dump nudges you about your thoughts."
        >
          <SettingToggleRow
            title="Enable notifications"
            description="When on, you'll get in-app reminders and optional emails for your DO-brain items and daily digest."
            checked={notifEnabled}
            onChange={handleMasterToggle}
          />
        </SettingCard>

        {notifEnabled ? (
          <>
            {/* Notification Style */}
            <SettingCard
              title="Notification Style"
              description="Pick a preset — you can fine-tune individual settings below."
            >
              <div className="space-y-2">
                {styles.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleStyleChange(s.id)}
                    className={`w-full flex items-start gap-3 p-3 rounded-2xl border-2 transition-colors text-left ${
                      style === s.id ? "border-primary bg-primary/5" : "border-border/30"
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        style === s.id ? "bg-primary/15" : "bg-muted/50"
                      }`}
                    >
                      <Bell
                        className={`w-5 h-5 ${style === s.id ? "text-primary" : "text-muted-foreground"}`}
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-foreground">{s.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{s.description}</p>
                    </div>
                    {style === s.id && (
                      savingField === "style" ? (
                        <Loader2 className="w-5 h-5 text-primary shrink-0 mt-1 animate-spin" />
                      ) : (
                        <Check className="w-5 h-5 text-primary shrink-0 mt-1" />
                      )
                    )}
                  </button>
                ))}
              </div>
            </SettingCard>

            {/* Individual Toggles */}
            <SettingCard
              title="Fine-tune"
              description="Customize individual notification types."
            >
              <SettingToggleRow
                title="Smart Reminders"
                description="Create reminders for DO items at the AI-suggested time. Due reminders appear on your home screen."
                checked={reminderEnabled}
                onChange={handleToggleReminders}
              />
              <SettingToggleRow
                title="Email Nudges"
                description="Get an email when a reminder is due, so you're nudged even when away from the app."
                checked={emailOptIn}
                onChange={handleToggleEmail}
              />
              <SettingToggleRow
                title="Daily Digest"
                description="A morning email summarizing your Remember thoughts and upcoming Do-brain events."
                checked={digestOptIn}
                onChange={handleToggleDigest}
              />
            </SettingCard>

            {/* How it works */}
            <SettingCard title="How it works">
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">1. Capture a DO item</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      When the AI files a thought as a DO, a reminder is created at the suggested time.
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">2. See it on your home screen</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      When the reminder time arrives, it pops up on your home dashboard with Done, Snooze, or Dismiss.
                    </p>
                  </div>
                </div>
                {emailOptIn && (
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <Mail className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">3. Get an email nudge</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        You'll also get an email so you don't miss it while away from the app.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </SettingCard>
          </>
        ) : (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-3xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
              <BellOff className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground max-w-xs mx-auto">
              Notifications are off. Turn them on to get reminders for your DO items and a daily digest email.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}