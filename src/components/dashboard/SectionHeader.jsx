import { ChevronRight } from "lucide-react";

export default function SectionHeader({ title, actionLabel, onAction }) {
  return (
    <div className="flex items-center justify-between px-5">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {actionLabel && (
        <button onClick={onAction} className="flex items-center text-sm text-primary font-medium">
          {actionLabel}
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}