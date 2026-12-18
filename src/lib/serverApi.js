const API_BASE_URL = "https://api.irctc.dev";

export async function fetchIrctcData({ path, normalize, mock }) {
  const apiKey = process.env.IRCTC_API_KEY;
  if (!apiKey) return { success: true, isMock: true, data: mock(), demoReason: "missing_key" };

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        accept: "application/json",
        "x-api-key": apiKey
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000)
    });
  } catch (error) {
    console.warn("irctc.dev request failed:", error instanceof Error ? error.message : "Network error");
    return { success: true, isMock: true, data: mock(), demoReason: "upstream_error" };
  }

  if (!response.ok) {
    const demoReason = reasonForStatus(response.status);
    console.warn(`irctc.dev returned HTTP ${response.status}`);
    return { success: true, isMock: true, data: mock(), demoReason };
  }

  let raw;
  try {
    raw = await response.json();
  } catch (error) {
    console.warn("irctc.dev returned invalid JSON:", error instanceof Error ? error.message : "Invalid JSON");
    return { success: true, isMock: true, data: mock(), demoReason: "upstream_error" };
  }

  if (raw?.success === false || raw?.error) {
    const demoReason = reasonForProviderError(raw?.code);
    console.warn(`irctc.dev rejected a request (${String(raw?.code || "provider_error")})`);
    return { success: true, isMock: true, data: mock(), demoReason };
  }

  try {
    return { success: true, isMock: false, data: normalize(raw) };
  } catch (error) {
    console.warn("GatiLoop could not normalize the irctc.dev response:", error instanceof Error ? error.message : "Invalid payload");
    return { success: true, isMock: true, data: mock(), demoReason: "invalid_response" };
  }
}

export function jsonResponse(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" }
  });
}

export function journeyDateFromStartDay(startDay) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(new Date());
  const today = `${parts.find((part) => part.type === "year").value}-${parts.find((part) => part.type === "month").value}-${parts.find((part) => part.type === "day").value}`;
  const date = new Date(`${today}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() - Number(startDay));
  return date.toISOString().slice(0, 10);
}

export function readPayload(raw) {
  if (Array.isArray(raw)) return raw;
  if (raw?.data !== undefined) return raw.data;
  if (raw?.result !== undefined) return raw.result;
  return raw || {};
}

export function readArray(value, keys = []) {
  if (Array.isArray(value)) return value;
  for (const key of keys) {
    if (Array.isArray(value?.[key])) return value[key];
  }
  return [];
}

export function readValue(value, keys, fallback = "") {
  for (const key of keys) {
    const candidate = value?.[key];
    if (candidate !== undefined && candidate !== null && candidate !== "") return candidate;
  }
  return fallback;
}

export function readNumber(value, keys, fallback = 0) {
  const candidate = Number(readValue(value, keys, fallback));
  return Number.isFinite(candidate) ? candidate : fallback;
}

export function readBoolean(value, keys, fallback = false) {
  const candidate = readValue(value, keys, fallback);
  if (typeof candidate === "boolean") return candidate;
  if (typeof candidate === "number") return candidate !== 0;
  if (typeof candidate === "string") {
    const normalized = candidate.trim().toLowerCase();
    if (["true", "yes", "1", "prepared"].includes(normalized)) return true;
    if (["false", "no", "0", "not prepared", "unprepared"].includes(normalized)) return false;
  }
  return fallback;
}

function reasonForStatus(status) {
  if (status === 401 || status === 403) return "auth_error";
  if (status === 402) return "plan_error";
  if (status === 404) return "endpoint_error";
  if (status === 429) return "quota";
  return "upstream_error";
}

function reasonForProviderError(code) {
  const normalized = String(code || "").toUpperCase();
  if (normalized.includes("AUTH") || normalized.includes("KEY") || normalized.includes("UNAUTHORIZED")) return "auth_error";
  if (normalized.includes("QUOTA") || normalized.includes("RATE_LIMIT")) return "quota";
  if (normalized.includes("PLAN") || normalized.includes("PAYMENT")) return "plan_error";
  if (normalized.includes("NOT_FOUND")) return "endpoint_error";
  return "upstream_error";
}
