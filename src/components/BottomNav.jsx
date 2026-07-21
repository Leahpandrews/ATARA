import { Link, useLocation } from "react-router-dom";
import { Home, Search, Plus, LayoutGrid, User } from "lucide-react";

export default function BottomNav() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-card/80 backdrop-blur-xl border-t border-border/40 z-40">
      <div className="flex items-center justify-around h-16 px-4">
        <Link to="/home" aria-label="Home" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/home") ? "text-primary" : "text-muted-foreground"}`}>
          <Home className="w-5 h-5" />
        </Link>
        <Link to="/search" aria-label="Search" className={`flex items-center justify-center w-11 h-11 rounded-xl ${isActive("/search") ? "text-primary" : "text-muted-foreground"}`}>
          <Search className="w-5 h-5" />
        </Link>
        <Link to="/capture" aria-label="Capture" className="flex items-center justify-center -mt-8">
          <div className="w-14 h-14 bg-primary rounded-full flex items-center justify-center shadow-lg shadow-primary/30 border-4 border-background">
            <Plus className="w-6 h-6 text-primary-foreground" />
          </div>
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