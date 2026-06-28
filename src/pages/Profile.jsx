import { Link } from "react-router-dom";
import { ArrowLeft, Settings, Brain, Clock, CheckCircle, Flame, Award, TrendingUp } from "lucide-react";

const stats = [
  { label: "Thoughts Captured", value: "127", icon: Brain, color: "text-primary" },
  { label: "Hours Reclaimed", value: "23h", icon: Clock, color: "text-blue-500" },
  { label: "Projects Done", value: "8", icon: CheckCircle, color: "text-green-500" },
  { label: "Days Streak", value: "15", icon: Flame, color: "text-orange-500" },
];

const achievements = [
  { title: "First Brain Dump", desc: "Captured your first thought", icon: Award, bg: "bg-yellow-100", color: "text-yellow-600" },
  { title: "Week Warrior", desc: "7-day streak achieved", icon: TrendingUp, bg: "bg-green-100", color: "text-green-600" },
  { title: "Idea Machine", desc: "50+ ideas captured", icon: Brain, bg: "bg-purple-100", color: "text-purple-600" },
];

export default function Profile() {
  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Profile</h2>
        <Link to="/">
          <Settings className="w-6 h-6 text-foreground" />
        </Link>
      </div>

      <div className="px-5">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center mb-4">
            <span className="text-2xl font-bold text-primary">L</span>
          </div>
          <h1 className="text-xl font-bold text-foreground">Leah Thompson</h1>
          <p className="text-sm text-muted-foreground mt-1">Clearing my mind since 2024</p>
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">This Month</h2>
        <div className="grid grid-cols-2 gap-3 mb-8">
          {stats.map((stat) => (
            <div key={stat.label} className="p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
                <span className="text-2xl font-bold text-foreground">{stat.value}</span>
              </div>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </div>
          ))}
        </div>

        <h2 className="text-lg font-bold text-foreground mb-3">Recent Achievements</h2>
        <div className="space-y-3">
          {achievements.map((ach) => (
            <div key={ach.title} className="flex items-center gap-4 p-4 rounded-3xl bg-card border border-border/30 shadow-sm">
              <div className={`w-12 h-12 rounded-2xl ${ach.bg} flex items-center justify-center shrink-0`}>
                <ach.icon className={`w-6 h-6 ${ach.color}`} />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">{ach.title}</p>
                <p className="text-xs text-muted-foreground">{ach.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}