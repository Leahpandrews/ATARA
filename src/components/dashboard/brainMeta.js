import { Lightbulb, CheckCircle, Heart, Link2 } from "lucide-react";

export const brainMeta = {
  THINK: { icon: Lightbulb, label: "Think", color: "text-navy-600", bg: "bg-navy-100" },
  DO: { icon: CheckCircle, label: "Do", color: "text-green-600", bg: "bg-green-100" },
  REMEMBER: { icon: Heart, label: "Remember", color: "text-coral-600", bg: "bg-coral-100" },
  CONNECT: { icon: Link2, label: "Connect", color: "text-mustard-600", bg: "bg-mustard-100" },
};

export const brainOrder = ["THINK", "DO", "REMEMBER", "CONNECT"];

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