"use client";

import { Activity, Route, TicketCheck } from "lucide-react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

const tabs = [
  { id: "live", label: "Live Status", icon: Activity },
  { id: "pnr", label: "PNR Status", icon: TicketCheck }
];

export default function Navbar({ activeTab, onChange }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800 bg-rail-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-2 sm:px-6 sm:py-3 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="GatiLoop home">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-500/15 text-brand-400 ring-1 ring-brand-400/20">
              <Route size={21} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-base font-bold tracking-tight text-white sm:text-lg">GatiLoop</span>
              <span className="hidden text-[11px] text-slate-400 sm:block">Live train status · PNR enquiry</span>
            </span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3 py-1.5 text-xs text-emerald-300 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Plan smarter. Travel easier.
            </span>
            <ThemeToggle />
          </div>
        </div>
        <nav aria-label="Railway tools" className="flex gap-1 rounded-xl border border-slate-800 bg-slate-900/50 p-1">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={activeTab === id ? "page" : undefined}
              className={`flex min-h-9 flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
                activeTab === id
                  ? "bg-brand-500/15 text-brand-300 ring-1 ring-brand-400/20"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              }`}
            >
              <Icon size={16} aria-hidden="true" />
              {label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
