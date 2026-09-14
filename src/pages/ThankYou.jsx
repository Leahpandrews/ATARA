import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";

// Public post-checkout page. Subscription activation is async (the order_approved webhook
// flips the Entitlement to Plus), so we confirm payment and send the buyer home — the
// webhook is the source of truth and activates even if they close this tab.
export default function ThankYou() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center bg-background">
      <div className="w-16 h-16 rounded-3xl bg-primary/15 flex items-center justify-center mb-5">
        <Sparkles className="w-8 h-8 text-primary" />
      </div>
      <h1 className="text-2xl font-bold text-foreground">Thank you for joining ATARA Plus!</h1>
      <p className="text-sm text-muted-foreground mt-2 max-w-sm leading-relaxed">
        We're confirming your payment. Your premium features will unlock momentarily — head
        home and enjoy the full ATARA experience.
      </p>
      <Link
        to="/home"
        className="mt-6 px-6 h-11 rounded-full bg-primary text-primary-foreground font-medium text-sm flex items-center"
      >
        Go to ATARA
      </Link>
    </div>
  );
}