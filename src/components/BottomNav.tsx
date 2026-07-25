import React from "react";
import { Home, Sparkles, Bot, BookOpen, Download, HelpCircle, User } from "lucide-react";

export type NavTab = "home" | "search" | "tools" | "novels" | "downloads" | "help" | "me";

interface BottomNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onTabChange }) => {
  const navItems: { id: NavTab; label: string; icon: React.FC<{ className?: string }>; highlight?: boolean }[] = [
    { id: "home", label: "Home", icon: Home },
    { id: "search", label: "AI Search", icon: Sparkles, highlight: true },
    { id: "tools", label: "AI Tools", icon: Bot },
    { id: "novels", label: "Novels", icon: BookOpen },
    { id: "downloads", label: "Downloads", icon: Download },
    { id: "help", label: "Help", icon: HelpCircle },
    { id: "me", label: "Me", icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 border-t border-slate-900 px-2 py-2 backdrop-blur-md shadow-2xl">
      <div className="max-w-md mx-auto flex items-center justify-around sm:justify-center sm:gap-6">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`flex flex-col items-center justify-center min-w-[48px] py-1 px-1.5 rounded-xl transition-all duration-200 active:scale-95 ${
                isActive
                  ? item.highlight
                    ? "text-amber-400 bg-amber-500/10"
                    : "text-red-500 bg-red-500/10"
                  : "text-gray-400 hover:text-gray-200 hover:bg-slate-900/50"
              }`}
            >
              <Icon className={`w-5 h-5 ${item.highlight && isActive ? "animate-pulse" : ""}`} />
              <span className="text-[10px] font-bold tracking-tight mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
