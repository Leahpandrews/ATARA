import { Lightbulb, CheckCircle, Heart, Activity } from "lucide-react";

export const brainMeta = {
  THINK: { icon: Lightbulb, label: "Think", color: "text-[#8A939F]", bg: "bg-[#8A939F]/20" },
  DO: { icon: CheckCircle, label: "Do", color: "text-[#747343]", bg: "bg-[#747343]/20" },
  REMEMBER: { icon: Heart, label: "Remember", color: "text-[#D7895A]", bg: "bg-[#D7895A]/20" },
  TRACK: { icon: Activity, label: "Track", color: "text-[#E4B762]", bg: "bg-[#E4B762]/20" },
};

export const brainOrder = ["THINK", "DO", "REMEMBER", "TRACK"];

export function getBrainMeta(type) {
  return brainMeta[type] || { ...brainMeta.THINK, label: "Think" };
}

export const categoryPalette = [
  "bg-navy-100",
  "bg-coral-100",
  "bg-mustard-100",
  "bg-green-100",
  "bg-blue-100",
  "bg-pink-100",
  "bg-purple-100",
];