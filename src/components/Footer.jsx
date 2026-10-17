import { Link } from "react-router-dom";
import { Sparkles, Twitter, Instagram, Linkedin, Youtube, Heart } from "lucide-react";
import { LogoA } from "@/components/brand/BrandLogos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Footer() {
  return (
    <footer className="bg-foreground text-background">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        {/* Top grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-5 group">
              <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center shadow-md shadow-primary/30 group-hover:scale-105 transition-transform">
                <LogoA className="w-6 h-6" />
              </div>
              <span className="font-bold text-xl text-background">
                Brain<span className="text-primary">Dump</span>
              </span>
            </Link>
            <p className="text-background/60 text-sm leading-relaxed mb-6">
              The world's first AI-powered Second Brain. Capture every thought. The AI does the rest.
            </p>
            <p className="text-xs text-background/40 italic">"Just live your life. We'll remember."</p>
            <div className="flex items-center gap-3 mt-6">
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-background/10 rounded-xl flex items-center justify-center hover:bg-primary/80 transition-colors duration-200">
                <Twitter className="w-4 h-4 text-background" />
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-background/10 rounded-xl flex items-center justify-center hover:bg-primary/80 transition-colors duration-200">
                <Instagram className="w-4 h-4 text-background" />
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-background/10 rounded-xl flex items-center justify-center hover:bg-primary/80 transition-colors duration-200">
                <Linkedin className="w-4 h-4 text-background" />
              </a>
              <a href="#" target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-background/10 rounded-xl flex items-center justify-center hover:bg-primary/80 transition-colors duration-200">
                <Youtube className="w-4 h-4 text-background" />
              </a>
            </div>
          </div>

          {/* Product links */}
          <div>
            <h4 className="font-semibold text-background text-sm mb-5 uppercase tracking-wider">Product</h4>
            <ul className="space-y-3">
              <li><Link to="/Features" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Features</Link></li>
              <li><Link to="/Capture" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Brain Dump</Link></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">The Four Brains</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">AI Features</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Roadmap</a></li>
              <li><Link to="/pricing" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Pricing</Link></li>
            </ul>
          </div>

          {/* Company links */}
          <div>
            <h4 className="font-semibold text-background text-sm mb-5 uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              <li><Link to="/about" className="text-background/60 hover:text-background text-sm transition-colors duration-200">About</Link></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Blog</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Careers</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Press</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Contact</a></li>
              <li><a href="#" className="text-background/60 hover:text-background text-sm transition-colors duration-200">Community</a></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-semibold text-background text-sm mb-5 uppercase tracking-wider">Stay in the loop</h4>
            <p className="text-background/60 text-sm leading-relaxed mb-4">Get updates on new AI features and brain-clearing tips.</p>
            <div className="flex flex-col gap-3">
              <Input
                type="email"
                placeholder="your@email.com"
                className="bg-background/10 border-background/20 text-foreground placeholder:text-background/40 rounded-xl focus:border-primary"
              />
              <Button className="bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors">
                <Sparkles className="w-4 h-4 mr-2" />
                Subscribe Free
              </Button>
            </div>
            <p className="text-xs text-background/30 mt-3">No spam. Unsubscribe anytime.</p>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-background/10 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-background/40 text-sm flex items-center gap-1.5">
            Made with <Heart className="w-3.5 h-3.5 text-primary fill-primary" /> for busy minds. © 2024 BrainDump. All rights reserved.
          </p>
          <div className="flex items-center gap-5 text-sm text-background/40">
            <Link to="/privacy" className="hover:text-background transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-background transition-colors">Terms</Link>
            <Link to="/privacy" className="hover:text-background transition-colors">Security</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}