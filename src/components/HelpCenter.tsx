import React, { useState } from "react";
import { HelpCircle, Send, CheckCircle2 } from "lucide-react";

export const HelpCenter: React.FC = () => {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            Help Center & Support
          </h2>
          <p className="text-xs text-gray-400">
            Submit video streaming issues, request new Urdu/Hindi dubbing episodes, or payment help.
          </p>
        </div>
      </div>

      <div className="bg-slate-950 p-6 rounded-2xl border border-slate-900 shadow-2xl space-y-4">
        <h3 className="font-bold text-sm text-white">Contact Atlas Dubs Support Team</h3>

        {submitted ? (
          <div className="bg-green-950/30 border border-green-500/40 p-6 rounded-2xl text-center space-y-2">
            <CheckCircle2 className="w-12 h-12 text-green-400 mx-auto" />
            <h4 className="text-base font-bold text-white">Aapka Paigham Bhej Diya Gaya Hai!</h4>
            <p className="text-xs text-gray-300">
              Shukriya {name}! Hamari support team 24 ghante ke andar aap se raabta karegi.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setName("");
                setMessage("");
              }}
              className="mt-3 bg-slate-900 hover:bg-slate-800 text-xs font-bold text-white px-4 py-2 rounded-xl border border-slate-800"
            >
              Submit Another Ticket
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Aapka Naam (Your Name)
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Aapka Naam"
                required
                className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">
                Problem / Issue Detail (Aapki Dikkat)
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Apni dikkat (Problem) detail mein likhein..."
                rows={4}
                required
                className="w-full bg-slate-900 border border-slate-800 text-xs text-white rounded-xl p-3 outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 active:scale-95 text-white font-extrabold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>SUBMIT TICKET</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
