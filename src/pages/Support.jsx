import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, LifeBuoy, Loader2, CheckCircle, AlertCircle, Send } from "lucide-react";
import { base44 } from "@/api/base44Client";

const CATEGORIES = [
  "General Question",
  "Bug Report",
  "Feature Request",
  "Account Issue",
  "Billing Question",
  "Integration Help",
  "Other",
];

export default function Support() {
  const [category, setCategory] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [userEmail, setUserEmail] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | submitting | success | error
  const [error, setError] = useState("");

  useEffect(() => {
    base44.auth.isAuthenticated().then(async (authed) => {
      if (authed) {
        try {
          const me = await base44.auth.me();
          if (me?.email) {
            setUserEmail(me.email);
            setEmail(me.email);
          }
        } catch (e) {}
      }
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "submitting") return;

    setStatus("submitting");
    setError("");

    try {
      const res = await base44.functions.invoke("send-support-email", {
        email,
        category,
        subject,
        message,
      });
      const data = res?.data || res;
      if (data?.error) throw new Error(data.error);

      setStatus("success");
    } catch (err) {
      const msg = err?.response?.data?.error || err?.message || "Something went wrong. Please try again.";
      setError(msg);
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="max-w-2xl mx-auto px-5 py-10">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to ATARA
          </Link>
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-brand-green/15 flex items-center justify-center mb-5">
              <CheckCircle className="w-8 h-8 text-brand-green" />
            </div>
            <h1 className="text-2xl font-bold font-heading mb-2">Message sent!</h1>
            <p className="text-sm text-muted-foreground max-w-sm mb-8">
              Thanks for reaching out. We'll get back to you at {email || "your email"} as soon as possible.
            </p>
            <Link
              to="/"
              className="px-6 h-12 rounded-full bg-primary text-primary-foreground font-medium text-sm inline-flex items-center gap-2"
            >
              Back to ATARA
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            <h1 className="text-2xl font-bold font-heading">Support</h1>
            <p className="text-xs text-muted-foreground">Send us a message and we'll get back to you</p>
          </div>
        </div>

        {status === "error" && (
          <div className="flex items-start gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 mb-5">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full h-12 px-3 rounded-xl bg-card border border-border text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="">Select a category…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Subject</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Brief summary (optional)"
              maxLength={120}
              className="w-full h-12 px-4 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Your email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={!!userEmail}
              placeholder="your@email.com"
              className="w-full h-12 px-4 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-60"
            />
            {userEmail && (
              <p className="text-xs text-muted-foreground mt-1">Signed in as {userEmail}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">
              Message <span className="text-red-500">*</span>
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              required
              minLength={10}
              rows={6}
              placeholder="Tell us what's going on…"
              className="w-full px-4 py-3 rounded-xl bg-card border border-border text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={status === "submitting"}
            className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-lg shadow-primary/20 disabled:opacity-60"
          >
            {status === "submitting" ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send className="w-5 h-5" /> Send Message
              </>
            )}
          </button>
        </form>

        <p className="text-sm text-muted-foreground/70 text-center mt-5">
          Prefer email? Reach us directly at{" "}
          <a className="text-primary underline" href="mailto:contact@ataraapp.com">
            contact@ataraapp.com
          </a>
        </p>
      </div>
    </div>
  );
}