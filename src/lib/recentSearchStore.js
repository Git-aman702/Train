const STORAGE_KEY = "railpulse.recent-searches.v1";
const EMPTY = [];
const listeners = new Set();
let cachedRaw;
let cachedSearches = EMPTY;

function parseSearches(raw) {
  if (raw === cachedRaw) return cachedSearches;
  cachedRaw = raw;
  try {
    const saved = JSON.parse(raw || "[]");
    cachedSearches = Array.isArray(saved)
      ? saved.filter((item) => item && item.type === "live" && item.value && typeof item.label === "string" && typeof item.id === "string").slice(0, 5)
      : EMPTY;
  } catch (error) {
    console.warn("GatiLoop could not read local recent searches:", error instanceof Error ? error.message : "Invalid saved data");
    cachedSearches = EMPTY;
  }
  return cachedSearches;
}

export function getRecentSearches() {
  if (typeof window === "undefined") return EMPTY;
  try {
    return parseSearches(window.localStorage.getItem(STORAGE_KEY));
  } catch (error) {
    console.warn("GatiLoop could not access local recent searches:", error instanceof Error ? error.message : "Storage unavailable");
    return EMPTY;
  }
}

export function getServerRecentSearches() {
  return EMPTY;
}

export function subscribeToRecentSearches(listener) {
  listeners.add(listener);
  const onStorage = (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cachedRaw = undefined;
      listeners.forEach((notify) => notify());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function saveRecentSearches(searches) {
  const safeSearches = searches.filter((item) => item && item.type === "live").slice(0, 5);
  const raw = JSON.stringify(safeSearches);
  cachedRaw = raw;
  cachedSearches = safeSearches;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch (error) {
    console.warn("GatiLoop could not save local recent searches:", error instanceof Error ? error.message : "Storage unavailable");
  }
  listeners.forEach((listener) => listener());
}
