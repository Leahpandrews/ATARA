import { Link } from "react-router-dom";
import { Menu, Search, Bell, CalendarDays } from "lucide-react";
import { LogoA } from "@/components/brand/BrandLogos";

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-background/80 backdrop-blur-xl px-5 py-3 flex items-center justify-between">
      <button className="w-10 h-10 flex items-center justify-center text-foreground">
        <Menu className="w-5 h-5" />
      </button>
      <div className="absolute left-1/2 -translate-x-1/2 w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center">
        <LogoA className="w-7 h-7" />
      </div>
      <div className="flex items-center gap-1">
        <Link to="/calendar" className="w-10 h-10 flex items-center justify-center text-foreground">
          <CalendarDays className="w-5 h-5" />
        </Link>
        <button className="w-10 h-10 flex items-center justify-center text-foreground">
          <Search className="w-5 h-5" />
        </button>
        <button className="w-10 h-10 flex items-center justify-center text-foreground relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
            3
          </span>
        </button>
      </div>
    </header>
  );
}