// Detects whether the app is running inside the Base44 native iOS/Android wrapper
// (a full-screen webview shell) vs a regular browser tab. Used to gate features
// that aren't allowed inside native app-store builds (e.g. third-party checkout),
// so the native app never triggers a payment flow the stores would reject.
let cached;
export function isNativeApp() {
  if (cached !== undefined) return cached;
  if (typeof window === "undefined") return (cached = false);
  // Allow forcing native mode for testing in the builder preview / browser.
  const params = new URLSearchParams(window.location.search);
  if (params.get("native") === "1") return (cached = true);
  // Standard signals that the page is running as an installed / full-screen app
  // rather than a browser tab. The Base44 native shell runs the webview in
  // standalone display mode.
  const standalone =
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true;
  return (cached = Boolean(standalone));
}

export default isNativeApp;