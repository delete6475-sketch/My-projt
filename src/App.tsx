import React, { useState } from "react";
import { Header } from "./components/Header";
import { BottomNav, NavTab } from "./components/BottomNav";
import { HomeStream } from "./components/HomeStream";
import { AiSearch } from "./components/AiSearch";
import { AiTools } from "./components/AiTools";
import { Novels } from "./components/Novels";
import { Downloads } from "./components/Downloads";
import { HelpCenter } from "./components/HelpCenter";
import { UserProfile } from "./components/UserProfile";
import { PaywallModal } from "./components/PaywallModal";
import { initialDonghuaList } from "./data/donghuaData";

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>("home");
  const [isPro, setIsPro] = useState(false);
  const [isPaywallOpen, setIsPaywallOpen] = useState(false);
  const [donghuaCatalog, setDonghuaCatalog] = useState(initialDonghuaList);

  const handleActivatePro = () => {
    setIsPro(true);
  };

  const handlePlayFromAiSearch = (title: string, embedUrl: string) => {
    // Add or update catalog entry and switch to home tab
    const existing = donghuaCatalog.find((d) => d.title.toLowerCase().includes(title.toLowerCase()));
    if (!existing) {
      const newEntry = {
        id: `custom-${Date.now()}`,
        title,
        genre: "3D Cultivation, Action, AI Recommended",
        rating: "4.9 ★",
        status: "Streaming",
        description: `Gemini AI recommended streaming title: ${title}`,
        episodesCount: 1,
        audioLanguages: ["Hindi Dubbed", "Urdu Dubbed"],
        embedUrl,
        downloadUrl: "https://playmogo.com/d/9xuyl8zieym0",
        image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?q=80&w=800&auto=format&fit=crop",
        episodes: [
          {
            id: 1,
            title: "Ep 01 — Stream Release",
            embedUrl,
            downloadUrl: "https://playmogo.com/d/9xuyl8zieym0",
            isVip: false,
          },
        ],
      };
      setDonghuaCatalog([newEntry, ...donghuaCatalog]);
    }
    setActiveTab("home");
  };

  return (
    <div className="min-h-screen bg-[#06090e] text-gray-100 font-sans selection:bg-red-500 selection:text-white pb-24">
      {/* Top Header Bar */}
      <Header
        isPro={isPro}
        onOpenProfile={() => setActiveTab("me")}
        onGoHome={() => setActiveTab("home")}
      />

      {/* Main Active Page Rendering */}
      <main className="transition-all duration-300">
        {activeTab === "home" && (
          <HomeStream
            donghuaList={donghuaCatalog}
            isPro={isPro}
            onSelectVipLocked={() => setIsPaywallOpen(true)}
          />
        )}

        {activeTab === "search" && (
          <AiSearch onPlayDonghua={handlePlayFromAiSearch} />
        )}

        {activeTab === "tools" && <AiTools />}

        {activeTab === "novels" && <Novels />}

        {activeTab === "downloads" && <Downloads />}

        {activeTab === "help" && <HelpCenter />}

        {activeTab === "me" && (
          <UserProfile
            isPro={isPro}
            onActivatePro={() => setIsPaywallOpen(true)}
          />
        )}
      </main>

      {/* Fixed Bottom Nav Bar */}
      <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Paywall Modal */}
      <PaywallModal
        isOpen={isPaywallOpen}
        onClose={() => setIsPaywallOpen(false)}
        onUnlock={handleActivatePro}
      />
    </div>
  );
}
