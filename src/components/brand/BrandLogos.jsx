// ATARA brand logo assets (transparent PNGs).
// LogoA   — mosaic "A" lettermark  → small brand spots (header, footer, onboarding, favicon)
// MosaicImg — broken mosaic cluster → feature icons that sit next to words (Memory Aid, stats, etc.)
// CircleLogo — full ATARA lockup    → larger brand surfaces (login, register, about)

export const MOSAIC_A =
  "https://media.base44.com/images/public/6a3ff10ead88517a2b22c5c8/74bc83d54_AtaraAppDesigns1.png";
export const BROKEN_MOSAIC =
  "https://media.base44.com/images/public/6a3ff10ead88517a2b22c5c8/ca8602571_AtaraAppDesigns.png";
export const CIRCLE_LOGO =
  "https://media.base44.com/images/public/6a3ff10ead88517a2b22c5c8/273303cbd_AtaraAppDesigns2.png";
export const CIRCLE_LOGO_BLACK =
  "https://media.base44.com/images/public/6a3ff10ead88517a2b22c5c8/5a8c645e4_AtaraAppDesigns3.png";

export function LogoA({ className = "" }) {
  return <img src={MOSAIC_A} alt="ATARA" className={`object-contain ${className}`} />;
}

export function MosaicImg({ className = "" }) {
  return <img src={BROKEN_MOSAIC} alt="" aria-hidden="true" className={`object-contain ${className}`} />;
}

export function CircleLogo({ className = "" }) {
  return (
    <img
      src={CIRCLE_LOGO}
      alt="ATARA — from scattered to settled"
      className={`object-contain ${className}`}
    />
  );
}

export function CircleLogoBlack({ className = "" }) {
  return (
    <img
      src={CIRCLE_LOGO_BLACK}
      alt="ATARA — from scattered to settled"
      className={`object-contain ${className}`}
    />
  );
}