import { CircleLogoBlack } from "@/components/brand/BrandLogos";

export default function BrandLoading() {
  return (
    <div
      className="fixed inset-0 flex flex-col items-center justify-center bg-background gap-6"
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      <CircleLogoBlack className="w-24 h-24 animate-[floatA_4s_ease-in-out_infinite]" />
      <div className="h-1 w-10 rounded-full bg-primary/80 animate-pulse" />
      <p className="text-sm text-muted-foreground font-body tracking-wide">
        Settling your thoughts…
      </p>
    </div>
  );
}