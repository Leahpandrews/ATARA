import { Link } from "react-router-dom";
import { Pencil, Mic, Camera, Paperclip } from "lucide-react";

const actions = [
  { icon: Pencil, label: "Text", bg: "bg-green-100", color: "text-green-600" },
  { icon: Mic, label: "Voice", bg: "bg-purple-100", color: "text-purple-600" },
  { icon: Camera, label: "Photo", bg: "bg-orange-100", color: "text-orange-600" },
  { icon: Paperclip, label: "File", bg: "bg-blue-100", color: "text-blue-600" },
];

export default function QuickCapture() {
  return (
    <div className="mx-5 p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
      <div className="grid grid-cols-4 gap-2">
        {actions.map((action) => (
          <Link key={action.label} to="/capture" className="flex flex-col items-center gap-2">
            <div className={`w-14 h-14 rounded-full ${action.bg} flex items-center justify-center`}>
              <action.icon className={`w-6 h-6 ${action.color}`} />
            </div>
            <span className="text-xs font-medium text-muted-foreground">{action.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}