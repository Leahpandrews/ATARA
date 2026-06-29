import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Plane, Utensils, Mic, Briefcase, Home, Heart, BookOpen, ShoppingCart } from "lucide-react";

const categories = [
{ name: "Travel", icon: Plane, bg: "bg-blue-100", color: "text-blue-600", count: 18 },
{ name: "Recipes", icon: Utensils, bg: "bg-orange-100", color: "text-orange-600", count: 7 },
{ name: "Podcast", icon: Mic, bg: "bg-purple-100", color: "text-purple-600", count: 12 },
{ name: "Work", icon: Briefcase, bg: "bg-yellow-100", color: "text-yellow-600", count: 25 },
{ name: "Home", icon: Home, bg: "bg-blue-100", color: "text-blue-600", count: 9 },
{ name: "Health", icon: Heart, bg: "bg-pink-100", color: "text-pink-600", count: 6 },
{ name: "Books", icon: BookOpen, bg: "bg-green-100", color: "text-green-600", count: 14 },
{ name: "Shopping", icon: ShoppingCart, bg: "bg-red-100", color: "text-red-600", count: 3 }];


export default function Categories() {
  return (
    <div className="min-h-screen pb-6">
      <div className="flex items-center justify-between px-5 h-14 mb-2">
        <Link to="/">
          <ArrowLeft className="w-6 h-6 text-foreground" />
        </Link>
        <h2 className="font-semibold text-foreground">Categories</h2>
        <div className="w-6" />
      </div>

      <div className="px-5">
        <h1 className="text-2xl font-bold text-foreground mb-1">Your Brain is organized!</h1>
        <p className="text-sm text-muted-foreground mb-6">Here's where your thoughts live. Organized by AI, customized by you</p>

        <div className="grid grid-cols-3 gap-3">
          {categories.map((cat) =>
          <div key={cat.name} className="aspect-square p-4 rounded-3xl bg-card border border-border/30 shadow-sm flex flex-col justify-between cursor-pointer hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 rounded-xl ${cat.bg} flex items-center justify-center`}>
                <cat.icon className={`w-5 h-5 ${cat.color}`} />
              </div>
              <div>
                <p className="font-semibold text-sm text-foreground">{cat.name}</p>
                <p className="text-xs text-muted-foreground">{cat.count} items</p>
              </div>
            </div>
          )}
          <div className="aspect-square p-4 rounded-3xl bg-muted/20 border border-dashed border-border/50 flex flex-col justify-between cursor-pointer hover:bg-muted/40 transition-colors">
            <div className="w-10 h-10 rounded-xl bg-muted/40 flex items-center justify-center">
              <Plus className="w-5 h-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm text-muted-foreground">Add</p>
              <p className="text-xs text-muted-foreground/60">New category</p>
            </div>
          </div>
        </div>
      </div>
    </div>);

}