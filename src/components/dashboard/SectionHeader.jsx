import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";

export default function SectionHeader({ title, actionLabel, onAction, actionTo }) {
  const cls = "flex items-center text-sm text-primary font-medium";
  return (
    <div className="flex items-center justify-between px-5">
      <h2 className="text-lg font-bold text-foreground">{title}</h2>
      {actionLabel && (
        actionTo ? (
          <Link to={actionTo} className={cls}>
            {actionLabel}
            <ChevronRight className="w-4 h-4" />
          </Link>
        ) : (
          <button onClick={onAction} className={cls}>
            {actionLabel}
            <ChevronRight className="w-4 h-4" />
          </button>
        )
      )}
    </div>
  );
}