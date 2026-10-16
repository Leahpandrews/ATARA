import { useEffect } from "react";
import Header from "@/components/Header";
import Greeting from "@/components/dashboard/Greeting";
import BrainDumpCTA from "@/components/dashboard/BrainDumpCTA";
import TodayFocus from "@/components/dashboard/TodayFocus";
import WeeklyReviewCard from "@/components/dashboard/WeeklyReviewCard";
import FourBrains from "@/components/dashboard/FourBrains";
import { base44 } from "@/api/base44Client";

export default function Home() {
  // Fire-and-forget: if Gmail is connected, send any due reminder nudges via Gmail.
  // Fails silently if not connected — the scheduled checkReminders handles those.
  useEffect(() => {
    base44.functions.invoke("send-gmail-nudge", {}).catch(() => {});
  }, []);

  return (
    <div>
      <Header />
      <div className="space-y-7 py-4">
        <Greeting />
        <BrainDumpCTA />
        <TodayFocus />
        <WeeklyReviewCard />
        <FourBrains />
      </div>
    </div>
  );
}