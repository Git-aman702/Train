import "./globals.css";
import { Geist, Geist_Mono } from "next/font/google";

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap"
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
  preload: false
});

const themeInitializationScript = `(() => {
  const key = "railpulse.theme";
  const validModes = ["light", "dark", "system"];
  const root = document.documentElement;
  const apply = () => {
    const mode = root.dataset.themeMode || "light";
    const dark = mode === "dark" || (mode === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    const theme = dark ? "dark" : "light";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
  };
  try {
    const savedMode = localStorage.getItem(key);
    root.dataset.themeMode = validModes.includes(savedMode) ? savedMode : "light";
  } catch (error) {
    console.warn("GatiLoop could not read the saved theme:", error instanceof Error ? error.message : "Storage unavailable");
    root.dataset.themeMode = "light";
  }
  apply();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => {
    if (root.dataset.themeMode === "system") apply();
  });
})();`;

export const metadata = {
  title: "GatiLoop — Live train status & PNR",
  description: "GatiLoop by Aman Yadav helps passengers check live train running status and PNR details."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <div className="flex min-h-screen flex-col">
          <div className="flex-1">{children}</div>
          <footer className="mt-auto border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
            GatiLoop by Aman Yadav<span className="hidden sm:inline"> · Independent railway utility</span>
          </footer>
        </div>
      </body>
    </html>
  );
}
