import SettingsSubHeader from "@/components/settings/SettingsSubHeader";
import ProfileSection from "@/components/settings/ProfileSection";
import CategoriesSection from "@/components/settings/CategoriesSection";

export default function SettingsGeneral() {
  return (
    <div className="min-h-screen pb-6">
      <SettingsSubHeader title="General" />
      <div className="px-5 space-y-8">
        <div>
          <h3 className="text-base font-bold text-foreground mb-3 px-1">Profile</h3>
          <ProfileSection />
        </div>
        <div>
          <h3 className="text-base font-bold text-foreground mb-3 px-1">Categories</h3>
          <CategoriesSection />
          <p className="text-xs text-muted-foreground mt-3 leading-relaxed px-1">
            Your AI uses these to automatically file thoughts into the right folder.
          </p>
        </div>
      </div>
    </div>
  );
}