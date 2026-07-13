import Header from "@/components/Header";
import Greeting from "@/components/dashboard/Greeting";
import BrainDumpCTA from "@/components/dashboard/BrainDumpCTA";
import MemoryAidCard from "@/components/dashboard/MemoryAidCard";
import ActiveRemindersCard from "@/components/dashboard/ActiveRemindersCard";
import WeeklyReviewCard from "@/components/dashboard/WeeklyReviewCard";
import FourBrains from "@/components/dashboard/FourBrains";
import RecentDumps from "@/components/dashboard/RecentDumps";
import TodayFocus from "@/components/dashboard/TodayFocus";
import CategoryGrid from "@/components/dashboard/CategoryGrid";
import TrackersCard from "@/components/dashboard/TrackersCard";

export default function Home() {
  return (
    <div>
      <Header />
      <div className="space-y-7 py-4">
        <Greeting />
        <BrainDumpCTA />
        <ActiveRemindersCard />
        <WeeklyReviewCard />
        <MemoryAidCard />
        <FourBrains />
        <RecentDumps />
        <TodayFocus />
        <TrackersCard />
        <CategoryGrid />
      </div>
    </div>
  );
}