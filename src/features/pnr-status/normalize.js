function readValue(value, keys, fallback = "") {
  for (const key of keys) {
    const candidate = value?.[key];
    if (candidate !== undefined && candidate !== null && candidate !== "") return candidate;
  }
  return fallback;
}

export function normalizeJourneyStation(value) {
  if (typeof value === "string") return { code: value, time: "" };
  return {
    code: String(readValue(value, ["code", "stationCode", "name"], "—")),
    time: String(readValue(value, ["time", "departureTime", "arrivalTime"], ""))
  };
}
