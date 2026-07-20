import { useState } from "react";
import { Link } from "react-router-dom";
import BackButton from "@/components/BackButton";
import { ArrowLeft } from "lucide-react";
import MoodTracker from "@/components/trackers/MoodTracker";
import SymptomTracker from "@/components/trackers/SymptomTracker";
import HabitTracker from "@/components/trackers/HabitTracker";
import QuickLog from "@/components/trackers/QuickLog";
import BookTracker from "@/components/trackers/BookTracker";
import ReadingTimeLog from "@/components/trackers/ReadingTimeLog";
import FitnessTracker from "@/components/trackers/FitnessTracker";

const tabs = [
  { id: "mood", label: "Mood" },
  { id: "symptoms", label: "Symptoms" },
  { id: "habits", label: "Habits" },
  { id: "reading", label: "Reading" },
  { id: "fitness", label: "Fitness" },
];

export default function Trackers() {
  const [tab, setTab] = useState("mood");

  return (
    <div className="min-h-screen pb-28">
      <div className="flex items-center gap-3 px-5 h-14 mb-2">
        <BackButton />
        <h1 className="text-lg font-bold text-foreground">Trackers</h1>
      </div>
      <div className="px-5">
        <div className="mb-5">
          <QuickLog />
        </div>
        <div className="flex gap-2 mb-5">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                tab === t.id ? "bg-primary text-primary-foreground" : "bg-muted/50 text-muted-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        {tab === "mood" && <MoodTracker />}
        {tab === "symptoms" && <SymptomTracker />}
        {tab === "habits" && <HabitTracker />}
        {tab === "reading" && (
          <div className="space-y-5">
            <ReadingTimeLog />
            <div className="pt-2 border-t border-border/30">
              <BookTracker />
            </div>
          </div>
        )}
        {tab === "fitness" && <FitnessTracker />}
      </div>
    </div>
  );
}