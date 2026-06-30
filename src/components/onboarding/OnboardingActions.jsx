import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function OnboardingActions({
  onContinue,
  onSkip,
  canContinue = true,
  loading = false,
  continueLabel = "Continue",
  hideSkip = false,
}) {
  return (
    <div className="flex items-center gap-3 mt-8">
      {!hideSkip && (
        <Button
          variant="ghost"
          className="flex-1 h-12 text-muted-foreground"
          onClick={onSkip}
          disabled={loading}
          type="button"
        >
          Setup later
        </Button>
      )}
      <Button
        className={hideSkip ? "w-full h-12 font-medium" : "flex-[2] h-12 font-medium"}
        onClick={onContinue}
        disabled={!canContinue || loading}
        type="button"
      >
        {loading ? (
          <>
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            One moment...
          </>
        ) : (
          continueLabel
        )}
      </Button>
    </div>
  );
}