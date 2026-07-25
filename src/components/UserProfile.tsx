import React from "react";
import { User, Crown, ShieldCheck, Sparkles, Check, Zap } from "lucide-react";

interface UserProfileProps {
  isPro: boolean;
  onActivatePro: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ isPro, onActivatePro }) => {
  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* User Card */}
      <div className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-900 text-center shadow-2xl space-y-4">
        <div className="w-24 h-24 bg-slate-900 rounded-full flex items-center justify-center mx-auto border-2 border-slate-800 shadow-xl relative">
          <User className="w-12 h-12 text-red-500" />
          {isPro && (
            <div className="absolute -top-1 -right-1 bg-amber-500 text-black p-1.5 rounded-full shadow-lg">
              <Crown className="w-4 h-4 fill-black" />
            </div>
          )}
        </div>

        <div>
          <h3 className="text-xl font-extrabold text-white">Guest User</h3>
          <p id="profile-status-text" className={`text-xs font-semibold mt-1 ${isPro ? "text-amber-400" : "text-gray-400"}`}>
            {isPro
              ? "Status: PRO STREAM PASS ACTIVE (All VIP Content Unlocked)"
              : "Status: Free Account (Locked VIP Content)"}
          </p>
        </div>

        {!isPro ? (
          <button
            id="buy-vip-btn"
            onClick={onActivatePro}
            className="mt-2 bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-700 hover:to-amber-600 active:scale-95 text-white font-black px-8 py-4 rounded-xl text-xs tracking-wider transition shadow-2xl shadow-red-600/20 cursor-pointer"
          >
            BUY PRO STREAM PASS (PKR 250/Mo)
          </button>
        ) : (
          <div className="inline-flex items-center gap-2 bg-amber-500/20 text-amber-400 border border-amber-500/40 px-6 py-2.5 rounded-xl text-xs font-extrabold">
            <ShieldCheck className="w-4 h-4 text-amber-400" />
            <span>VIP PRO MEMBERSHIP ACTIVE</span>
          </div>
        )}
      </div>

      {/* Pro Stream Pass Perks */}
      <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 shadow-xl space-y-4">
        <h4 className="font-extrabold text-white text-sm flex items-center gap-2">
          <Zap className="w-4 h-4 text-amber-400" />
          <span>PRO STREAM PASS PERKS</span>
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-gray-300">
          <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
            <Check className="w-4 h-4 text-green-400 shrink-0" />
            <span>Unlock All VIP Episodes (Soul Land, Perfect World, Beyond Time)</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
            <Check className="w-4 h-4 text-green-400 shrink-0" />
            <span>Ad-Free 1080p Full HD Streaming</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
            <Check className="w-4 h-4 text-green-400 shrink-0" />
            <span>High-Speed Direct Downloads</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 p-3 rounded-xl border border-slate-800">
            <Check className="w-4 h-4 text-green-400 shrink-0" />
            <span>Unlimited Gemini AI Search & Voice Assistant</span>
          </div>
        </div>
      </div>
    </div>
  );
};
