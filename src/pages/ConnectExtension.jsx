import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { LogoA } from "@/components/brand/BrandLogos";
import { CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

export default function ConnectExtension() {
  const challenge = (new URLSearchParams(window.location.search).get("challenge") || "").trim();
  const [state, setState] = useState(challenge ? "linking" : "idle");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!challenge) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await base44.functions.invoke("extension-pair", { action: "link", challenge });
        const data = res?.data || {};
        if (cancelled) return;
        if (data.ok) {
          setEmail(data.email || "");
          setState("connected");
        } else {
          setError(data.error || "Could not connect the extension.");
          setState("error");
        }
      } catch (e) {
        if (cancelled) return;
        setError(e?.response?.data?.error || "Could not connect the extension.");
        setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [challenge]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-10">
      <div className="w-full max-w-md rounded-3xl bg-card border border-border/40 p-7 text-center">
        <LogoA className="w-12 h-12 mx-auto mb-5" />

        {state === "linking" && (
          <>
            <Loader2 className="w-6 h-6 mx-auto text-primary animate-spin mb-3" />
            <h1 className="text-xl font-bold text-foreground mb-2">Connecting your extension</h1>
            <p className="text-sm text-muted-foreground">Hold on — this takes a second.</p>
          </>
        )}

        {state === "connected" && (
          <>
            <CheckCircle2 className="w-8 h-8 mx-auto text-brand-green mb-3" />
            <h1 className="text-xl font-bold text-foreground mb-2">Chrome extension connected</h1>
            <p className="text-sm text-muted-foreground">
              {email ? `${email} is linked. ` : ""}You can close this tab and save pages straight to your
              ATARA inbox.
            </p>
            <Link
              to="/home"
              className="inline-flex items-center justify-center h-12 px-6 mt-6 rounded-full bg-primary text-primary-foreground font-semibold"
            >
              Back to ATARA
            </Link>
          </>
        )}

        {state === "error" && (
          <>
            <AlertCircle className="w-8 h-8 mx-auto text-destructive mb-3" />
            <h1 className="text-xl font-bold text-foreground mb-2">Couldn't connect</h1>
            <p className="text-sm text-muted-foreground">{error}</p>
            <p className="text-sm text-muted-foreground mt-3">
              Open the ATARA extension and press Connect again.
            </p>
          </>
        )}

        {state === "idle" && (
          <>
            <h1 className="text-xl font-bold text-foreground mb-2">Connect the Chrome extension</h1>
            <p className="text-sm text-muted-foreground">
              Open the ATARA extension in Chrome and press <span className="font-semibold text-foreground">Connect</span>.
              It links to this account automatically — there's nothing to copy or paste.
            </p>
            <Link
              to="/add-atara-everywhere"
              className="inline-flex items-center justify-center h-12 px-6 mt-6 rounded-full border border-border/50 text-foreground font-semibold"
            >
              Where to get it
            </Link>
          </>
        )}
      </div>
    </div>
  );
}