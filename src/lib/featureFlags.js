// Central runtime feature switches for ATARA.
//
// iosExternalUpgrade — shows a U.S.-only "Upgrade" action inside the iOS app that opens the
// existing web checkout in the device browser (App Review Guideline 3.1.1(a), U.S. storefront
// only). Kept DISABLED until Apple clarifies Guideline 3.1.3(b) for a website-only subscription
// model. Flip to `true` and publish to enable it in the native iOS build — no other changes needed.
export const FEATURE_FLAGS = {
  iosExternalUpgrade: false,
};