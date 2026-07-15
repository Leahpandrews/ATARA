import BackButton from "@/components/BackButton";

export default function SettingsSubHeader({ title }) {
  return (
    <div className="flex items-center justify-between px-5 h-14 mb-2">
      <BackButton />
      <h2 className="font-semibold text-foreground">{title}</h2>
      <div className="w-6" />
    </div>
  );
}