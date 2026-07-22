import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { CircleLogo } from "@/components/brand/BrandLogos";
import { Button } from "@/components/ui/button";

export default function Landing() {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) window.location.href = "/home";
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <main className="flex-1 flex items-center justify-center px-5 py-12">
        <div className="max-w-xl w-full text-center space-y-6">
          <CircleLogo className="w-20 h-20 mx-auto" />

          <div className="space-y-2">
            <h1 className="text-4xl font-bold font-heading tracking-[0.06em]">ATARA</h1>
            <p className="text-lg font-subtitle text-foreground/80">
              An AI-powered organization and productivity app
            </p>
          </div>

          <p className="text-base leading-relaxed text-foreground/90">
            ATARA helps users capture and organize thoughts, tasks, reminders, ideas, lists,
            and personal information in one place. Its AI features help categorize information
            and surface relevant content. Users may optionally connect Google services such
            as Gmail, Google Calendar, and Google Drive. ATARA accesses Google user data only
            after the user grants permission and only to provide the features the user requests.
          </p>

          <p className="text-sm italic text-muted-foreground">
            Taking your mind from scattered to settled. Inspired by ataraxia: a state of
            clarity, calm, and tranquility of the mind.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button asChild className="h-12 px-8">
              <Link to="/login">Log in</Link>
            </Button>
            <Button asChild variant="outline" className="h-12 px-8">
              <Link to="/register">Get started</Link>
            </Button>
          </div>

          <div className="text-sm pt-4">
            <a href="https://ataraapp.com/privacy" className="text-primary hover:underline">
              Privacy Policy
            </a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://ataraapp.com/terms" className="text-primary hover:underline">
              Terms of Service
            </a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://ataraapp.com/about" className="text-primary hover:underline">
              About
            </a>
            <span className="mx-2 text-muted-foreground">·</span>
            <a href="https://ataraapp.com/help" className="text-primary hover:underline">
              Help
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}