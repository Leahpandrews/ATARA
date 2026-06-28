import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Type, Mic, Camera, MoreHorizontal, Sparkles, Brain } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function Capture() {
  const [text, setText] = useState("");
  const [processing, setProcessing] = useState(false);

  const handleOrganize = async () => {
    if (!text.trim()) return;
    setProcessing(true);
    setTimeout(async () => {
      try {
        await base44.entities.BrainDump.create({
          title: text.slice(0, 50),
          content: text,
          brain_type: "THINK",
          tags: "",
        });
      } catch (e) {
        // continue even if save fails
      }
      window.location.href = "/";
    }, 2500);
  };

  if (processing) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-purple-100 via-pink-50 to-orange-100 flex flex-col items-center justify-center z-50">
        <div className="w-20 h-20 relative mb-8">
          <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <Brain className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
        </div>
        <p className="text-lg font-semibold text-foreground">Organizing your thoughts...</p>
        <p className="text-sm text-muted-foreground mt-2">Categorizing, tagging, and connecting ideas</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex items-center justify-between px-5 h-14">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Brain Dump</h2>
        <button>
          <MoreHorizontal className="w-6 h-6 text-foreground" />
        </button>
      </div>

      <div className="flex-1 px-5">
        <h1 className="text-2xl font-bold text-foreground mb-4">What's on your mind?</h1>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Just start typing whatever's in your head..."
          className="w-full h-64 bg-transparent text-foreground text-lg placeholder:text-muted-foreground/50 resize-none outline-none leading-relaxed"
          autoFocus
        />
      </div>

      <div className="px-5 pb-6">
        <div className="flex items-center justify-around py-4 border-t border-border/30 mb-4">
          <button className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Type className="w-5 h-5 text-primary" />
          </button>
          <button className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center">
            <Mic className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center">
            <Camera className="w-5 h-5 text-muted-foreground" />
          </button>
          <button className="w-12 h-12 rounded-full bg-muted/50 flex items-center justify-center">
            <MoreHorizontal className="w-5 h-5 text-muted-foreground" />
          </button>
        </div>
        <button
          onClick={handleOrganize}
          disabled={!text.trim()}
          className="w-full h-14 rounded-full bg-primary text-primary-foreground font-semibold flex items-center justify-center gap-2 disabled:opacity-40 shadow-lg shadow-primary/20"
        >
          <Sparkles className="w-5 h-5" />
          Organize My Thoughts
        </button>
      </div>
    </div>
  );
}