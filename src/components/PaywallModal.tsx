import React from "react";
import { Lock, X, Crown, Sparkles } from "lucide-react";

interface PaywallModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlock: () => void;
}

export const PaywallModal: React.FC<PaywallModalProps> = ({ isOpen, onClose, onUnlock }) => {
  if (!isOpen) return null;

  return (
    <div id="paywall-modal" className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-950 border border-amber-500/40 p-6 sm:p-8 rounded-2xl max-w-sm w-full text-center relative shadow-2xl space-y-4">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-white bg-slate-900 p-1.5 rounded-full border border-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-16 h-16 bg-amber-500/20 border border-amber-500/40 rounded-full flex items-center justify-center mx-auto text-amber-400">
          <Lock className="w-8 h-8" />
        </div>

        <div>
          <h3 className="text-xl font-black text-white tracking-wide">VIP PREMIUM CONTENT</h3>
          <p className="text-xs text-gray-400 mt-2">
            Yeh episode sirf Pro Members ke liye hai. Stream Pro Pass activate karein aur tamam VIP episodes enjoy karein!
          </p>
        </div>

        <button
          onClick={() => {
            onUnlock();
            onClose();
          }}
          className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 active:scale-95 text-black font-extrabold py-3.5 rounded-xl text-xs transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
        >
          <Crown className="w-4 h-4 fill-black" />
          <span>UNLOCK PREMIUM NOW (PKR 250/Mo)</span>
        </button>
      </div>
    </div>
  );
};
