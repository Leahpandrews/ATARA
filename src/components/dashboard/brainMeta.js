import { Lightbulb, CheckCircle, Heart, Link2 } from "lucide-react";

export const brainMeta = {
  THINK: { icon: Lightbulb, label: "Think", color: "text-brain-think", bg: "bg-brain-think/20" },
  DO: { icon: CheckCircle, label: "Do", color: "text-brain-do", bg: "bg-brain-do/20" },
  REMEMBER: { icon: Heart, label: "Remember", color: "text-brain-remember", bg: "bg-brain-remember/20" },
  CONNECT: { icon: Link2, label: "Connect", color: "text-brain-connect", bg: "bg-brain-connect/20" },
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