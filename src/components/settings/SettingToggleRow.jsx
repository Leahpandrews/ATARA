import { Switch } from "@/components/ui/switch";

export default function SettingToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-start justify-between gap-3 py-3 border-t border-border/20 first:border-0 first:pt-0">
      <div className="flex-1">
        <p className="text-sm font-semibold text-foreground">{title}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} className="mt-0.5" />
    </div>
  );
}