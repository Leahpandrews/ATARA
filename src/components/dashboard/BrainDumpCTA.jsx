import { Link } from "react-router-dom";
import { Pencil, Mic, Camera, Paperclip } from "lucide-react";

const actions = [
  { icon: Pencil, label: "Text", bg: "bg-white/20", color: "text-white" },
  { icon: Mic, label: "Voice", bg: "bg-white/20", color: "text-white" },
  { icon: Camera, label: "Photo", bg: "bg-white/20", color: "text-white" },
  { icon: Paperclip, label: "File", bg: "bg-white/20", color: "text-white" },
];

export default function BrainDumpCTA() {
  return (
    <div className="mx-5 rounded-3xl overflow-hidden bg-brand-green border border-brand-green/20">
      <div className="px-5 pt-5 pb-3 text-center">
        <h3 className="font-bold text-primary-foreground text-lg">Ready to capture your thoughts?</h3>
        <p className="text-xs text-primary-foreground/80 mt-1">what can I capture for you?</p>
      </div>
      <div className="px-4 pb-5 pt-2">
        <div className="grid grid-cols-4 gap-2">
          {actions.map((action) => (
            <Link key={action.label} to="/capture" className="flex flex-col items-center gap-2">
              <div className={`w-14 h-14 rounded-full ${action.bg} flex items-center justify-center transition-transform active:scale-95`}>
                <action.icon className={`w-6 h-6 ${action.color}`} />
              </div>
              <span className="text-xs font-medium text-primary-foreground/90">{action.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}