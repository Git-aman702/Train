"use client";

import { useState, useSyncExternalStore } from "react";
import Navbar from "@/components/Navbar";
import LiveStatusTab from "@/features/live-status/LiveStatusTab";
import PnrStatusTab from "@/features/pnr-status/PnrStatusTab";
import { getRecentSearches, getServerRecentSearches, saveRecentSearches, subscribeToRecentSearches } from "@/lib/recentSearchStore";

const tabForType = { live: "live" };

export default function HomePage() {
  const [activeTab, setActiveTab] = useState("live");
  const recent = useSyncExternalStore(subscribeToRecentSearches, getRecentSearches, getServerRecentSearches);
  const [selectedRecent, setSelectedRecent] = useState(null);
  const [selectionVersion, setSelectionVersion] = useState(0);
  const currentTab = activeTab === "pnr" ? "pnr" : "live";
  const supportedRecent = recent.filter((item) => item.type in tabForType);

  function addRecent(item) {
    const entry = { ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    saveRecentSearches([entry, ...supportedRecent.filter((current) => current.type !== item.type || JSON.stringify(current.value) !== JSON.stringify(item.value))].slice(0, 5));
  }

  function chooseRecent(item) {
    const tab = tabForType[item.type];
    if (!tab) return;
    setSelectedRecent(item);
    setActiveTab(tab);
    setSelectionVersion((version) => version + 1);
  }

  const initialSearch = selectedRecent && tabForType[selectedRecent.type] === currentTab ? selectedRecent : null;

  return (
    <>
      <Navbar activeTab={currentTab} onChange={(tab) => { setActiveTab(tab); setSelectedRecent(null); }} />
      <main className="mx-auto flex min-h-[calc(100svh-11.5rem)] w-full max-w-7xl flex-col items-center justify-start px-4 pb-5 pt-7 sm:justify-center sm:px-6 sm:py-8 lg:px-8">
        <div className="w-full" key={`${currentTab}-${selectionVersion}`}>
          {currentTab === "live" && (
            <LiveStatusTab
              onSearch={addRecent}
              initialSearch={initialSearch}
              recentSearches={supportedRecent}
              onSelectRecent={chooseRecent}
              onClearRecents={() => saveRecentSearches([])}
            />
          )}
          {currentTab === "pnr" && <PnrStatusTab />}
        </div>
      </main>
    </>
  );
}
