// Store-aware helpers for the Base44 native wrapper (a webview shell around the published app).
// The wrapper can't read the App Store storefront directly, so the platform is inferred from the
// device user agent and the region from the device locale.
import isNativeApp from "@/lib/isNativeApp";
import { FEATURE_FLAGS } from "@/lib/featureFlags";

export function getNativePlatform() {
  if (typeof navigator === "undefined") return null;
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  return null;
}

// Approximate U.S.-region check from the device locale. Apple's external-purchase-link rule
// applies to the U.S. storefront only, so every non-U.S. user must not see the link.
export function isUSRegion() {
  if (typeof navigator === "undefined") return false;
  const candidates = [navigator.language, ...(navigator.languages || [])].filter(Boolean);
  return candidates.some((tag) => {
    try {
      const region = new Intl.Locale(tag).region;
      return region ? region === "US" : /[-_]US$/i.test(tag);
    } catch {
      return /[-_]US$/i.test(tag);
    }
  });
}

// True only when the U.S.-only iOS upgrade link should be shown: the feature is switched on,
// we're inside the native app, the device is iOS, and the region looks like the U.S.
// Android and every non-U.S. user always get the consumption-only experience.
export function isIOSExternalUpgradeEnabled() {
  return (
    FEATURE_FLAGS.iosExternalUpgrade &&
    isNativeApp() &&
    getNativePlatform() === "ios" &&
    isUSRegion()
  );
}

// Opens a URL in the device browser instead of the in-app webview. Apple's U.S.
// external-purchase-link rule requires the purchase to complete OUTSIDE the app — a checkout
// that opens inside the webview still violates Guideline 3.1.1.
export function openInBrowser(url) {
  const win = window.open(url, "_blank", "noopener,noreferrer");
  if (win) return;
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  document.body.appendChild(a);
  a.click();
  a.remove();
}