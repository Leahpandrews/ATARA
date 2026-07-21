import { useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import OnboardingActions from "./OnboardingActions";

const MAX_WORDS = 1000;

export default function StepBio({ value, onChange, onNext, onSkip }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  const words = value.trim() ? value.trim().split(/\s+/).filter(Boolean).length : 0;

  const enforce = (text) => {
    const ws = text.trim().split(/\s+/).filter(Boolean);
    if (ws.length > MAX_WORDS) return ws.slice(0, MAX_WORDS).join(" ");
    return text;
  };

  const toggleListen = () => {
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      alert("Voice dictation isn't supported in this browser. You can type instead.");
      return;
    }
    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = false;
    rec.lang = "en-US";
    rec.onresult = (e) => {
      let t = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        t += e.results[i][0].transcript + " ";
      }
      onChange(enforce((value ? value + " " : "") + t.trim()));
    };
    rec.onend = () => setListening(false);
    rec.start();
    setListening(true);
    recRef.current = rec;
  };

  return (
    <div className="flex flex-col h-full">
      <div className="relative">
        <Textarea
          value={value}
          onChange={(e) => onChange(enforce(e.target.value))}
          placeholder="I'm a marketing manager, married with two kids, love hiking and cooking..."
          className="min-h-[160px] rounded-2xl text-base resize-none pr-24"
        />
        <Button
          type="button"
          size="sm"
          variant={listening ? "destructive" : "outline"}
          onClick={toggleListen}
          className="absolute right-2 bottom-2 rounded-full"
        >
          {listening ? (
            <>
              <MicOff className="w-4 h-4 mr-1" /> Stop
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 mr-1" /> Dictate
            </>
          )}
        </Button>
      </div>
      <p
        className={`text-xs mt-2 ${
          words >= MAX_WORDS ? "text-destructive" : "text-muted-foreground"
        }`}
      >
        {words} / {MAX_WORDS} words
      </p>
      <div className="flex-1" />
      <OnboardingActions
        onContinue={onNext}
        onSkip={onSkip}
        canContinue={words <= MAX_WORDS}
      />
    </div>
  );
}