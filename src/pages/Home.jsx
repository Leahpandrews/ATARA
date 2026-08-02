import Header from "@/components/Header";
import Greeting from "@/components/dashboard/Greeting";
import BrainDumpCTA from "@/components/dashboard/BrainDumpCTA";
import TodayFocus from "@/components/dashboard/TodayFocus";
import WeeklyReviewCard from "@/components/dashboard/WeeklyReviewCard";
import FourBrains from "@/components/dashboard/FourBrains";

export default function Home() {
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