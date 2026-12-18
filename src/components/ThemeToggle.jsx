"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

const STORAGE_KEY = "railpulse.theme";
const modes = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor }
];

function getThemeMode() {
  return document.documentElement.dataset.themeMode || "light";
}

function getServerThemeMode() {
  return "light";
}

function subscribeToTheme(listener) {
  const onStorage = (event) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    const savedMode = event.newValue;
    const mode = savedMode === "dark" || savedMode === "system" ? savedMode : "light";
    applyThemeToDocument(mode);
    listener();
  };
  window.addEventListener("railpulse:theme-change", listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("railpulse:theme-change", listener);
    window.removeEventListener("storage", onStorage);
  };
}

function applyThemeToDocument(mode) {
  const root = document.documentElement;
  root.dataset.themeMode = mode;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = mode === "system" ? (prefersDark ? "dark" : "light") : mode;
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
}

function setThemeMode(mode) {
  applyThemeToDocument(mode);
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch (error) {
    console.warn("GatiLoop could not save the selected theme:", error instanceof Error ? error.message : "Storage unavailable");
  }
  window.dispatchEvent(new Event("railpulse:theme-change"));
}

export default function ThemeToggle() {
  const activeMode = useSyncExternalStore(subscribeToTheme, getThemeMode, getServerThemeMode);

  return (
    <div role="group" aria-label="Color theme" className="flex shrink-0 items-center gap-0.5 rounded-xl border border-slate-700 bg-slate-850 p-1">
      {modes.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          onClick={() => setThemeMode(id)}
          aria-label={`${label} theme`}
          aria-pressed={activeMode === id}
          title={`${label} theme`}
          className={`flex h-11 w-11 items-center justify-center rounded-lg transition ${activeMode === id ? "bg-brand-500/10 text-brand-700 ring-1 ring-brand-500/20" : "text-slate-500 hover:bg-slate-900 hover:text-slate-200"}`}
        >
          <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
