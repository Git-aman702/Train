"use client";

import { Clock3, X } from "lucide-react";

export default function RecentSearches({ items, onSelect, onClear }) {
  if (!items.length) return null;

  return (
    <section aria-label="Recent searches" className="mx-auto mb-4 flex w-full max-w-2xl flex-wrap items-center gap-2">
      <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Clock3 size={13} aria-hidden="true" /> Recent
      </span>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          onClick={() => onSelect(item)}
          className="min-h-9 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-brand-500/50 hover:text-brand-200"
          title={`Run ${item.label} search`}
        >
          {item.label}
        </button>
      ))}
      <button
        type="button"
        onClick={onClear}
        className="inline-flex min-h-9 items-center gap-1 rounded-full px-2 py-1.5 text-xs text-slate-500 hover:text-slate-300"
        aria-label="Clear recent searches"
      >
        <X size={12} aria-hidden="true" /> Clear
      </button>
    </section>
  );
}
