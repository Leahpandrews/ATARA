import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Sparkles, Mic, Type, Camera, CheckCircle, Lightbulb, Heart, Link2, ArrowRight, Star, Shield, Play, ChevronRight, Icon } from 'lucide-react';
import { base44 } from "@/api/base44Client";

// QA & Enhancement: Injected required keyframes for fluid animations
const StyleInjector = () => (
  <style dangerouslySetInnerHTML={{__html: `
    @keyframes floatA { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-20px) rotate(3deg); } }
    @keyframes floatB { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-15px) rotate(-2deg); } }
    @keyframes floatC { 0%, 100% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-25px) rotate(4deg); } }
    @keyframes floatD { 0%, 100% { transform: translateY(0) rotate(0deg) scale(1); } 50% { transform: translateY(-10px) rotate(-1deg) scale(1.05); } }
    @keyframes shimmer { 100% { transform: translateX(100%); } }
    @keyframes blob { 0% { transform: translate(0px, 0px) scale(1); } 33% { transform: translate(30px, -50px) scale(1.1); } 66% { transform: translate(-20px, 20px) scale(0.9); } 100% { transform: translate(0px, 0px) scale(1); } }
    .animate-blob { animation: blob 10s infinite alternate; }
    .animate-blob-slow { animation: blob 15s infinite alternate-reverse; }
    .glass-card { background: rgba(var(--card), 0.6); backdrop-filter: blur(16px); border: 1px solid rgba(var(--border), 0.5); }
  `}} />
);

const AnimatedElement = ({ children, className = "", delay = 0 }) => {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    
    // Quick check if already visible on mount
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) { 
      setIsVisible(true); 
      return; 
    }
    
    const fallback = setTimeout(() => setIsVisible(true), 800 + delay);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { 
        clearTimeout(fallback); 
        setTimeout(() => setIsVisible(true), delay); 
        observer.unobserve(el); 
      }
    }, { threshold: 0.05, rootMargin: "0px 0px 100px 0px" });
    
    observer.observe(el);
    return () => { observer.disconnect(); clearTimeout(fallback); };
  }, [delay]);
  
  return (
    <div ref={ref} className={`transition-all duration-1000 ease-out ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12"} ${className}`}>
      {children}
    </div>
  );
};

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 bg-background">
      {/* Decorative Orbs & Patterns */}
      <div className="absolute top-[-10%] right-[-5%] w-[800px] h-[800px] bg-primary/10 rounded-full blur-[120px] pointer-events-none animate-blob" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-accent/10 rounded-full blur-[100px] pointer-events-none animate-blob-slow delay-1000" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] min-h-[600px] bg-[radial-gradient(circle,_hsl(var(--border))_1px,_transparent_1px)] bg-[length:32px_32px] opacity-30 pointer-events-none [mask-image:radial-gradient(ellipse_at_center,_black_20%,_transparent_70%)]" />

      {/* Floating Elements */}
      <div className="absolute top-[20%] left-[15%] w-16 h-16 rounded-2xl glass-card flex items-center justify-center shadow-2xl shadow-primary/10" style={{ animation: "floatA 7s ease-in-out infinite" }}>
        <Mic className="w-7 h-7 text-primary" />
      </div>
      <div className="absolute top-[30%] right-[12%] w-14 h-14 rounded-full glass-card flex items-center justify-center shadow-2xl shadow-accent/10" style={{ animation: "floatB 6s ease-in-out 1s infinite" }}>
        <Sparkles className="w-6 h-6 text-accent" />
      </div>
      <div className="absolute bottom-[25%] left-[20%] w-12 h-12 rounded-xl glass-card flex items-center justify-center shadow-2xl shadow-primary/10" style={{ animation: "floatC 8s ease-in-out 2s infinite" }}>
        <Brain className="w-5 h-5 text-primary" />
      </div>
      <div className="absolute bottom-[30%] right-[18%] w-20 h-20 rounded-3xl glass-card flex items-center justify-center shadow-2xl shadow-accent/10" style={{ animation: "floatA 9s ease-in-out 3s infinite" }}>
        <CheckCircle className="w-8 h-8 text-accent" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}>
          
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}>
            <Badge className="mb-8 px-5 py-2.5 text-sm font-medium bg-primary/10 hover:bg-primary/15 text-primary border border-primary/20 rounded-full transition-colors cursor-default">
              <Sparkles className="w-4 h-4 mr-2" />
              The world's first AI Second Brain
            </Badge>
          </motion.div>

          <motion.h1
            className="text-6xl sm:text-7xl md:text-8xl lg:text-[7rem] font-extrabold tracking-tighter leading-[0.95] mb-8"
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          >
            <span className="text-foreground">Clear your mind.</span><br />
            <span className="bg-gradient-to-r from-primary via-primary/80 to-accent bg-clip-text text-transparent">
              Keep everything.
            </span>
          </motion.h1>

          <motion.p
            className="text-xl sm:text-2xl text-muted-foreground max-w-3xl mx-auto mb-10 leading-relaxed font-light"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.45, ease: "easeOut" }}
          >
            Just speak naturally. The AI decides what it is, where it belongs, and what to do next. You simply live your life — <span className="font-medium text-foreground">we'll remember.</span>
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-5 justify-center items-center"
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
          >
            <Link to="/Capture" className="w-full sm:w-auto">
              <Button size="lg" className="w-full sm:w-auto relative overflow-hidden bg-foreground text-background hover:bg-foreground/90 h-16 px-10 text-lg rounded-full shadow-2xl hover:shadow-primary/25 hover:-translate-y-1 active:scale-95 transition-all duration-300 group">
                <span className="absolute inset-0 bg-gradient-to-r from-transparent via-background/20 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                <Brain className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                Start Your Brain Dump
                <ChevronRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link to="/Features" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto h-16 px-8 text-lg rounded-full border-border/50 hover:bg-muted active:scale-95 transition-all duration-300 group bg-background/50 backdrop-blur-sm">
                <Play className="w-5 h-5 mr-3 text-muted-foreground group-hover:text-primary transition-colors" />
                See how it works
              </Button>
            </Link>
          </motion.div>

          <motion.div
            className="mt-20 pt-10 border-t border-border/40 flex flex-wrap justify-center gap-8 text-sm font-medium text-muted-foreground"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 0.8 }}
          >
            {[
              { icon: CheckCircle, text: "No folders to manage" }, 
              { icon: Sparkles, text: "AI organizes instantly" }, 
              { icon: Shield, text: "100% Private & Secure" }
            ].map(({ icon: Icon, text }) => (
              <span key={text} className="flex items-center gap-2.5">
                <Icon className="w-5 h-5 text-primary/70" />
                {text}
              </span>
            ))}
          </motion.div>

        </motion.div>
      </div>
    </section>
  );
}

function FourBrainsSection() {
  const brains = [
    { 
      icon: Lightbulb, 
      label: "THINK", 
      color: "from-blue-500/20 to-cyan-500/20 text-blue-600 border-blue-500/30", 
      iconColor: "text-blue-500",
      desc: "Business ideas, brainstorming, creative inspiration, mind mapping, writing ideas.", 
      examples: ["Expand ideas", "Brainstorm", "Create outlines"] 
    },
    { 
      icon: CheckCircle, 
      label: "DO", 
      color: "from-green-500/20 to-emerald-500/20 text-green-600 border-green-500/30", 
      iconColor: "text-green-500",
      desc: "Reminders, shopping lists, calendar events, email drafts, to-do lists.", 
      examples: ["Create reminders", "Draft emails", "Schedule"] 
    },
    { 
      icon: Heart, 
      label: "REMEMBER", 
      color: "from-pink-500/20 to-rose-500/20 text-pink-600 border-pink-500/30", 
      iconColor: "text-pink-500",
      desc: "Funny kid quotes, family memories, milestones, travel moments, life lessons.", 
      examples: ["Memory books", "On This Day", "AI journals"] 
    },
    { 
      icon: Link2, 
      label: "CONNECT", 
      color: "from-purple-500/20 to-violet-500/20 text-purple-600 border-purple-500/30", 
      iconColor: "text-purple-500",
      desc: "Find relationships humans miss. Pattern recognition, memory resurfacing.", 
      examples: ["Pattern recognition", "Life insights", "Goal tracking"] 
    },
  ];

  return (
    <section className="py-32 bg-muted/30 relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <AnimatedElement>
          <div className="text-center mb-20">
            <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">One app. <br className="sm:hidden"/>Four superpowers.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">Every thought you have fits perfectly into one of these four categories. The AI knows exactly where it belongs automatically.</p>
          </div>
        </AnimatedElement>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {brains.map((brain, index) => (
            <AnimatedElement key={brain.label} delay={index * 150} className="h-full">
              <div className="group relative h-full rounded-[2.5rem] p-10 bg-card border border-border/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden">
                {/* Decorative background glow on hover */}
                <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${brain.color} rounded-full blur-[80px] opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none -translate-y-1/2 translate-x-1/2`} />
                
                <div className="relative z-10">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 bg-gradient-to-br ${brain.color} border group-hover:scale-110 transition-transform duration-500`}>
                    <brain.icon className={`w-8 h-8 ${brain.iconColor}`} />
                  </div>
                  
                  <h3 className="text-3xl font-bold text-foreground mb-4">{brain.label}</h3>
                  <p className="text-lg text-muted-foreground mb-8 leading-relaxed min-h-[80px]">{brain.desc}</p>
                  
                  <div className="flex flex-wrap gap-2 pt-6 border-t border-border/50">
                    {brain.examples.map((ex) => (
                      <span key={ex} className="text-sm font-medium px-4 py-2 bg-muted/50 rounded-full text-foreground/80 group-hover:bg-background group-hover:shadow-sm transition-all">
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaptureSection() {
  const [activeMode, setActiveMode] = useState("type");
  const [demoText, setDemoText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState(null);

  const modes = [
    { id: "type", icon: Type, label: "Type", placeholder: "What's taking up space in your brain right now? Type anything..." },
    { id: "voice", icon: Mic, label: "Voice", placeholder: "Tap the mic and speak naturally. We'll transcribe and organize it." },
    { id: "photo", icon: Camera, label: "Photo", placeholder: "Snap a photo of a whiteboard, receipt, or inspiration." },
  ];

  const handleOrganize = () => {
    if (!demoText.trim()) return;
    setIsProcessing(true);
    // Simulate AI processing delay
    setTimeout(() => {
      setIsProcessing(false);
      setResult({
        category: "THINK",
        tags: ["Idea", "Creative", "Project"],
        summary: "Captured a new project idea. Added to your brainstorming board and created a preliminary outline."
      });
    }, 2500);
  };

  const resetDemo = () => {
    setDemoText("");
    setResult(null);
  };

  return (
    <section className="py-32 bg-background relative overflow-hidden">
      <div className="absolute left-[-10%] top-[20%] w-[500px] h-[500px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute right-[-10%] bottom-[20%] w-[500px] h-[500px] bg-accent/5 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <AnimatedElement>
          <div className="text-center mb-16">
            <h2 className="text-5xl md:text-6xl font-bold text-foreground mb-6 tracking-tight">Just unload your mind.</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">No folders. No formatting. No friction. Dump your thoughts however feels natural, and watch the AI do the heavy lifting.</p>
          </div>
        </AnimatedElement>

        <AnimatedElement delay={200}>
          {/* The "App" Window */}
          <div className="mx-auto max-w-3xl rounded-[2rem] bg-card border border-border/60 shadow-2xl shadow-primary/5 overflow-hidden ring-1 ring-white/10 relative" style={{ animation: "floatD 10s ease-in-out infinite" }}>
            
            {/* Window Header */}
            <div className="flex items-center px-6 py-4 border-b border-border/50 bg-muted/30">
              <div className="flex gap-2 mr-6">
                <div className="w-3 h-3 rounded-full bg-red-400/80" />
                <div className="w-3 h-3 rounded-full bg-yellow-400/80" />
                <div className="w-3 h-3 rounded-full bg-green-400/80" />
              </div>
              <div className="flex gap-2">
                {modes.map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => { setActiveMode(mode.id); resetDemo(); }}
                    className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-300 ${activeMode === mode.id ? "bg-primary text-primary-foreground shadow-md" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                  >
                    <mode.icon className="w-4 h-4" />
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Window Body */}
            <div className="p-8 min-h-[350px] flex flex-col relative bg-card">
              <AnimatePresence mode="wait">
                {!result && !isProcessing && (
                  <motion.div key="input" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="flex-1 flex flex-col">
                    <textarea
                      value={demoText}
                      onChange={(e) => setDemoText(e.target.value)}
                      placeholder={modes.find(m => m.id === activeMode)?.placeholder}
                      className="flex-1 w-full bg-transparent text-foreground placeholder:text-muted-foreground/50 text-2xl md:text-3xl resize-none outline-none leading-relaxed font-light focus:ring-0"
                    />
                    <div className="mt-8 flex items-center justify-between pt-6 border-t border-border/30">
                      <span className="text-sm text-muted-foreground font-medium">{demoText.length} characters</span>
                      <Button
                        onClick={handleOrganize}
                        disabled={!demoText.trim()}
                        className="h-12 px-8 rounded-full bg-foreground text-background hover:bg-foreground/90 font-semibold shadow-lg transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
                      >
                        <Sparkles className="w-5 h-5 mr-2" />
                        Organize My Thoughts
                      </Button>
                    </div>
                  </motion.div>
                )}

                {isProcessing && (
                  <motion.div key="processing" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 flex flex-col items-center justify-center bg-card/80 backdrop-blur-sm z-10">
                    <div className="w-16 h-16 relative mb-6">
                      <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
                      <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
                      <Brain className="absolute inset-0 m-auto w-6 h-6 text-primary animate-pulse" />
                    </div>
                    <p className="text-xl font-medium text-foreground">AI is organizing your thought...</p>
                    <p className="text-muted-foreground mt-2">Categorizing, tagging, and creating actions.</p>
                  </motion.div>
                )}

                {result && (
                  <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex flex-col justify-center">
                    <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 text-center relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
                      <CheckCircle className="w-16 h-16 text-primary mx-auto mb-6" />
                      <h3 className="text-2xl font-bold text-foreground mb-4">Brilliantly Organized</h3>
                      <p className="text-muted-foreground mb-8 text-lg">{result.summary}</p>
                      
                      <div className="flex flex-wrap justify-center gap-3 mb-8">
                        <Badge className="bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 border-blue-500/20 px-4 py-1.5 text-sm">{result.category} Brain</Badge>
                        {result.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="px-4 py-1.5 text-sm">{tag}</Badge>
                        ))}
                      </div>

                      <Button onClick={resetDemo} variant="ghost" className="rounded-full text-primary hover:text-primary hover:bg-primary/10">
                        Capture another thought
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}

function HowItWorksSection() {
  const steps = [
    { step: "01", icon: Mic, title: "Unload your brain", desc: "Speak, type, or snap a photo. Get it out of your head instantly without worrying about formatting or folders." },
    { step: "02", icon: Brain, title: "AI analyzes context", desc: "Our engine understands what you meant, not just what you said. It identifies tasks, memories, and big ideas." },
    { step: "03", icon: Sparkles, title: "Perfectly placed", desc: "Your thought is automatically categorized, tagged, and connected to related concepts in your Second Brain." },
  ];

  return (
    <section className="py-32 bg-muted/30 relative">
      <div className="max-w-6xl mx-auto px-6">
        <AnimatedElement>
          <div className="text-center mb-24">
            <h2 className="text-5xl font-bold text-foreground mb-6">Three steps. Zero effort.</h2>
          </div>
        </AnimatedElement>

        <div className="relative">
          {/* Connecting Line (Desktop) */}
          <div className="hidden md:block absolute top-16 left-[15%] right-[15%] h-1 bg-gradient-to-r from-transparent via-border to-transparent" />
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-10">
            {steps.map((step, index) => (
              <AnimatedElement key={step.step} delay={index * 200}>
                <div className="relative flex flex-col items-center text-center group">
                  <div className="relative w-32 h-32 mb-8 flex items-center justify-center">
                    <div className="absolute inset-0 bg-background rounded-full border-2 border-border shadow-lg group-hover:border-primary/50 group-hover:shadow-primary/20 transition-all duration-500 z-10" />
                    <div className="absolute inset-0 bg-primary/5 rounded-full scale-0 group-hover:scale-100 transition-transform duration-500 ease-out z-10" />
                    <step.icon className="w-12 h-12 text-foreground group-hover:text-primary transition-colors duration-500 z-20 relative" />
                    <div className="absolute -top-4 -right-4 w-10 h-10 bg-foreground text-background rounded-full flex items-center justify-center font-bold text-lg shadow-xl z-30 group-hover:-translate-y-2 transition-transform duration-300">
                      {step.step}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">{step.title}</h3>
                  <p className="text-lg text-muted-foreground leading-relaxed px-4">{step.desc}</p>
                </div>
              </AnimatedElement>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function RecentDumpsSection() {
  const staticFallback = [
    { id: 1, title: "Etsy shop idea — printable meal planners", content: "Beautiful printable meal planners on Etsy. Target busy moms and wellness enthusiasts.", brain_type: "THINK", tags: ["Etsy", "business"], date: "Just now" },
    { id: 2, title: "Follow up with Brian", content: "Email Brian about the Q2 marketing proposal. He hasn't responded yet.", brain_type: "DO", tags: ["work", "email"], date: "2 hrs ago" },
    { id: 3, title: "Jack's dinosaur comment", content: "Jack was eating his dinosaur nuggets and casually said he wants to marry me when he grows up. Best moment.", brain_type: "REMEMBER", tags: ["family", "funny"], date: "Yesterday" },
  ];

  const brainColors = {
    THINK: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800/50",
    DO: "bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800/50",
    REMEMBER: "bg-pink-50 text-pink-700 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-800/50",
  };

  return (
    <section className="py-32 bg-background">
      <div className="max-w-6xl mx-auto px-6">
        <AnimatedElement>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <h2 className="text-5xl font-bold text-foreground mb-4">Your thoughts, beautifully organized.</h2>
              <p className="text-xl text-muted-foreground">What your Second Brain looks like inside.</p>
            </div>
            <Button variant="outline" className="rounded-full shrink-0 group">
              View your brain <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </AnimatedElement>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {staticFallback.map((dump, index) => (
            <AnimatedElement key={dump.id} delay={index * 150}>
              <div className="p-8 rounded-3xl bg-card border border-border/50 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-2 transition-all duration-400 group h-full flex flex-col cursor-pointer">
                <div className="flex items-center justify-between mb-6">
                  <Badge variant="outline" className={`px-3 py-1 text-xs font-semibold rounded-full border ${brainColors[dump.brain_type]}`}>
                    {dump.brain_type}
                  </Badge>
                  <span className="text-xs text-muted-foreground font-medium">{dump.date}</span>
                </div>
                <h4 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">{dump.title}</h4>
                <p className="text-muted-foreground leading-relaxed flex-1">{dump.content}</p>
                <div className="mt-6 flex flex-wrap gap-2 pt-6 border-t border-border/30">
                  {dump.tags.map((tag) => (
                    <span key={tag} className="text-xs font-medium px-3 py-1.5 bg-muted rounded-md text-muted-foreground">#{tag}</span>
                  ))}
                </div>
              </div>
            </AnimatedElement>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTASection() {
  return (
    <section className="py-32 bg-foreground relative overflow-hidden">
      {/* Decorative background in dark section */}
      <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%270 0 256 256%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.8%27 numOctaves=%274%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")' }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <AnimatedElement>
          <h2 className="text-5xl sm:text-7xl font-extrabold text-background mb-8 tracking-tight">
            Your mind is ready<br />to be free.
          </h2>
          <p className="text-2xl text-background/80 mb-12 font-light max-w-2xl mx-auto">
            Stop losing ideas. Stop forgetting moments. Stop organizing manually. Start living — your Second Brain will remember.
          </p>
          <Link to="/Capture">
            <Button size="lg" className="h-16 px-12 text-xl rounded-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 active:scale-95 transition-all duration-300 group">
              <Sparkles className="w-6 h-6 mr-3 group-hover:animate-pulse" />
              Create Your Free Account
            </Button>
          </Link>
          <p className="mt-8 text-background/50 font-medium tracking-wide text-sm uppercase">No credit card required</p>
        </AnimatedElement>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background selection:bg-primary/20 selection:text-primary relative">
      <StyleInjector />
      <HeroSection />
      <HowItWorksSection />
      <CaptureSection />
      <FourBrainsSection />
      <RecentDumpsSection />
      <CTASection />
    </div>
  );
}