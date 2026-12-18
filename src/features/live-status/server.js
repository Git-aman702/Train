import { fetchIrctcData, jsonResponse, journeyDateFromStartDay, readArray, readBoolean, readNumber, readPayload, readValue } from "@/lib/serverApi";
import { mockLiveStatus } from "./mockData";
import { minutesUntilServiceTime } from "./time";

export async function getLiveStatus(request) {
  const params = new URL(request.url).searchParams;
  const trainNo = params.get("trainNo") || "";
  const startDay = params.get("startDay") ?? "0";
  if (!/^\d{1,6}$/.test(trainNo) || !/^[0-5]$/.test(startDay)) {
    return jsonResponse({ success: false, error: "Enter a valid train number and start day (0–5)." }, 400);
  }

  const date = journeyDateFromStartDay(startDay);
  const now = Date.now();
  const liveResult = await fetchIrctcData({
    path: `/api/v1/live/${encodeURIComponent(trainNo)}?${new URLSearchParams({ date })}`,
    mock: () => mockLiveStatus(trainNo),
    normalize(raw) {
      const payload = readPayload(raw);
      return payload?.liveStatus || payload?.status || payload;
    }
  });

  const scheduleResult = await fetchIrctcData({
    path: `/api/v1/trains/${encodeURIComponent(trainNo)}`,
    mock: () => {
      const mock = mockLiveStatus(trainNo);
      return {
        trainNo: mock.trainNo,
        trainName: mock.trainName,
        trainType: mock.trainType,
        runningDays: mock.runningDays,
        totalDistance: mock.totalDistance,
        originCode: mock.originCode,
        destinationCode: mock.destinationCode,
        stationCodes: mock.stationCodes,
        stations: mock.stations,
        convertedAt: mock.convertedAt,
        dataVersion: mock.dataVersion,
        source: mock.source
      };
    },
    normalize(raw) {
      const payload = readPayload(raw);
      const train = payload?.train || payload;
      return {
        trainNo: String(readValue(train, ["trainNo", "trainNumber"], trainNo)),
        trainName: String(readValue(train, ["trainName", "name"], "Train status")),
        trainType: String(readValue(train, ["trainType", "type"], "")),
        runningDays: readArray(train, ["runningDays"]),
        totalDistance: readNumber(train, ["totalDistance", "distanceKm"]),
        originCode: String(readValue(train, ["originCode", "sourceCode", "fromCode"], "")),
        destinationCode: String(readValue(train, ["destinationCode", "destCode", "toCode"], "")),
        stationCodes: readArray(train, ["stationCodes"]),
        convertedAt: String(readValue(train, ["convertedAt", "updatedAt"], "")),
        dataVersion: readNumber(train, ["dataVersion"]),
        source: String(readValue(train, ["source"], "")),
        cached: readBoolean(train, ["cached"], Boolean(raw?.cached)),
        stations: readArray(train, ["stations", "route", "halts"])
      };
    }
  });
  const scheduleStations = readArray(scheduleResult.data, ["stations"]);
  const liveStations = readArray(liveResult.data, ["stops", "stations", "halts", "upcomingHalts", "route"]);
  const routeStations = scheduleStations.length ? scheduleStations : liveStations;
  const currentStation = String(readValue(liveResult.data, ["currentLocation", "currentStation", "stationName"], "Status unavailable"));
  const currentStationCode = String(readValue(liveResult.data, ["currentStationCode", "stationCode"], ""));
  const currentIdentity = (currentStationCode || currentStation).trim().toLowerCase();
  const normalizedName = (value) => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  const findLiveStop = (station) => {
    const code = String(readValue(station, ["code", "stationCode"], "")).trim().toLowerCase();
    const name = normalizedName(readValue(station, ["name", "stationName"], ""));
    const distance = Number(readValue(station, ["distanceKm", "distance"], NaN));
    return liveStations.find((stop) => {
      const liveCode = String(readValue(stop, ["code", "stationCode"], "")).trim().toLowerCase();
      const liveName = normalizedName(readValue(stop, ["name", "stationName"], ""));
      const liveDistance = Number(readValue(stop, ["distanceKm", "distance"], NaN));
      return (code && liveCode === code) || (name && liveName === name) ||
        (Number.isFinite(distance) && Number.isFinite(liveDistance) && distance === liveDistance);
    });
  };
  const currentIndex = routeStations.findIndex((station) => {
    const code = String(readValue(station, ["code", "stationCode"], "")).trim().toLowerCase();
    const name = String(readValue(station, ["name", "stationName"], "")).trim().toLowerCase();
    return code === currentIdentity || name === currentIdentity;
  });
  const currentFromStatusCandidate = routeStations.findIndex((station) => {
    const stop = findLiveStop(station);
    return readBoolean(stop, ["isCurrent", "current"]) ||
      String(readValue(stop, ["status"], "")).toLowerCase() === "current";
  });
  const currentLocationIsOffRoute = currentIndex < 0 && currentStation !== "Status unavailable";
  let currentFromStatus = currentFromStatusCandidate;
  if (currentFromStatus >= 0 && currentLocationIsOffRoute) {
    const station = routeStations[currentFromStatus];
    const liveStop = findLiveStop(station);
    const arrival = String(readValue(liveStop, ["eta", "arrives", "expectedArrival", "actualArrival"], readValue(station, ["arrival", "sta", "scheduledArrival"], "--:--")));
    const arrivalDayOffset = readNumber(station, ["arrivalDayOffset"], readNumber(station, ["dayOffset"]));
    if (minutesUntilServiceTime(arrival, arrivalDayOffset, startDay, now) > 0) currentFromStatus = -1;
  }
  const nextUpcomingIndex = routeStations.findIndex((station) => {
    const status = String(readValue(findLiveStop(station), ["status"], "")).toLowerCase();
    return status === "upcoming" || status === "scheduled";
  });
  const lastPassedIndex = routeStations.reduce((last, station, index) => {
    const status = String(readValue(findLiveStop(station), ["status"], "")).toLowerCase();
    return status === "passed" || status === "departed" ? index : last;
  }, -1);
  const progressIndex = currentIndex >= 0
    ? currentIndex
    : currentFromStatus >= 0
      ? currentFromStatus
      : nextUpcomingIndex >= 0
        ? nextUpcomingIndex
        : lastPassedIndex;
  const resolvedCurrentCode = currentStationCode || String(readValue(routeStations[currentIndex >= 0 ? currentIndex : currentFromStatus], ["code", "stationCode"], ""));
  const stations = routeStations.map((station, index) => {
    const code = String(readValue(station, ["code", "stationCode"], `ST${index + 1}`));
    const name = String(readValue(station, ["name", "stationName"], "Unknown station"));
    const liveStop = findLiveStop(station);
    const scheduledArrival = String(readValue(station, ["arrival", "sta", "scheduledArrival"], "--:--"));
    const scheduledDeparture = String(readValue(station, ["departure", "std", "scheduledDeparture"], "--:--"));
    const previousStation = routeStations[index - 1];
    const distanceKm = readNumber(station, ["distanceKm", "distance"]);
    const previousDistance = index === 0 ? 0 : readNumber(previousStation, ["distanceKm", "distance"]);
    const stopStatus = String(readValue(liveStop, ["status"], "")).toLowerCase();
    const departure = String(readValue(liveStop, ["etd", "departs", "expectedDeparture", "actualDeparture"], scheduledDeparture));
    const departureInFuture = minutesUntilServiceTime(departure, readNumber(station, ["dayOffset"]), startDay, now) > 0;
    const hasDeparted = !departureInFuture && (stopStatus === "passed" || stopStatus === "departed" ||
      (progressIndex >= 0 && index < progressIndex) ||
      readBoolean(liveStop, ["hasDeparted", "departed"]));
    const isCurrent = currentIndex >= 0
      ? index === currentIndex
      : currentFromStatus >= 0 && index === currentFromStatus;
    return {
      seq: readNumber(station, ["seq", "sequence"], index + 1),
      code,
      name,
      std: String(readValue(station, ["departure", "std", "scheduledDeparture"], "--:--")),
      etd: String(readValue(liveStop, ["etd", "departs", "expectedDeparture", "actualDeparture"], scheduledDeparture)),
      sta: String(readValue(station, ["arrival", "sta", "scheduledArrival"], "--:--")),
      eta: String(readValue(liveStop, ["eta", "arrives", "expectedArrival", "actualArrival"], scheduledArrival)),
      platform: String(readValue(liveStop || station, ["platform", "platformNumber"], "")),
      distanceKm,
      distanceFromPrevious: index === 0 ? 0 : Math.max(0, distanceKm - previousDistance),
      arrivalMin: readNumber(station, ["arrivalMin"]),
      departureMin: readNumber(station, ["departureMin"]),
      dayOffset: readNumber(station, ["dayOffset"]),
      arrivalDayOffset: readNumber(station, ["arrivalDayOffset"], readNumber(station, ["dayOffset"])),
      haltMinutes: readNumber(station, ["haltMinutes"]),
      lat: readNumber(station, ["lat", "latitude"]),
      lng: readNumber(station, ["lng", "longitude"]),
      hasDeparted,
      isCurrent
    };
  });
  const delayMinutes = readNumber(liveResult.data, ["currentDelayMin", "delayMinutes", "delay"]);
  const statusMessage = String(readValue(
    liveResult.data,
    ["currentDelayStr", "statusMessage", "status"],
    delayMinutes === 0 ? "Running on time" : `Running ${delayMinutes} minutes late`
  ));
  const data = {
    trainNo: String(readValue(liveResult.data, ["trainNo", "trainNumber"], trainNo)),
    trainName: String(readValue(liveResult.data, ["trainName", "name"], scheduleResult?.data?.trainName || "Train status")),
    trainType: String(readValue(scheduleResult?.data, ["trainType"], "")),
    runningDays: readArray(scheduleResult?.data, ["runningDays"]),
    totalDistance: readNumber(scheduleResult?.data, ["totalDistance"], stations.at(-1)?.distanceKm || 0),
    originCode: String(readValue(scheduleResult?.data, ["originCode"], stations[0]?.code || "")),
    destinationCode: String(readValue(scheduleResult?.data, ["destinationCode"], stations.at(-1)?.code || "")),
    stationCodes: readArray(scheduleResult?.data, ["stationCodes"]),
    convertedAt: String(readValue(scheduleResult?.data, ["convertedAt"], "")),
    dataVersion: readNumber(scheduleResult?.data, ["dataVersion"]),
    source: String(readValue(scheduleResult?.data, ["source"], "")),
    cached: Boolean(scheduleResult?.data?.cached),
    currentStation,
    currentStationCode: resolvedCurrentCode,
    delayMinutes,
    statusMessage,
    lastUpdated: String(readValue(liveResult.data, ["lastUpdated", "updatedAt"], new Date().toISOString())),
    stations
  };
  const demoReasons = [liveResult.demoReason, scheduleResult?.demoReason].filter(Boolean);
  return jsonResponse({
    success: true,
    isMock: liveResult.isMock || Boolean(scheduleResult?.isMock),
    ...(demoReasons.length ? { demoReason: [...new Set(demoReasons)] } : {}),
    data
  });
}
