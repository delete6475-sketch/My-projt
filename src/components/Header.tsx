import React from "react";
import { Sparkles, Crown, ShieldAlert } from "lucide-react";

interface HeaderProps {
  isPro: boolean;
  onOpenProfile: () => void;
  onGoHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ isPro, onOpenProfile, onGoHome }) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-slate-900 px-4 sm:px-6 py-3.5 flex items-center justify-between shadow-lg">
      <div 
        onClick={onGoHome}
        className="flex items-center gap-2 cursor-pointer group select-none"
      >
        <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center font-black text-white text-lg shadow-red-600/30 shadow-md group-hover:scale-105 transition-transform">
          A
        </div>
        <div>
          <span className="text-xl sm:text-2xl font-black text-red-500 tracking-wider">
            ATLAS DUBS
          </span>
          <span className="hidden sm:inline-block ml-2 text-[10px] text-gray-400 font-semibold tracking-widest uppercase">
            Anime & Donghua
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={onOpenProfile}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition shadow-sm ${
            isPro
              ? "bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30"
              : "bg-red-950/40 text-red-400 border-red-500/30 hover:bg-red-900/50"
          }`}
        >
          {isPro ? (
            <>
              <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>PRO MEMBER</span>
            </>
          ) : (
            <>
              <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
              <span>FREE MEMBER</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};
