// Per-tab navigation state — remembers each bottom-nav tab's last path so
// switching tabs restores the previous screen instead of always going to root.
// Re-selecting the active tab navigates to its root (handled in BottomNav).

const tabPaths = {
  home: "/home",
  calendar: "/calendar",
  categories: "/categories",
  profile: "/profile",
};

export function getTabFromPath(pathname) {
  if (pathname.startsWith("/calendar")) return "calendar";
  if (pathname.startsWith("/category") || pathname.startsWith("/track"))
    return "categories";
  if (
    pathname.startsWith("/profile") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/pricing")
  )
    return "profile";
  return "home";
}

export function getTabPath(tab) {
  return tabPaths[tab] || `/${tab}`;
}

export function setTabPath(tab, path) {
  tabPaths[tab] = path;
}