// Which bottom-nav tab owns a given path — used only to highlight the active tab.
// Tab buttons always navigate to their own root path, so a remembered "last screen"
// can never send a tab to an unrelated page (e.g. Home -> /capture).

export function getTabFromPath(pathname) {
  if (pathname.startsWith("/calendar")) return "calendar";
  if (pathname.startsWith("/category") || pathname.startsWith("/track"))
    return "categories";
  if (
    pathname.startsWith("/profile") ||
    pathname.startsWith("/settings") ||
    pathname.startsWith("/pricing") ||
    pathname.startsWith("/usage")
  )
    return "profile";
  return "home";
}