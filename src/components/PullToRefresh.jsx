import { useRef, useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, RefreshCw } from "lucide-react";

const THRESHOLD = 70;
const MAX_PULL = 100;

export default function PullToRefresh({ children }) {
  const queryClient = useQueryClient();
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const ref = useRef({ startY: 0, distance: 0, pulling: false, refreshing: false });

  useEffect(() => {
    const handleTouchStart = (e) => {
      const s = ref.current;
      if (window.scrollY <= 0 && !s.refreshing) {
        s.startY = e.touches[0].clientY;
        s.distance = 0;
        s.pulling = true;
      }
    };

    const handleTouchMove = (e) => {
      const s = ref.current;
      if (!s.pulling || s.refreshing) return;
      const distance = e.touches[0].clientY - s.startY;
      if (distance > 0) {
        s.distance = Math.min(distance * 0.5, MAX_PULL);
        setPullDistance(s.distance);
      }
    };

    const handleTouchEnd = async () => {
      const s = ref.current;
      if (!s.pulling) return;
      s.pulling = false;
      if (s.distance >= THRESHOLD) {
        s.refreshing = true;
        setRefreshing(true);
        setPullDistance(THRESHOLD);
        try {
          await queryClient.invalidateQueries();
        } finally {
          s.refreshing = false;
          s.distance = 0;
          setRefreshing(false);
          setPullDistance(0);
        }
      } else {
        s.distance = 0;
        setPullDistance(0);
      }
    };

    document.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("touchmove", handleTouchMove, { passive: true });
    document.addEventListener("touchend", handleTouchEnd, { passive: true });

    return () => {
      document.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };
  }, [queryClient]);

  const showIndicator = pullDistance > 0 || refreshing;
  const isPulling = ref.current.pulling;

  return (
    <>
      {showIndicator && (
        <div
          className="flex items-center justify-center overflow-hidden"
          style={{
            height: pullDistance,
            transition: isPulling ? "none" : "height 0.2s ease-out",
          }}
        >
          {refreshing ? (
            <Loader2 className="w-6 h-6 text-primary animate-spin" />
          ) : (
            <RefreshCw
              className="w-5 h-5 text-muted-foreground"
              style={{ transform: `rotate(${pullDistance * 3}deg)` }}
            />
          )}
        </div>
      )}
      {children}
    </>
  );
}