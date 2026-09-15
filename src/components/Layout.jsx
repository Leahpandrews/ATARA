import { Outlet } from "react-router-dom";
import BottomNav from "./BottomNav";
import { useTheme } from "@/hooks/useTheme";

export default function Layout() {
  useTheme();
  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div className="w-full max-w-md bg-background min-h-screen relative shadow-2xl shadow-black/5 safe-top">
        <main style={{ paddingBottom: "calc(6rem + env(safe-area-inset-bottom, 0px))" }}>
          <Outlet />
        </main>
        <BottomNav />
      </div>
    </div>
  );
}