import BottomNav from "./BottomNav";
import PullToRefresh from "./PullToRefresh";
import AnimatedOutlet from "./AnimatedOutlet";

export default function Layout() {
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