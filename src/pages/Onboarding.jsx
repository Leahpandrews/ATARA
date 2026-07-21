import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import OnboardingShell from "@/components/onboarding/OnboardingShell";
import StepWelcome from "@/components/onboarding/StepWelcome";
import StepAiName from "@/components/onboarding/StepAiName";
import StepFolders from "@/components/onboarding/StepFolders";
import StepBio from "@/components/onboarding/StepBio";
import StepSuggestions from "@/components/onboarding/StepSuggestions";
import StepDrives from "@/components/onboarding/StepDrives";
import StepCalendars from "@/components/onboarding/StepCalendars";
import StepVoice from "@/components/onboarding/StepVoice";
import StepRecap from "@/components/onboarding/StepRecap";

const DEFAULT_FOLDERS = [
  { name: "Work", emoji: "icon:Briefcase" },
  { name: "Business", emoji: "icon:Folder" },
  { name: "Kids", emoji: "🧸" },
  { name: "Family", emoji: "icon:Heart" },
  { name: "Travel", emoji: "icon:Plane" },
  { name: "Recipes", emoji: "🍳" },
  { name: "Shopping", emoji: "🛒" },
  { name: "Fitness", emoji: "icon:Dumbbell" },
  { name: "Health", emoji: "❤️" },
  { name: "Books", emoji: "icon:BookOpen" },
  { name: "Finances", emoji: "icon:DollarSign" },
  { name: "Dreams", emoji: "icon:Sparkles" },
  { name: "Home", emoji: "icon:Home" },
  { name: "School", emoji: "icon:GraduationCap" },
];

const TOTAL = 9;

const META = [
  { title: "Welcome!", subtitle: "What should I call you?" },
  { title: "Name your assistant", subtitle: "What would you like to call me?" },
  {
    title: "Your categories",
    subtitle:
      "Set up folders for your thoughts — like Family, Work, or Projects. I'll automatically file each thought into the right brain. Add up to 15.",
  },
  {
    title: "Tell me about you",
    subtitle: "Your job, family, anything that'll help me help you.",
  },
  {
    title: "My suggestions",
    subtitle: "Based on what you shared, here's how I'd set things up.",
  },
  { title: "Connect your drives", subtitle: "Bring your files into one place." },
  {
    title: "Connect your calendars",
    subtitle: "So I never let you miss a thing.",
  },
  {
    title: "Voice & dictation",
    subtitle:
      "Let me listen when you'd rather talk than type — we'll ask for microphone access once.",
  },
  { title: "You're all set!", subtitle: "Here's everything we just set up." },
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [userName, setUserName] = useState("");
  const [aiName, setAiName] = useState("");
  const [folders, setFolders] = useState(DEFAULT_FOLDERS);
  const [bio, setBio] = useState("");
  const [drives, setDrives] = useState([]);
  const [calendars, setCalendars] = useState([]);
  const [dictationEnabled, setDictationEnabled] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState("en-US");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    base44
      .auth.me()
      .then((u) => {
        // temporarily disabled for branding review — remind me to restore before testing
        // if (u?.onboarding_complete) window.location.href = "/";
      })
      .catch(() => {});
  }, []);

  const next = () => setStep((s) => Math.min(s + 1, TOTAL - 1));

  const finish = async () => {
    setSaving(true);
    try {
      await base44.auth.updateMe({
        preferred_name: userName || undefined,
        ai_name: aiName || undefined,
        bio: bio || undefined,
        connected_drives: drives,
        connected_calendars: calendars,
        dictation_enabled: dictationEnabled,
        capture_voice_language: voiceLanguage,
        onboarding_complete: true,
      });
      if (folders.length) {
        await base44.entities.ThoughtCategory.bulkCreate(
          folders.map((f) => ({
            name: f.name,
            emoji: f.emoji || "",
            count: 0,
          }))
        );
      }
    } catch {
      // non-blocking
    } finally {
      setSaving(false);
      window.location.href = "/home";
    }
  };

  const skipToHome = () => {
    base44
      .auth.updateMe({
        preferred_name: userName || undefined,
        onboarding_complete: false,
      })
      .catch(() => {});
    window.location.href = "/home";
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <StepWelcome
            value={userName}
            onChange={setUserName}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 1:
        return (
          <StepAiName
            value={aiName}
            onChange={setAiName}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 2:
        return (
          <StepFolders
            folders={folders}
            setFolders={setFolders}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 3:
        return (
          <StepBio
            value={bio}
            onChange={setBio}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 4:
        return (
          <StepSuggestions
            bio={bio}
            folders={folders}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 5:
        return (
          <StepDrives
            selected={drives}
            setSelected={setDrives}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 6:
        return (
          <StepCalendars
            selected={calendars}
            setSelected={setCalendars}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 7:
        return (
          <StepVoice
            dictationEnabled={dictationEnabled}
            setDictationEnabled={setDictationEnabled}
            language={voiceLanguage}
            setLanguage={setVoiceLanguage}
            onNext={next}
            onSkip={skipToHome}
          />
        );
      case 8:
        return (
          <StepRecap
            userName={userName}
            aiName={aiName}
            folders={folders}
            bio={bio}
            drives={drives}
            calendars={calendars}
            onFinish={finish}
            saving={saving}
          />
        );
      default:
        return null;
    }
  };

  return (
    <OnboardingShell
      step={step}
      total={TOTAL}
      title={META[step].title}
      subtitle={META[step].subtitle}
    >
      {renderStep()}
    </OnboardingShell>
  );
}