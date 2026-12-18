import { fetchIrctcData, jsonResponse, readArray, readBoolean, readPayload, readValue } from "@/lib/serverApi";
import { mockPnrStatus } from "./mockData";
import { normalizeJourneyStation } from "./normalize";

export async function getPnrStatus(request) {
  const pnr = new URL(request.url).searchParams.get("pnr") || "";
  if (!/^\d{10}$/.test(pnr)) {
    return jsonResponse({ success: false, error: "PNR must contain exactly 10 digits." }, 400);
  }

  const result = await fetchIrctcData({
    path: `/api/v1/pnr/${encodeURIComponent(pnr)}`,
    mock: () => mockPnrStatus(pnr),
    normalize(raw) {
      const payload = readPayload(raw);
      const record = payload?.pnrStatus || payload;
      const chartStatus = String(readValue(record, ["chartStatus", "chart_status"], "")).toLowerCase();
      const chartPreparedFallback = chartStatus.includes("prepared") && !chartStatus.includes("not");
      const from = normalizeJourneyStation(readValue(record, ["from", "fromStation", "source"], "—"));
      const to = normalizeJourneyStation(readValue(record, ["to", "toStation", "destination"], "—"));
      return {
        pnr: String(readValue(record, ["pnr", "pnrNumber"], pnr)),
        trainNo: String(readValue(record, ["trainNo", "trainNumber"], "—")),
        trainName: String(readValue(record, ["trainName", "name"], "Train")),
        doj: String(readValue(record, ["doj", "dateOfJourney", "journeyDate"], "")),
        from,
        to,
        boardingPoint: String(readValue(record, ["boardingPoint", "boardingStation"], from.code)),
        classType: String(readValue(record, ["classType", "class", "journeyClass"], "—")),
        chartPrepared: readBoolean(record, ["chartPrepared", "chart_prepared"], chartPreparedFallback),
        passengers: readArray(record, ["passengers"]).map((passenger, index) => {
          const status = String(readValue(passenger, ["currentStatus", "status", "bookingStatus"], "Status unavailable"));
          const bookingStatus = String(readValue(passenger, ["bookingStatus", "booking"], status));
          const coach = String(readValue(passenger, ["coach"], ""));
          const seat = String(readValue(passenger, ["seat"], ""));
          const berth = String(readValue(passenger, ["berth"], ""));
          const currentStatus = status.includes("/")
            ? status
            : [status, coach, seat, berth].filter(Boolean).join(" / ");
          return {
            number: Number(readValue(passenger, ["number"], index + 1)),
            bookingStatus,
            currentStatus
          };
        })
      };
    }
  });
  return jsonResponse(result);
}
