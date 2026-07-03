import { Construction } from "lucide-react";
import SettingsSubHeader from "@/components/settings/SettingsSubHeader";

export default function SettingsPlaceholder({ title }) {
  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title={title} />
      <div className="px-5">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-full bg-muted/50 flex items-center justify-center mb-4">
            <Construction className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-bold text-foreground mb-1">{title}</h3>
          <p className="text-sm text-muted-foreground">This section is coming soon.</p>
        </div>
      </div>
    </div>
  );
}