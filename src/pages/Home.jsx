import Header from "@/components/Header";
import Greeting from "@/components/dashboard/Greeting";
import BrainDumpCTA from "@/components/dashboard/BrainDumpCTA";
import QuickCapture from "@/components/dashboard/QuickCapture";
import FourBrains from "@/components/dashboard/FourBrains";
import RecentDumps from "@/components/dashboard/RecentDumps";
import TodayFocus from "@/components/dashboard/TodayFocus";
import CategoryGrid from "@/components/dashboard/CategoryGrid";

export default function Home() {
  return (
    <div>
      <Header />
      <div className="space-y-7 py-4">
        <Greeting />
        <BrainDumpCTA />
        <QuickCapture />
        <FourBrains />
        <RecentDumps />
        <TodayFocus />
        <CategoryGrid />
      </div>
    </div>
  );
}