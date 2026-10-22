import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2 } from "lucide-react";
import AuthLayout from "@/components/AuthLayout";
import GoogleIcon from "@/components/GoogleIcon";
import AppleIcon from "@/components/AppleIcon";
import { useAuth } from "@/lib/AuthContext";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      // Validate returnTo before navigating: the raw param is an open redirect, and
      // assigning a javascript: URL to location.href would execute it in the app's origin.
      const dest = safeReturnTo();
      window.location.href = dest === "/" ? "/home" : dest;
    }
  }, [isAuthenticated]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // loginViaEmailPassword sets the token and does a hard redirect to the
      // returnTo param (or "/") on its own — no manual redirect needed here.
      await base44.auth.loginViaEmailPassword(email, password);
    } catch (err) {
      setError(err.message || "Invalid email or password");
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    base44.auth.loginWithProvider("google", "/home");
  };

  const handleApple = () => {
    base44.auth.loginWithProvider("apple", "/home");
  };

  return (
    <AuthLayout
      logo
      title="ATARA"
      subtitle="Taking your mind from scattered to settled."
      intro={
        <div className="space-y-3 text-left">
          <p className="text-lg font-semibold text-foreground text-center">Welcome back!</p>
          <p className="text-lg font-semibold text-foreground text-center">Login to continue capturing thoughts.</p>
          <p className="text-foreground/80">
            An all-in-one space to capture your thoughts by text, voice, link, or photo.
            ATARA uses AI to organize thoughts into clear, useful categories — so you can
            carry less, and find what you need when you need it.
          </p>
          <p className="text-xs italic">
            Inspired by ataraxia: a state of clarity, calm, and tranquility of the mind.
          </p>
        </div>
      }
      footer={
        <>
          <Button asChild className="w-full h-12 font-medium">
            <Link to="/register">Don't have an account? Create one</Link>
          </Button>
          <div className="text-xs mt-6">
            By continuing you agree to our{" "}
            <Link to="/terms" className="text-primary hover:underline">Terms</Link>{" "}
            and{" "}
            <Link to="/privacy" className="text-primary hover:underline">Privacy Policy</Link>.
          </div>
        </>
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Logging in...
            </>
          ) : (
            "Log in"
          )}
        </Button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-3 text-muted-foreground">or</span>
        </div>
      </div>

      <Button
        variant="outline"
        className="w-full h-12 text-sm font-medium"
        onClick={handleGoogle}
      >
        <GoogleIcon className="w-5 h-5 mr-2" />
        Continue with Google
      </Button>

      <Button
        variant="outline"
        className="w-full h-12 text-sm font-medium mt-3"
        onClick={handleApple}
      >
        <AppleIcon className="w-5 h-5 mr-2" />
        Sign in with Apple
      </Button>

      <p className="text-xs text-muted-foreground text-center mt-3 leading-relaxed">
        Google or Apple sign-in creates your account. Additional Google services are connected separately and only with your permission.
      </p>
    </AuthLayout>
  );
}