import React, { useState } from "react";
import { BookOpen, Book, X, ChevronRight } from "lucide-react";
import { sampleNovels } from "../data/donghuaData";
import { Novel, NovelChapter } from "../types";

export const Novels: React.FC = () => {
  const [selectedNovel, setSelectedNovel] = useState<Novel | null>(null);
  const [activeChapter, setActiveChapter] = useState<NovelChapter | null>(null);

  const openReader = (novel: Novel, chapter: NovelChapter) => {
    setSelectedNovel(novel);
    setActiveChapter(chapter);
  };

  const closeReader = () => {
    setSelectedNovel(null);
    setActiveChapter(null);
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6 pb-24 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500">
          <BookOpen className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide">
            Short Web Novels & Manga Stories
          </h2>
          <p className="text-xs text-gray-400">
            Read Urdu and Hindi translated short anime & cultivation story chapters.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sampleNovels.map((novel) => (
          <div
            key={novel.id}
            className="bg-slate-950 p-4 rounded-2xl border border-slate-900 flex gap-4 hover:border-slate-800 transition shadow-xl"
          >
            <div className="w-24 h-36 bg-slate-900 rounded-xl overflow-hidden shrink-0 border border-slate-800">
              <img
                src={novel.coverImage}
                alt={novel.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-between py-1">
              <div>
                <h3 className="font-bold text-white text-base leading-snug">{novel.title}</h3>
                <p className="text-[11px] text-red-400 font-semibold mt-0.5">Author: {novel.author}</p>
                <p className="text-xs text-gray-400 mt-2 line-clamp-2 leading-relaxed">
                  {novel.synopsis}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 mt-3">
                {novel.chapters.map((ch) => (
                  <button
                    key={ch.chapterNumber}
                    onClick={() => openReader(novel, ch)}
                    className="bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition flex items-center gap-1"
                  >
                    <span>Read Ep {ch.chapterNumber}</span>
                    <ChevronRight className="w-3 h-3" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Novel Reader Modal */}
      {selectedNovel && activeChapter && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl max-w-lg w-full relative max-h-[85vh] flex flex-col shadow-2xl">
            <button
              onClick={closeReader}
              className="absolute top-4 right-4 text-gray-400 hover:text-white bg-slate-900 p-1.5 rounded-full border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="border-b border-slate-900 pb-3 mb-4">
              <span className="text-[10px] text-red-400 font-extrabold uppercase tracking-widest block">
                {selectedNovel.title}
              </span>
              <h3 id="novel-chapter-title" className="text-lg font-extrabold text-white">
                {activeChapter.title}
              </h3>
            </div>
            <div
              id="novel-chapter-body"
              className="text-sm text-gray-200 overflow-y-auto leading-relaxed space-y-4 pr-2 font-sans select-text scrollbar-thin"
            >
              {activeChapter.content.split("\n\n").map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
