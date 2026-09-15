import { Link, useLocation } from "react-router-dom";
import { Home, CalendarDays, LayoutGrid, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card/80 backdrop-blur-xl border-t border-border/40 z-40 safe-bottom">
      <div className="flex items-center justify-around h-16 px-4">
        <Link to="/home" aria-label="Home" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/home") ? "text-primary" : "text-muted-foreground"}`}>
          <Home className="w-5 h-5" />
        </Link>
        <Link to="/calendar" aria-label="Calendar" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/calendar") ? "text-primary" : "text-muted-foreground"}`}>
          <CalendarDays className="w-5 h-5" />
        </Link>
        <Link to="/categories" aria-label="Categories" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/categories") ? "text-primary" : "text-muted-foreground"}`}>
          <LayoutGrid className="w-5 h-5" />
        </Link>
        <Link to="/profile" aria-label="Profile" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/profile") ? "text-primary" : "text-muted-foreground"}`}>
          <User className="w-5 h-5" />
        </Link>
      </div>
    </nav>
  );
}