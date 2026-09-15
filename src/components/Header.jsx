import { Link } from "react-router-dom";
import { Search, Settings } from "lucide-react";
import { LogoA } from "@/components/brand/BrandLogos";

export default function Header() {
  return (
    <header className="sticky z-40 bg-background/80 backdrop-blur-xl px-5 py-3 flex items-center justify-between" style={{ top: "env(safe-area-inset-top, 0px)" }}>
      <span className="w-10 h-10" aria-hidden="true" />
      <div className="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
        <LogoA className="w-7 h-7" />
      </div>
      <div className="flex items-center gap-1">
        <Link to="/search" aria-label="Search" className="w-10 h-10 flex items-center justify-center text-foreground">
          <Search className="w-5 h-5" />
        </Link>
        <Link to="/settings" aria-label="Settings" className="w-10 h-10 flex items-center justify-center text-foreground">
          <Settings className="w-5 h-5" />
        </Link>
      </div>
    </header>
  );
}