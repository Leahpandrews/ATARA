import Header from "@/components/Header";
import Greeting from "@/components/dashboard/Greeting";
import BrainDumpCTA from "@/components/dashboard/BrainDumpCTA";
import QuickCapture from "@/components/dashboard/QuickCapture";
import RecentDumps from "@/components/dashboard/RecentDumps";
import TodayFocus from "@/components/dashboard/TodayFocus";
import CategoryGrid from "@/components/dashboard/CategoryGrid";

export default function Home() {
  return (
    <div>
      <Header />
      <div className="space-y-6 py-4">
        <Greeting />
        <BrainDumpCTA />
        <QuickCapture />
        <RecentDumps />
        <TodayFocus />
        <CategoryGrid />
      </div>
    </div>
  );
}