import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function SettingsSubHeader({ title }) {
  return (
    <div className="flex items-center justify-between px-5 h-14 mb-2">
      <Link to="/settings">
        <ArrowLeft className="w-6 h-6 text-foreground" />
      </Link>
      <h2 className="font-semibold text-foreground">{title}</h2>
      <div className="w-6" />
    </div>
  );
}