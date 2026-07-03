export default function SettingCard({ title, description, children }) {
  return (
    <div>
      <h3 className="text-base font-bold text-foreground mb-1 px-1">{title}</h3>
      {description && <p className="text-xs text-muted-foreground mb-3 px-1">{description}</p>}
      <div className="p-5 rounded-3xl bg-card border border-border/30 shadow-sm space-y-4">
        {children}
      </div>
    </div>
  );
}