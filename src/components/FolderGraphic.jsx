import { Folder } from "lucide-react";
import { ICON_META } from "./folderIcons";

/**
 * Renders a folder's graphic from its stored `emoji` value.
 * - Emoji chars render as text inside the palette tile.
 * - "icon:<Name>" values render as a colored illustrated icon tile.
 */
export default function FolderGraphic({
  value,
  tileClass = "w-9 h-9 rounded-xl flex items-center justify-center",
  paletteClass = "",
  emojiClass = "text-lg leading-none",
  iconClass = "w-5 h-5",
}) {
  if (value && value.startsWith("icon:")) {
    const meta = ICON_META[value.slice(5)] || ICON_META.Folder;
    const Icon = meta.Icon;
    return (
      <div className={`${tileClass} ${meta.bg}`}>
        <Icon className={`${meta.color} ${iconClass}`} />
      </div>
    );
  }
  return (
    <div className={`${tileClass} ${paletteClass}`}>
      <span className={emojiClass}>{value || "📁"}</span>
    </div>
  );
}