import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, CalendarDays, LayoutGrid, User } from "lucide-react";
import { getTabFromPath } from "@/lib/tabStack";

const TABS = [
  { id: "home", label: "Home", icon: Home, rootPath: "/home" },
  { id: "calendar", label: "Calendar", icon: CalendarDays, rootPath: "/calendar" },
  { id: "categories", label: "Categories", icon: LayoutGrid, rootPath: "/categories" },
  { id: "profile", label: "Profile", icon: User, rootPath: "/profile" },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentTab = getTabFromPath(location.pathname);

  // Tapping the tab you're already on resets it to its root path.
  const handleTabClick = (e, tab) => {
    if (currentTab !== tab.id) return;
    e.preventDefault();
    if (location.pathname !== tab.rootPath) {
      navigate(tab.rootPath, { replace: true });
    }
  };

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md lg:max-w-3xl xl:max-w-5xl bg-card/80 backdrop-blur-xl border-t border-border/40 z-40 safe-bottom">
      <div className="flex items-center justify-around h-16 px-4">
        {TABS.map((tab) => {
          const isActive = currentTab === tab.id;
          return (
            <Link
              key={tab.id}
              to={tab.rootPath}
              onClick={(e) => handleTabClick(e, tab)}
              aria-label={tab.label}
              className={`flex items-center justify-center w-11 h-11 rounded-xl ${
                isActive ? "text-primary" : "text-muted-foreground"
              }`}
            >
              <tab.icon className="w-5 h-5" />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}