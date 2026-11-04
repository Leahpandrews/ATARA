import { LogoA } from "@/components/brand/BrandLogos";

export default function OnboardingShell({ step, total, title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-background flex justify-center">
      <div
        className="w-full max-w-md min-h-screen flex flex-col px-5"
        style={{
          paddingTop: "calc(2rem + env(safe-area-inset-top, 0px))",
          paddingBottom: "calc(2rem + env(safe-area-inset-bottom, 0px))",
        }}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-2xl bg-primary/10 flex items-center justify-center">
              <LogoA className="w-6 h-6" />
            </div>
            <span className="font-bold text-foreground tracking-[0.06em]">ATARA</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">
            {step + 1} / {total}
          </span>
        </div>
        <div className="flex items-center gap-1.5 mb-8">
          {Array.from({ length: total }).map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
        <h1 className="text-2xl font-bold text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{subtitle}</p>
        )}
        <div className="flex-1 flex flex-col mt-6">{children}</div>
      </div>
    </div>
  );
}