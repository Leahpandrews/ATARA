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
    <div className="min-h-dvh bg-background flex justify-center">
      <div className="w-full max-w-md lg:max-w-3xl xl:max-w-5xl bg-background min-h-dvh relative shadow-2xl shadow-black/5 safe-top">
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