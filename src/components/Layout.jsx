import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import BottomNav from "./BottomNav";
import { useTheme } from "@/hooks/useTheme";
import PullToRefresh from "./PullToRefresh";
import AnimatedOutlet from "./AnimatedOutlet";
import { getTabFromPath, setTabPath } from "@/lib/tabStack";

export default function Layout() {
  useTheme();
  const location = useLocation();

  useEffect(() => {
    const tab = getTabFromPath(location.pathname);
    setTabPath(tab, location.pathname);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md bg-background min-h-screen relative shadow-2xl shadow-black/5 safe-top">
        <main style={{ paddingBottom: "calc(6rem + env(safe-area-inset-bottom, 0px))" }}>
          <PullToRefresh>
            <AnimatedOutlet />
          </PullToRefresh>
        </main>
        <BottomNav />
      </div>
    </div>
  );
}