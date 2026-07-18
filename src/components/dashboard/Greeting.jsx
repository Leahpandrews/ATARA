import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";

export default function Greeting() {
  const [name, setName] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const me = await base44.auth.me();
        const full = me?.full_name || (me?.email ? me.email.split("@")[0] : "");
        setName(full);
      } catch (e) {
        setName("");
      }
    })();
  }, []);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
  const emoji = hour < 12 ? "☀️" : hour < 18 ? "🌤️" : "🌙";
  const display = name ? `, ${name.charAt(0).toUpperCase() + name.slice(1)}` : "";

  return (
    <div className="px-5 pt-2">
      <p className="text-sm text-muted-foreground font-medium">{greeting}{display} {emoji}</p>
      <h1 className="text-2xl font-bold text-foreground mt-1.5 leading-tight">
        What's taking up space in your mind today?
      </h1>
      <p className="text-sm text-muted-foreground mt-2">Capture thoughts. Get things done. Quiet the noise.</p>
    </div>
  );
}