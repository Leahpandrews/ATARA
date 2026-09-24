import { Link } from "react-router-dom";
import { PenLine, Share2, Bell } from "lucide-react";
import { CircleLogo } from "@/components/brand/BrandLogos";

const FEATURES = [
  {
    icon: PenLine,
    tint: "#EAD8C1",
    text: "Capture first. Save thoughts without deciding where they belong.",
  },
  {
    icon: Share2,
    tint: "#C7CCB8",
    text: "Let AI connect the pieces. Turn scattered information into something useful.",
  },
  {
    icon: Bell,
    tint: "#D9C3B1",
    text: "Find it when it matters. Surface the right reminder, idea, or next step at the right time.",
  },
];

export default function Landing() {
  return (
    <div className="relative min-h-dvh bg-background overflow-hidden flex flex-col">
      {/* Decorative watercolor washes in corners */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-40 -left-40 w-[28rem] h-[28rem] rounded-full opacity-[0.13] blur-3xl"
          style={{ background: "#26364D" }}
        />
        <div
          className="absolute -top-24 -right-48 w-80 h-80 rounded-full opacity-[0.15] blur-3xl"
          style={{ background: "#BF7E64" }}
        />
        <div
          className="absolute -bottom-40 -left-24 w-72 h-72 rounded-full opacity-[0.14] blur-3xl"
          style={{ background: "#A0A68A" }}
        />
        <div
          className="absolute -bottom-32 -right-40 w-[26rem] h-[26rem] rounded-full opacity-[0.12] blur-3xl"
          style={{ background: "#BF7E64" }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-14 max-w-2xl mx-auto text-center">
        {/* Logo */}
        <CircleLogo className="w-28 h-28 mb-1" />

        {/* Hero */}
        <h1 className="text-4xl sm:text-5xl font-bold font-heading text-foreground tracking-[0.08em] mt-6">
          ATARA
        </h1>
        <div className="w-12 h-px bg-border my-4" />
        <p className="text-lg sm:text-xl font-heading text-foreground">
          A calmer place for everything on your mind.
        </p>

        {/* Body */}
        <p className="text-sm sm:text-base text-muted-foreground leading-relaxed max-w-md mt-6">
          Your mind was not meant to hold every task, idea, reminder, and loose end. Capture it
          naturally, and ATARA helps organize it, connect it, and bring it back when it matters.
        </p>

        {/* Features */}
        <div className="space-y-5 mt-12 w-full max-w-md">
          {FEATURES.map((f) => (
            <div key={f.text} className="flex items-center gap-4 text-left">
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center shrink-0"
                style={{ background: f.tint }}
              >
                <f.icon className="w-5 h-5 text-foreground" strokeWidth={1.5} />
              </div>
              <p className="text-sm sm:text-base text-foreground leading-snug">{f.text}</p>
            </div>
          ))}
        </div>

        {/* Inspirational divider */}
        <div className="flex items-center gap-4 w-full max-w-sm mt-14">
          <div className="flex-1 h-px bg-border" />
          <p className="text-xs sm:text-sm italic text-muted-foreground whitespace-nowrap px-1">
            Inspired by ataraxia
          </p>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* CTA buttons */}
        <div className="flex gap-3 mt-10">
          <Link
            to="/register"
            className="h-12 px-8 rounded-full bg-accent text-accent-foreground font-medium text-sm flex items-center justify-center hover:opacity-90 transition-opacity min-w-[130px]"
          >
            Register
          </Link>
          <Link
            to="/login"
            className="h-12 px-8 rounded-full bg-accent text-accent-foreground font-medium text-sm flex items-center justify-center hover:opacity-90 transition-opacity min-w-[130px]"
          >
            Login
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 pb-8 text-center">
        <div className="text-xs sm:text-sm text-muted-foreground">
          <Link to="/privacy" className="hover:text-foreground transition-colors">
            Privacy Policy
          </Link>
          <span className="mx-2">·</span>
          <Link to="/terms" className="hover:text-foreground transition-colors">
            Terms of Service
          </Link>
          <span className="mx-2">·</span>
          <Link to="/about" className="hover:text-foreground transition-colors">
            About
          </Link>
          <span className="mx-2">·</span>
          <Link to="/help" className="hover:text-foreground transition-colors">
            Help
          </Link>
        </div>
      </div>
    </div>
  );
}