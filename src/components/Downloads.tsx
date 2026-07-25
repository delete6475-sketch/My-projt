import React from "react";
import { Download, Film, HardDrive, ShieldCheck } from "lucide-react";

export const Downloads: React.FC = () => {
  const downloadItems = [
    {
      title: "The Land of Warriors (Soul Land) — Episode 01",
      quality: "1080p Full HD (280 MB)",
      audio: "Hindi / Urdu Dubbed",
      link: "https://playmogo.com/d/9xuyl8zieym0",
    },
    {
      title: "The Land of Warriors — Episode 02 (PRO VIP)",
      quality: "1080p Full HD (295 MB)",
      audio: "Hindi / Urdu Dubbed",
      link: "https://drive.google.com/file/d/1r-Kkq2mkBJsR8Q1E2VBlcu2-U987WpQE/view",
    },
    {
      title: "Perfect World — The Movie (Full HD)",
      quality: "1080p Ultra Quality (1.2 GB)",
      audio: "Hindi Dubbed",
      link: "https://drive.google.com/file/d/1EU9_F30bvNwzX7dXiTvxc2R0PKZLQZsZ/view",
    },
    {
      title: "Beyond Time — Episode 30",
      quality: "720p HD (190 MB)",
      audio: "Hindi Dubbed",
      link: "https://rumble.com/v7cpa7m-beyond-time-grave-s1-ep-30.html",
    },
  ];

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
          <Download className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            Direct HD Episode Downloads
          </h2>
          <p className="text-xs text-gray-400">
            High-speed single click direct downloads for offline watching.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {downloadItems.map((item, index) => (
          <div
            key={index}
            className="bg-slate-950 p-4 rounded-2xl border border-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:border-slate-800 transition shadow-xl"
          >
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                <Film className="w-4 h-4 text-red-500 shrink-0" />
                <span>{item.title}</span>
              </h4>
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <span className="bg-slate-900 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-800">
                  {item.quality}
                </span>
                <span>•</span>
                <span className="text-gray-300">{item.audio}</span>
              </div>
            </div>

            <a
              href={item.link}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto bg-slate-900 hover:bg-red-950/40 border border-slate-800 hover:border-red-500/40 text-red-400 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition active:scale-95"
            >
              <Download className="w-4 h-4 text-red-400" />
              <span>DOWNLOAD NOW</span>
            </a>
          </div>
        ))}
      </div>
    </div>
  );
};
