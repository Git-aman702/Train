import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock3, Info, Sun, TrainFront, XCircle } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const palettes = [
  { name: "Background", token: "--rp-bg", light: "#F7F6F2", dark: "#171916" },
  { name: "Surface", token: "--rp-surface", light: "#FFFFFF", dark: "#20231F" },
  { name: "Raised surface", token: "--rp-surface-secondary", light: "#F0EFE9", dark: "#292D27" },
  { name: "Border", token: "--rp-border", light: "#E5E3DC", dark: "#383C34" },
  { name: "Primary text", token: "--rp-text-primary", light: "#22231F", dark: "#F3F1E9" },
  { name: "Secondary text", token: "--rp-text-secondary", light: "#73756D", dark: "#B4B4A8" },
  { name: "Brand", token: "--rp-brand", light: "#B85C38", dark: "#E28A66" },
  { name: "Brand hover", token: "--rp-brand-hover", light: "#99482B", dark: "#F0A083" },
  { name: "Brand subtle", token: "--rp-brand-subtle", light: "#F7EAE4", dark: "#3A2922" },
  { name: "Olive", token: "--rp-olive", light: "#69764E", dark: "#A2AF7E" },
  { name: "On time", token: "--rp-green", light: "#4D6737", dark: "#A2AF7E" },
  { name: "Waiting", token: "--rp-amber", light: "#85500D", dark: "#E5B75D" },
  { name: "Critical", token: "--rp-red", light: "#963F37", dark: "#E58A7A" },
  { name: "Unknown", token: "--rp-text-secondary", light: "#73756D", dark: "#B4B4A8" }
];

const themeSamples = [
  {
    theme: "light",
    label: "Light",
    description: "Warm ivory canvas, crisp white surfaces, and restrained terracotta."
  },
  {
    theme: "dark",
    label: "Dark",
    description: "Layered warm charcoal, soft ivory text, and a lifted terracotta accent."
  }
];

function ThemeSample({ theme, label, description }) {
  return (
    <section data-theme={theme} className="overflow-hidden rounded-3xl border border-slate-700 bg-slate-950">
      <div className="border-b border-slate-700 px-4 py-4 sm:px-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-200">{label} theme</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">{description}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-brand-700">
            {theme === "light" ? <Sun size={17} /> : <TrainFront size={17} />}
          </span>
        </div>
      </div>

      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {palettes.map((color) => (
            <div key={color.name} className="overflow-hidden rounded-xl border border-slate-700 bg-slate-900">
              <div className="h-10 border-b border-slate-700" style={{ backgroundColor: `rgb(var(${color.token}))` }} />
              <div className="px-2.5 py-2">
                <p className="truncate text-[11px] font-medium text-slate-200">{color.name}</p>
                <p className="mt-0.5 font-mono text-[10px] text-slate-500">{theme === "light" ? color.light : color.dark}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="rp-card p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-brand-700">TRAIN 12001</p>
              <h3 className="mt-1 text-base font-semibold text-slate-200">NDLS Shatabdi</h3>
              <p className="mt-1 text-xs text-slate-500">Rani Kamalapati <span aria-hidden="true">→</span> New Delhi</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-2.5 py-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 size={14} /> On time
            </span>
          </div>
          <div className="mt-4 flex items-center justify-between border-t border-slate-700 pt-3 text-xs">
            <span className="flex items-center gap-1.5 text-slate-500"><Clock3 size={13} /> Updated just now</span>
            <span className="font-mono text-slate-400">707 km</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 text-xs font-medium text-emerald-700"><CheckCircle2 size={14} /> Confirmed</span>
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-amber-500/10 px-3 text-xs font-medium text-amber-700"><Clock3 size={14} /> Waiting</span>
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-rose-500/10 px-3 text-xs font-medium text-rose-700"><XCircle size={14} /> Cancelled</span>
          <span className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-slate-800 px-3 text-xs font-medium text-slate-500"><Info size={14} /> Unknown</span>
        </div>

        <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
          <input className="rp-input min-h-11 py-2.5 text-sm" aria-label="Sample train number input" placeholder="Train number" readOnly />
          <button type="button" className="rp-button min-h-11 px-4 py-2.5 text-sm">Check status</button>
        </div>
      </div>
    </section>
  );
}

export default function DesignSystemPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-7 flex items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-medium text-slate-500 transition hover:bg-slate-850 hover:text-slate-200">
          <ArrowLeft size={16} /> GatiLoop
        </Link>
        <ThemeToggle />
      </header>

      <div className="mb-7 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Visual identity · Phase 1</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-200 sm:text-4xl">Warm, clear, considered.</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500 sm:text-base">
          A calm visual foundation for the moments passengers need dependable journey information.
          Light is the first-visit default; choose a theme above to preview the app-wide setting.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {themeSamples.map((sample) => <ThemeSample key={sample.theme} {...sample} />)}
      </div>

      <section className="mt-5 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-5">
        <h2 className="text-sm font-semibold text-slate-200">Type scale</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="border-b border-slate-700 pb-3 sm:border-0 sm:pb-0">
            <p className="text-rp-display text-slate-200">Display · 28 / 34</p>
            <p className="mt-1 text-rp-title text-slate-300">Page title · 24 / 32</p>
            <p className="mt-1 text-rp-section text-slate-300">Section · 18 / 26</p>
          </div>
          <div>
            <p className="text-rp-body text-slate-300">Body · 16 / 24 · Comfortable reading on mobile</p>
            <p className="mt-1 text-rp-support text-slate-500">Supporting · 14 / 21 · Secondary detail</p>
            <p className="mt-1 text-rp-caption text-slate-500">CAPTION · 12 / 16 · LABELS & METADATA</p>
            <p className="mt-2 font-mono text-sm tabular-nums text-slate-200">12001 · 15:10 · 707 km</p>
          </div>
        </div>
      </section>

      <section className="mt-7 grid gap-4 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:grid-cols-3 sm:p-5">
        <div><p className="text-xs font-semibold text-slate-200">Typography</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Geist for clear reading; tabular numerals keep train numbers and times aligned.</p></div>
        <div><p className="text-xs font-semibold text-slate-200">Spacing & shape</p><p className="mt-1 text-xs leading-relaxed text-slate-500">A 4px spacing rhythm, 12px controls, and 16px cards give mobile layouts room to breathe.</p></div>
        <div><p className="text-xs font-semibold text-slate-200">Status colors</p><p className="mt-1 text-xs leading-relaxed text-slate-500">Green, amber, red, and neutral status cues remain distinct from the terracotta brand.</p></div>
      </section>
    </main>
  );
}
