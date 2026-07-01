import {
  Folder, Briefcase, Heart, Star, Brain, Calendar, BookOpen, Camera,
  Music, Home, Users, Target, Zap, Leaf, Sparkles, Lightbulb, Gift,
  Coffee, Dumbbell, Plane, MapPin, Phone, DollarSign, GraduationCap,
} from "lucide-react";

// Curated illustrated icon set. Each value stored as "icon:<name>".
export const ICON_META = {
  Folder: { Icon: Folder, bg: "bg-navy-100", color: "text-navy-600" },
  Briefcase: { Icon: Briefcase, bg: "bg-blue-100", color: "text-blue-600" },
  Heart: { Icon: Heart, bg: "bg-coral-100", color: "text-coral-600" },
  Star: { Icon: Star, bg: "bg-mustard-100", color: "text-mustard-600" },
  Brain: { Icon: Brain, bg: "bg-purple-100", color: "text-purple-600" },
  Calendar: { Icon: Calendar, bg: "bg-green-100", color: "text-green-600" },
  BookOpen: { Icon: BookOpen, bg: "bg-blue-100", color: "text-blue-600" },
  Camera: { Icon: Camera, bg: "bg-pink-100", color: "text-pink-600" },
  Music: { Icon: Music, bg: "bg-purple-100", color: "text-purple-600" },
  Home: { Icon: Home, bg: "bg-green-100", color: "text-green-600" },
  Users: { Icon: Users, bg: "bg-coral-100", color: "text-coral-600" },
  Target: { Icon: Target, bg: "bg-red-100", color: "text-red-600" },
  Zap: { Icon: Zap, bg: "bg-mustard-100", color: "text-mustard-600" },
  Leaf: { Icon: Leaf, bg: "bg-green-100", color: "text-green-600" },
  Sparkles: { Icon: Sparkles, bg: "bg-purple-100", color: "text-purple-600" },
  Lightbulb: { Icon: Lightbulb, bg: "bg-mustard-100", color: "text-mustard-600" },
  Gift: { Icon: Gift, bg: "bg-pink-100", color: "text-pink-600" },
  Coffee: { Icon: Coffee, bg: "bg-orange-100", color: "text-orange-600" },
  Dumbbell: { Icon: Dumbbell, bg: "bg-blue-100", color: "text-blue-600" },
  Plane: { Icon: Plane, bg: "bg-sky-100", color: "text-sky-600" },
  MapPin: { Icon: MapPin, bg: "bg-red-100", color: "text-red-600" },
  Phone: { Icon: Phone, bg: "bg-green-100", color: "text-green-600" },
  DollarSign: { Icon: DollarSign, bg: "bg-green-100", color: "text-green-600" },
  GraduationCap: { Icon: GraduationCap, bg: "bg-navy-100", color: "text-navy-600" },
};

export const ICON_KEYS = Object.keys(ICON_META);

// Curated emoji set, grouped by theme.
export const EMOJI_GROUPS = [
  { label: "Work", emojis: ["💼", "📁", "📊", "💻", "📝", "📌", "✅", "🎯", "📈", "🗂️"] },
  { label: "Life", emojis: ["🏠", "🛒", "🍳", "🧹", "🌿", "🐾", "🚗", "🔑", "🛠️", "📦"] },
  { label: "People", emojis: ["👤", "👪", "💬", "❤️", "🎂", "🎁", "📷", "🎉", "💊", "📞"] },
  { label: "Creative", emojis: ["🎨", "✏️", "🎵", "📚", "💡", "🧠", "🚀", "🔥", "⭐", "🌟"] },
  { label: "Nature", emojis: ["🌍", "🌞", "🌙", "⛰️", "🌊", "🌸", "🍂", "❄️", "🦋", "🪴"] },
];