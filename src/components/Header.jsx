import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Menu, Brain, Sparkles } from "lucide-react";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { label: "Home", to: "/" },
    { label: "Features", to: "/Features" },
    { label: "Brain Dump", to: "/Capture" },
    { label: "Pricing", href: "#" },
    { label: "Blog", href: "#" },
  ];

  const isActive = (to) => to && location.pathname === to;

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-400 ${scrolled ? "bg-background/90 backdrop-blur-xl border-b border-border/50 shadow-sm py-2" : "bg-transparent py-4"}`}>
      <div className="max-w-6xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-all duration-500 group-hover:scale-105 group-hover:rotate-3 group-active:scale-95">
            <Brain className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="font-bold text-2xl text-foreground tracking-tight group-hover:opacity-80 transition-opacity">
            Brain<span className="text-primary">Dump</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden sm:flex items-center gap-1.5 p-1.5 rounded-full bg-muted/50 border border-border/50 backdrop-blur-md">
          {navLinks.map((link) =>
            link.to ? (
              <Link
                key={link.label}
                to={link.to}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-all duration-300 ${isActive(link.to) ? "bg-background text-foreground shadow-sm ring-1 ring-border" : "text-muted-foreground hover:text-foreground hover:bg-background/50"}`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.label}
                href={link.href}
                className="px-5 py-2 rounded-full text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-background/50 transition-all duration-300"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden sm:flex items-center gap-4">
          <a href="#" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors duration-200">Log in</a>
          <Link to="/Capture">
            <Button size="sm" className="relative overflow-hidden bg-primary text-primary-foreground h-10 px-6 rounded-full font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 active:scale-95 transition-all duration-300 group">
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
              <Sparkles className="w-4 h-4 mr-2" />
              Start Free
            </Button>
          </Link>
        </div>

        {/* Mobile Menu */}
        <Sheet>
          <SheetTrigger asChild className="sm:hidden">
            <Button variant="ghost" size="icon" className="rounded-full text-foreground hover:bg-muted/80">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-background/95 backdrop-blur-xl border-border w-[300px] sm:w-[400px]">
            <div className="flex items-center gap-3 mb-12 mt-4">
              <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary/80 rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
                <Brain className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-2xl text-foreground">Brain<span className="text-primary">Dump</span></span>
            </div>
            <nav className="flex flex-col gap-2">
              {navLinks.map((link) => (
                link.to ? (
                  <Link key={link.label} to={link.to} className="px-5 py-4 rounded-2xl text-foreground text-lg font-medium hover:bg-muted/80 transition-colors active:scale-[0.98]">
                    {link.label}
                  </Link>
                ) : (
                  <a key={link.label} href={link.href} className="px-5 py-4 rounded-2xl text-foreground text-lg font-medium hover:bg-muted/80 transition-colors active:scale-[0.98]">
                    {link.label}
                  </a>
                )
              ))}
            </nav>
            <div className="absolute bottom-8 left-6 right-6 space-y-4">
              <a href="#" className="block w-full text-center py-4 rounded-2xl border-2 border-border text-foreground font-semibold hover:bg-muted transition-colors active:scale-[0.98]">Log in</a>
              <Link to="/Capture" className="block">
                <Button className="w-full h-14 bg-primary text-primary-foreground rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 active:scale-[0.98] transition-transform">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Your Dump
                </Button>
              </Link>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}