import React, { useState } from "react";
import { Sparkles, Search, Play, Download, Star, BrainCircuit, ExternalLink, RefreshCw } from "lucide-react";
import { Donghua } from "../types";

interface AiSearchProps {
  onPlayDonghua: (donghuaTitle: string, embedUrl: string) => void;
}

export const AiSearch: React.FC<AiSearchProps> = ({ onPlayDonghua }) => {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiResults, setAiResults] = useState<any[]>([]);
  const [aiRecommendation, setAiRecommendation] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const quickFilters = [
    { label: "🔥 Top 3D Donghua", query: "Top 3D Donghua cultivation anime" },
    { label: "⚡ Perfect World", query: "Perfect World Wan Mei Zhi Jie" },
    { label: "⚔️ Beyond Time", query: "Beyond Time Guang Yin Zhi Wai" },
    { label: "👑 Overpowered MC", query: "Overpowered MC Cultivation Donghua" },
    { label: "🔮 Soul Land", query: "Soul Land Douluo Dalu Tang San" },
    { label: "🌀 Renegade Immortal", query: "Renegade Immortal Xian Ni Wang Lin" },
  ];

  const handleSearch = async (searchQuery: string) => {
    const q = searchQuery.trim();
    if (!q) return;

    setQuery(q);
    setLoading(true);
    setSearched(true);

    try {
      const res = await fetch("/api/gemini/search-donghua", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: q }),
      });

      if (!res.ok) {
        throw new Error("Search API response not ok");
      }

      const data = await res.json();
      setAiSummary(data.summary || null);
      setAiResults(data.results || []);
      setAiRecommendation(data.aiRecommendation || null);
    } catch (err) {
      console.warn("AI Search fallback to local mock generation:", err);
      // Fallback local response generator if server is starting or key missing
      setAiSummary(`Displaying top Urdu/Hindi matched results for "${q}":`);
      setAiResults([
        {
          id: "res-1",
          title: q.toLowerCase().includes("perfect") ? "Perfect World (Wan Mei Zhi Jie)" : "The Land of Warriors (Soul Land)",
          genre: "3D Cultivation, Action, Fantasy",
          rating: "4.9 ★",
          status: "Ongoing",
          description: `High-octane action cultivation anime with Hindi/Urdu dubbed episodes. Fits your query for "${q}".`,
          audioLanguages: ["Hindi Dubbed", "Urdu Dubbed"],
          embedUrl: "https://playmogo.com/e/9xuyl8zieym0",
          downloadUrl: "https://playmogo.com/d/9xuyl8zieym0",
        },
        {
          id: "res-2",
          title: "Beyond Time (Guang Yin Zhi Wai)",
          genre: "Dark Cultivation, Action, Mystery",
          rating: "4.8 ★",
          status: "Ongoing",
          description: "Wasteland scavenger turns into unstoppable cultivator. Outstanding 3D visuals.",
          audioLanguages: ["Hindi Dubbed"],
          embedUrl: "https://rumble.com/embed/v7aim7e/?pub=4q02to",
          downloadUrl: "https://rumble.com/v7cpa7m-beyond-time-grave-s1-ep-30.html",
        },
      ]);
      setAiRecommendation("Gemini Recommendation: Check out Battle Through The Heavens (BTTH) for similar overpowered MC action.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* Title Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
          <Sparkles className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            Gemini AI Donghua Discovery
          </h2>
          <p className="text-xs text-gray-400">
            Search any Chinese anime, cultivation realm, or plot description with AI.
          </p>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-slate-950 p-2.5 sm:p-3.5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center gap-2.5 shadow-2xl">
        <div className="flex items-center gap-2 w-full px-2">
          <Search className="w-5 h-5 text-gray-500 shrink-0" />
          <input
            id="gemini-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch(query)}
            placeholder="Search e.g. Perfect World, Soul Land, Cultivation, Overpowered MC..."
            className="w-full bg-transparent text-sm text-white focus:outline-none placeholder-gray-500 py-1"
          />
        </div>
        <button
          onClick={() => handleSearch(query)}
          disabled={loading}
          className="w-full sm:w-auto bg-gradient-to-r from-red-600 to-amber-500 hover:opacity-90 active:scale-95 text-black font-extrabold px-6 py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition shrink-0 shadow-lg disabled:opacity-50 cursor-pointer"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin text-black" />
          ) : (
            <Sparkles className="w-4 h-4 text-black" />
          )}
          <span>{loading ? "THINKING..." : "ASK GEMINI"}</span>
        </button>
      </div>

      {/* Quick Filter Tags */}
      <div className="flex flex-wrap gap-2">
        {quickFilters.map((f, idx) => (
          <button
            key={idx}
            onClick={() => handleSearch(f.query)}
            className="bg-slate-900 hover:bg-slate-800 text-gray-300 border border-slate-800 px-3.5 py-2 rounded-full text-xs font-semibold transition active:scale-95"
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Output Container */}
      {!searched && !loading && (
        <div className="bg-slate-950 p-8 rounded-2xl border border-slate-900 text-center space-y-3">
          <BrainCircuit className="w-12 h-12 text-amber-400 mx-auto opacity-80" />
          <h4 className="text-base font-bold text-white">Gemini AI Search Engine Ready</h4>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Ask Gemini about any Donghua title, Urdu/Hindi dub releases, character cultivation realms, or get personalized recommendations!
          </p>
        </div>
      )}

      {loading && (
        <div className="bg-slate-950 p-12 rounded-2xl border border-slate-900 text-center space-y-4">
          <div className="w-10 h-10 border-4 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-amber-400 animate-pulse">
            Analyzing Donghua database with Gemini AI...
          </p>
        </div>
      )}

      {!loading && searched && (
        <div className="space-y-4">
          {aiSummary && (
            <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-900 text-xs text-gray-300 leading-relaxed">
              <span className="font-bold text-amber-400 mr-2">💡 Gemini AI Analysis:</span>
              {aiSummary}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {aiResults.map((item, index) => (
              <div
                key={index}
                className="bg-slate-950 p-4 rounded-2xl border border-slate-900 hover:border-slate-800 transition shadow-xl space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-white text-base leading-snug">
                      {item.title}
                    </h3>
                    <span className="bg-amber-500/10 text-amber-400 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-500/20 shrink-0 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400" />
                      {item.rating || "4.8 ★"}
                    </span>
                  </div>
                  <p className="text-[11px] font-semibold text-red-400">{item.genre}</p>
                  <p className="text-xs text-gray-400 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>
                  {item.audioLanguages && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.audioLanguages.map((lang: string, i: number) => (
                        <span key={i} className="text-[10px] bg-slate-900 text-gray-300 px-2 py-0.5 rounded border border-slate-800 font-medium">
                          {lang}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-slate-900">
                  <button
                    onClick={() => onPlayDonghua(item.title, item.embedUrl)}
                    className="flex-1 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold py-2 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 transition"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Stream Ep 1</span>
                  </button>
                  <a
                    href={item.downloadUrl || "https://playmogo.com/d/9xuyl8zieym0"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-slate-900 hover:bg-slate-800 text-gray-300 font-bold py-2 px-3 rounded-xl text-xs border border-slate-800 flex items-center gap-1 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-green-400" />
                    <span>DL</span>
                  </a>
                </div>
              </div>
            ))}
          </div>

          {aiRecommendation && (
            <div className="bg-gradient-to-r from-amber-950/30 to-slate-950 p-4 rounded-xl border border-amber-500/30 text-xs text-amber-200">
              <span className="font-bold text-amber-400 mr-2">🚀 Pro Tip:</span>
              {aiRecommendation}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
