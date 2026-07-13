import { useState, useEffect } from "react";
import { Loader2, Bell, Mail, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import SettingCard from "@/components/settings/SettingCard";
import SettingToggleRow from "@/components/settings/SettingToggleRow";

export default function SettingsNotifications() {
  const [loading, setLoading] = useState(true);
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [emailOptIn, setEmailOptIn] = useState(false);
  const [savingField, setSavingField] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        setReminderEnabled(!!me.reminder_enabled);
        setEmailOptIn(!!me.reminder_email_opt_in);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const handleToggleReminders = async (val) => {
    setReminderEnabled(val);
    setSavingField("reminder");
    try {
      await base44.auth.updateMe({ reminder_enabled: val });
      if (!val) setEmailOptIn(false);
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
        <SettingCard
          title="Smart Reminders"
          description="Get nudged when your DO-brain items are due — so nothing slips through the cracks."
        >
          <SettingToggleRow
            title="Enable reminders"
            description="When you capture a DO item, a reminder is automatically created at the AI-suggested time. Due reminders appear on your home screen."
            checked={reminderEnabled}
            onChange={handleToggleReminders}
          />

          {reminderEnabled && (
            <div className="border-t border-border/20 pt-3">
              <SettingToggleRow
                title="Email nudges"
                description="Also get an email when a reminder is due, so you're nudged even when you're not in the app."
                checked={emailOptIn}
                onChange={handleToggleEmail}
              />
            </div>
          )}
        </SettingCard>

        {reminderEnabled && (
          <SettingCard title="How it works" description="The full loop from capture to nudge.">
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">1. Capture a DO item</p>
                  <p className="text-xs text-muted-foreground">When you capture something and the AI files it as a DO, a reminder is created at the suggested time.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Bell className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">2. See it on your home screen</p>
                  <p className="text-xs text-muted-foreground">When the reminder time arrives, it pops up on your home dashboard with actions: Done, Snooze, or Dismiss.</p>
                </div>
              </div>
              {emailOptIn && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">3. Get an email nudge</p>
                    <p className="text-xs text-muted-foreground">If email nudges are on, you'll also get an email so you don't miss it while away from the app.</p>
                  </div>
                </div>
              )}
            </div>
          </SettingCard>
        )}

        <SettingCard title="Daily Digest" description="A separate email summarizing your day.">
          <div className="flex items-start gap-3">
            <Mail className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground leading-relaxed">
              Your daily digest email can be toggled from the Profile page. It includes upcoming DO items and recent REMEMBER thoughts.
            </p>
          </div>
        </SettingCard>
      </div>
    </div>
  );
}