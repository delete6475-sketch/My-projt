import React, { useState, useRef } from "react";
import { Donghua, Episode } from "../types";
import { Play, RotateCw, Plus, Share2, Download, Lock, Star, ShieldCheck, Film } from "lucide-react";

interface HomeStreamProps {
  donghuaList: Donghua[];
  isPro: boolean;
  onSelectVipLocked: () => void;
}

export const HomeStream: React.FC<HomeStreamProps> = ({
  donghuaList,
  isPro,
  onSelectVipLocked,
}) => {
  const [selectedDonghua, setSelectedDonghua] = useState<Donghua>(donghuaList[0]);
  const [currentEpisode, setCurrentEpisode] = useState<Episode>(donghuaList[0].episodes[0]);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const videoBoxRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDonghuaChange = (donghuaId: string) => {
    const found = donghuaList.find((d) => d.id === donghuaId);
    if (found) {
      setSelectedDonghua(found);
      setCurrentEpisode(found.episodes[0]);
    }
  };

  const handleEpisodeClick = (ep: Episode) => {
    if (ep.isVip && !isPro) {
      onSelectVipLocked();
      return;
    }
    setCurrentEpisode(ep);
    showToast(`Playing ${ep.title}`);
  };

  const toggleWatchlist = () => {
    if (watchlist.includes(selectedDonghua.id)) {
      setWatchlist(watchlist.filter((id) => id !== selectedDonghua.id));
      showToast("Removed from Watchlist");
    } else {
      setWatchlist([...watchlist, selectedDonghua.id]);
      showToast("Added to Watchlist!");
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast("Stream link copied to clipboard!");
    } else {
      showToast("Sharing link ready!");
    }
  };

  const activateFullscreenAndRotate = () => {
    if (!videoBoxRef.current) return;
    const elem = videoBoxRef.current as any;
    if (elem.requestFullscreen) {
      elem.requestFullscreen();
    } else if (elem.webkitRequestFullscreen) {
      elem.webkitRequestFullscreen();
    } else if (elem.msRequestFullscreen) {
      elem.msRequestFullscreen();
    }

    if (window.screen && window.screen.orientation && (window.screen.orientation as any).lock) {
      (window.screen.orientation as any).lock("landscape").catch(() => {
        // Orientation lock might fail on web iframe, fallback gracefully
      });
    }
  };

  const isInWatchlist = watchlist.includes(selectedDonghua.id);

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white border border-red-500/50 px-4 py-2 rounded-full text-xs font-bold shadow-2xl animate-fade-in flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-red-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Show Switcher Bar */}
      <div className="flex items-center justify-between bg-slate-950 p-3 rounded-2xl border border-slate-900 shadow-xl overflow-x-auto">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-300 shrink-0">
          <Film className="w-4 h-4 text-red-500" />
          <span>SELECT SERIES:</span>
        </div>
        <select
          value={selectedDonghua.id}
          onChange={(e) => handleDonghuaChange(e.target.value)}
          className="bg-slate-900 border border-slate-800 text-xs text-white font-semibold rounded-xl px-3 py-2 outline-none focus:border-red-500 cursor-pointer"
        >
          {donghuaList.map((d) => (
            <option key={d.id} value={d.id}>
              {d.title}
            </option>
          ))}
        </select>
      </div>

      {/* Video Box Element */}
      <div className="bg-slate-950 rounded-2xl overflow-hidden border border-slate-900 shadow-2xl relative">
        <div ref={videoBoxRef} id="video-box-element" className="w-full aspect-video bg-black relative group">
          <iframe
            id="main-player"
            src={currentEpisode.embedUrl}
            title={currentEpisode.title}
            className="absolute inset-0 w-full h-full border-0 z-10"
            allow="autoplay; fullscreen; encrypted-media"
            allowFullScreen
          />
          <button
            onClick={activateFullscreenAndRotate}
            title="Rotate / True Fullscreen"
            className="absolute bottom-4 right-4 z-30 bg-black/80 hover:bg-black text-white p-2.5 rounded-xl border border-white/10 backdrop-blur-md transition active:scale-95 shadow-2xl flex items-center gap-1 text-xs font-bold"
          >
            <RotateCw className="w-4 h-4 text-red-400" />
            <span className="hidden sm:inline">Rotate Screen</span>
          </button>
        </div>

        {/* Episode & Show Details */}
        <div className="p-4 sm:p-5 bg-gradient-to-b from-slate-950 to-slate-900 space-y-3">
          <div>
            <h1 id="video-title" className="text-lg sm:text-2xl font-extrabold text-white tracking-wide">
              {selectedDonghua.title} — {currentEpisode.title}
            </h1>
            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
              {selectedDonghua.description}
            </p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mt-3 text-xs text-gray-400">
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {selectedDonghua.rating}
              </span>
              <span>•</span>
              <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-gray-300 font-bold border border-slate-700">
                1080p HD
              </span>
              <span>•</span>
              <span className="text-gray-300">
                Audio: {selectedDonghua.audioLanguages.join(", ")}
              </span>
            </div>
          </div>

          {/* Action Row */}
          <div className="flex flex-wrap gap-2.5 pt-2 border-t border-slate-900">
            <button
              onClick={toggleWatchlist}
              className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-full border transition active:scale-95 ${
                isInWatchlist
                  ? "bg-red-600 text-white border-red-500"
                  : "bg-slate-900 hover:bg-slate-800 text-gray-200 border-slate-800"
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{isInWatchlist ? "In Watchlist" : "+ List"}</span>
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-gray-200 text-xs font-semibold px-4 py-2 rounded-full border border-slate-800 transition active:scale-95"
            >
              <Share2 className="w-4 h-4 text-blue-400" />
              <span>Share</span>
            </button>
            <a
              id="download-btn"
              href={currentEpisode.downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-gray-200 text-xs font-semibold px-4 py-2 rounded-full border border-slate-800 transition active:scale-95"
            >
              <Download className="w-4 h-4 text-green-400" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </div>

      {/* Dynamic Episode Selection Grid */}
      <div className="bg-slate-950 p-4 rounded-2xl border border-slate-900 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <h3 id="episode-section-title" className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            SELECT EPISODE ({selectedDonghua.episodes.length} AVAILABLE)
          </h3>
          {!isPro && (
            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
              🔒 PRO EPISODES LOCKED
            </span>
          )}
        </div>

        <div id="dynamic-episode-buttons-row" className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {selectedDonghua.episodes.map((ep) => {
            const isPlaying = currentEpisode.id === ep.id;
            const isLocked = ep.isVip && !isPro;

            return (
              <button
                key={ep.id}
                onClick={() => handleEpisodeClick(ep)}
                className={`p-3 rounded-xl border text-xs font-bold transition-all duration-200 flex flex-col justify-between gap-1 text-left active:scale-95 ${
                  isPlaying
                    ? "bg-red-600 text-white border-red-500 shadow-lg shadow-red-600/20"
                    : isLocked
                    ? "bg-slate-900/80 hover:bg-slate-900 text-amber-400 border-amber-500/40"
                    : "bg-slate-900 hover:bg-slate-800 text-gray-200 border-slate-800"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="truncate">{ep.title.split("—")[1] || ep.title}</span>
                  {isLocked ? (
                    <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  ) : (
                    <Play className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                  )}
                </div>
                <div className="flex items-center justify-between w-full text-[10px] opacity-80 mt-1">
                  <span>{ep.duration || "22m"}</span>
                  <span className={isLocked ? "text-amber-400 font-extrabold" : "text-gray-400"}>
                    {ep.isVip ? (isPro ? "PRO UNLOCKED" : "PRO ONLY") : "FREE"}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
