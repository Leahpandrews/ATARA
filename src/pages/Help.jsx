import { Link } from "react-router-dom";
import { ArrowLeft, LifeBuoy } from "lucide-react";

export default function Help() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="max-w-2xl mx-auto px-5 py-10">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to ATARA
        </Link>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-primary/10 flex items-center justify-center">
            <LifeBuoy className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-heading">Help & Support</h1>
            <p className="text-xs text-muted-foreground">We're here to help</p>
          </div>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          <section>
            <h2 className="text-lg font-bold mb-2">Getting Started</h2>
            <p>
              Create an account with your email or Google, then follow the onboarding steps to set
              up your categories, calendar, and AI preferences. Once you're in, capture a thought
              from the home screen to see ATARA organize it for you.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold mb-2">Contact Us</h2>
            <p>
              Questions, feedback, or need a hand?{" "}
              <Link to="/support" className="text-primary underline">Fill out our support form</Link>
              {" "}or email us at{" "}
              <a className="text-primary underline" href="mailto:contact@ataraapp.com">contact@ataraapp.com</a>.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold mb-2">Connecting Google Services</h2>
            <p>
              Signing in with Google only creates your ATARA account. Connecting Drive, Calendar,
              or Gmail is a separate step — each shows a permission screen explaining what ATARA
              will access and why before you approve it. You can disconnect any service anytime
              from Connected Accounts in Settings. See our{" "}
              <Link to="/privacy" className="text-primary underline">Privacy Policy</Link> for full
              details.
            </p>
          </section>
          <section>
            <h2 className="text-lg font-bold mb-2">More</h2>
            <p>
              See our <Link to="/privacy" className="text-primary underline">Privacy Policy</Link> and{" "}
              <Link to="/terms" className="text-primary underline">Terms of Service</Link>.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}