"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  Check, ChevronDown, MapPin, Milestone, Route, Search
} from "lucide-react";
import RecentSearches from "@/components/RecentSearches";
import { DemoBanner, ErrorMessage, LoadingLabel } from "@/components/ApiFeedback";
import useRailRequest from "@/lib/useRailRequest";
import { minutesFromTime, minutesUntilServiceTime } from "./time";

const statusHighlights = [
  { label: "Current station", detail: "Latest location", icon: MapPin },
  { label: "Next stop", detail: "Expected arrival", icon: Milestone },
  { label: "Route progress", detail: "Passed & upcoming", icon: Route }
];

function subscribeToClock(listener) {
  const interval = window.setInterval(listener, 60_000);
  return () => window.clearInterval(interval);
}

function getClockSnapshot() {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function getServerClockSnapshot() {
  return 0;
}

function formatDuration(minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) return "Not available";
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours ? `${hours}h` : ""}${hours && remainder ? " " : ""}${remainder ? `${remainder}m` : hours ? "" : "0m"}`;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : date.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export default function LiveStatusTab({
  onSearch,
  initialSearch,
  recentSearches = [],
  onSelectRecent,
  onClearRecents
}) {
  const [trainNo, setTrainNo] = useState(initialSearch?.value?.trainNo || "");
  const [startDay, setStartDay] = useState(initialSearch?.value?.startDay || "0");
  const [routeFilter, setRouteFilter] = useState("all");
  const [stationQuery, setStationQuery] = useState("");
  const [expandedStation, setExpandedStation] = useState("");
  const [journeyDetailsOpen, setJourneyDetailsOpen] = useState(false);
  const clock = useSyncExternalStore(subscribeToClock, getClockSnapshot, getServerClockSnapshot);
  const { result, loading, error, run } = useRailRequest();
  const data = result?.data;
  const origin = data?.stations?.[0];
  const originDeparture = origin?.etd && origin.etd !== "--:--" ? origin.etd : origin?.std;
  const departureMinutesLeft = minutesUntilServiceTime(originDeparture, origin?.dayOffset, startDay, clock);
  const journeyNotStarted = departureMinutesLeft !== null && departureMinutesLeft > 0;

  useEffect(() => {
    if (initialSearch?.value?.trainNo) {
      run(`/api/live-status?${new URLSearchParams({ trainNo: initialSearch.value.trainNo, startDay: initialSearch.value.startDay || "0" })}`);
    }
  }, [initialSearch, run]);

  async function submit(event) {
    event.preventDefault();
    const number = trainNo.trim();
    if (!/^\d{1,6}$/.test(number)) return;
    onSearch({ type: "live", label: `Train ${number}`, value: { trainNo: number, startDay } });
    await run(`/api/live-status?${new URLSearchParams({ trainNo: number, startDay })}`);
  }

  const journey = useMemo(() => {
    if (!data?.stations?.length) return null;
    const stations = data.stations;
    const first = stations[0];
    const last = stations.at(-1);
    const firstMinutes = minutesFromTime(first.std) ?? first.departureMin;
    const lastMinutes = minutesFromTime(last.sta) ?? last.arrivalMin;
    let duration = null;
    if (Number.isFinite(firstMinutes) && Number.isFinite(lastMinutes)) {
      duration = lastMinutes >= firstMinutes
        ? lastMinutes - firstMinutes
        : lastMinutes + 1440 - firstMinutes;
    }
    const haltMinutes = stations.reduce((sum, station) => sum + (station.haltMinutes || 0), 0);
    const movingMinutes = Math.max(1, (duration || 0) - haltMinutes);
    const totalDistance = data.totalDistance || last.distanceKm || 0;
    const longestRun = stations.slice(1).reduce((best, station) => {
      const distance = station.distanceFromPrevious || 0;
      return distance > best.distance ? { station, distance } : best;
    }, { station: null, distance: 0 });
    const biggestHalt = stations.reduce((best, station) =>
      (station.haltMinutes || 0) > (best.haltMinutes || 0) ? station : best,
    stations[0]);
    return {
      duration,
      averageSpeed: duration ? Math.round(totalDistance / (movingMinutes / 60)) : 0,
      longestRun,
      biggestHalt,
      totalDistance
    };
  }, [data]);

  const filteredStations = useMemo(() => {
    if (!data?.stations) return [];
    const query = stationQuery.trim().toLowerCase();
    return data.stations.filter((station, index) => {
      const matchesQuery = !query || station.name.toLowerCase().includes(query) || station.code.toLowerCase().includes(query);
      let matchesFilter = true;
      if (journeyNotStarted) {
        matchesFilter = routeFilter !== "passed";
      } else if (routeFilter === "major") {
        matchesFilter = index === 0 || index === data.stations.length - 1 || (station.haltMinutes || 0) >= 3;
      } else if (routeFilter === "remaining") {
        matchesFilter = !station.hasDeparted;
      } else if (routeFilter === "passed") {
        matchesFilter = station.hasDeparted && !station.isCurrent;
      } else if (routeFilter === "halts") {
        matchesFilter = (station.haltMinutes || 0) > 0;
      }
      return matchesQuery && matchesFilter;
    });
  }, [data, journeyNotStarted, routeFilter, stationQuery]);

  const nextStop = useMemo(() => {
    if (!data?.stations?.length) return null;
    if (journeyNotStarted) return data.stations[0];
    const normalize = (value) => String(value || "").trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    const currentCode = normalize(data.currentStationCode);
    const currentName = normalize(data.currentStation);
    const currentIndex = data.stations.findIndex((station) => {
      return (currentCode && normalize(station.code) === currentCode) ||
        (currentName && normalize(station.code) === currentName) ||
        (currentName && normalize(station.name) === currentName);
    });
    const candidates = currentIndex >= 0 ? data.stations.slice(currentIndex + 1) : data.stations;
    return candidates.find((station) => !station.hasDeparted) || candidates[0] || null;
  }, [data, journeyNotStarted]);

  const nextStopTime = journeyNotStarted
    ? originDeparture
    : nextStop?.eta && nextStop.eta !== "--:--" ? nextStop.eta : nextStop?.sta;
  const nextStopDayOffset = journeyNotStarted
    ? origin?.dayOffset
    : nextStop?.arrivalDayOffset ?? nextStop?.dayOffset;
  const nextStopMinutes = nextStop
    ? minutesUntilServiceTime(nextStopTime, nextStopDayOffset, startDay, clock)
    : null;
  const currentIndex = data?.stations?.findIndex((station) => station.isCurrent) ?? -1;
  const lastDepartedIndex = data?.stations?.reduce(
    (last, station, index) => station.hasDeparted ? index : last,
    -1
  ) ?? -1;
  const progressIndex = currentIndex >= 0 ? currentIndex : lastDepartedIndex;
  const progress = data?.stations?.length
    ? journeyNotStarted ? 0 : progressIndex >= 0 ? ((progressIndex + 1) / data.stations.length) * 100 : 0
    : 0;

  const mapPoints = useMemo(() => {
    if (!data?.stations?.length) return [];
    const coordinates = data.stations.filter((station) => station.lat && station.lng);
    if (coordinates.length < 2) return [];
    const lats = coordinates.map((station) => station.lat);
    const lngs = coordinates.map((station) => station.lng);
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);
    const latRange = maxLat - minLat || 1;
    const lngRange = maxLng - minLng || 1;
    return coordinates.map((station) => ({
      ...station,
      x: 26 + ((station.lng - minLng) / lngRange) * 308,
      y: 194 - ((station.lat - minLat) / latRange) * 168
    }));
  }, [data]);

  return (
    <div className={result ? "" : "mx-auto w-full max-w-2xl"}>
      {!result && (
        <div className="mb-4">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-700">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" aria-hidden="true" />
            Train running status
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-100 sm:text-4xl">Where&apos;s your train?</h1>
          <p className="mt-1.5 text-sm leading-5 text-slate-500">See its current station, next stop, and route progress.</p>
        </div>
      )}
      {result && <h1 className="sr-only">Live status for {data?.trainName || trainNo}</h1>}
      <section className="rp-card mx-auto mb-6 w-full p-4 sm:p-6">
        <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-500" htmlFor="live-train-number">Train number</label>
            <input id="live-train-number" className="rp-input text-lg tracking-wide" inputMode="numeric" maxLength={6} pattern="[0-9]{1,6}" placeholder="e.g. 12001" value={trainNo} onChange={(event) => setTrainNo(event.target.value.replace(/\D/g, ""))} required />
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:flex">
            <div className="min-w-0">
              <label className="mb-1.5 block text-xs font-medium text-slate-500" htmlFor="start-day">Journey began</label>
              <select id="start-day" className="rp-input px-3 text-sm sm:w-32" value={startDay} onChange={(event) => setStartDay(event.target.value)}>
                <option value="0">Today</option><option value="1">Yesterday</option><option value="2">2 days ago</option>
                <option value="3">3 days ago</option><option value="4">4 days ago</option><option value="5">5 days ago</option>
              </select>
            </div>
            <button className="rp-button min-w-32 whitespace-nowrap px-4" disabled={loading} aria-busy={loading}>
              {loading ? <LoadingLabel loading={loading} /> : <><Search size={17} /><LoadingLabel loading={false} /></>}
            </button>
          </div>
        </form>
        <p className="mt-2 text-xs text-slate-500">Choose the day the train left its origin.</p>
        <ErrorMessage>{error}</ErrorMessage>
      </section>

      {!result && recentSearches.length > 0 && (
        <RecentSearches items={recentSearches} onSelect={onSelectRecent} onClear={onClearRecents} />
      )}
      {!result && recentSearches.length === 0 && (
        <section aria-label="What live status shows" className="mx-auto mt-4 w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900/40 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">Live status includes</p>
          <div className="mt-3 grid grid-cols-3 gap-3">
            {statusHighlights.map(({ label, detail, icon: Icon }) => (
              <div key={label} className="flex flex-col items-center gap-1.5 text-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/10 text-brand-700">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <span className="text-[11px] font-medium leading-tight text-slate-200 sm:text-xs">{label}</span>
                <span className="text-[10px] leading-tight text-slate-500">{detail}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {result && data && (
        <section>
          <div className="rp-card mb-3 flex flex-wrap items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-semibold text-brand-700">{data.trainNo}</span>
                {data.trainType && <span className="text-[10px] uppercase tracking-wide text-slate-500">{data.trainType}</span>}
                {result.isMock && <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-700">Demo data</span>}
              </div>
              <h2 className="mt-0.5 truncate text-base font-semibold text-slate-200">{data.trainName}</h2>
            </div>
            <div className="text-right">
              <p className={`text-sm font-semibold ${data.delayMinutes > 15 ? "text-amber-700" : "text-emerald-700"}`}>
                {journeyNotStarted ? "Not started" : data.delayMinutes === 0 ? "On time" : `${data.delayMinutes} min late`}
              </p>
              <p className="mt-0.5 max-w-44 truncate text-xs text-slate-500">
                {journeyNotStarted
                  ? `Starts from ${origin.name}`
                  : `${data.currentStation}${data.currentStationCode ? ` · ${data.currentStationCode}` : ""}`}
              </p>
            </div>
          </div>

          <div className="rp-card mb-4 p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-slate-200">Route</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {data.originCode || data.stations[0]?.code} to {data.destinationCode || data.stations.at(-1)?.code}
                  <span className="mx-1.5">·</span>{data.stations.length} stations
                </p>
              </div>
              <p className="text-xs text-slate-500">Updated {formatDate(data.lastUpdated)}</p>
            </div>

            <div className="mb-4 h-1 overflow-hidden rounded-full bg-slate-800">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
            </div>

            {nextStop && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-brand-500/20 bg-brand-500/5 px-3 py-3 sm:px-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">{journeyNotStarted ? "Journey not started" : "Next stop"}</p>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-200">{nextStop.name} <span className="font-mono text-xs font-normal text-slate-500">{nextStop.code}</span></p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {journeyNotStarted ? `Scheduled departure ${nextStopTime}` : `Expected arrival ${nextStopTime}`}
                  </p>
                </div>
                <p className="shrink-0 text-right text-sm font-semibold text-brand-700">
                  {nextStopMinutes === null
                    ? "Time unavailable"
                    : nextStopMinutes > 0
                      ? `${journeyNotStarted ? "Starts in" : "About"} ${formatDuration(nextStopMinutes)}`
                      : "Due now"}
                </p>
              </div>
            )}

            <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
              {[["all", "All"], ["major", "Major"], ["remaining", "Next"], ["passed", "Passed"], ["halts", "Stops"]].map(([value, label]) => (
                <button key={value} type="button" onClick={() => setRouteFilter(value)} className={`min-h-10 shrink-0 rounded-lg px-3 text-xs font-medium ${routeFilter === value ? "bg-brand-500 text-brand-ink" : "border border-slate-700 text-slate-500 hover:text-slate-200"}`}>{label}</button>
              ))}
            </div>

            {routeFilter === "all" && (
              <>
                <label className="sr-only" htmlFor="station-search">Search route stations</label>
                <div className="relative mb-4">
                  <Search size={15} className="absolute left-3.5 top-3.5 text-slate-500" />
                  <input id="station-search" className="rp-input min-h-11 py-2.5 pl-10 text-sm" placeholder="Find a station" value={stationQuery} onChange={(event) => setStationQuery(event.target.value)} />
                </div>
              </>
            )}

            <div className="space-y-3">
              {filteredStations.map((station) => {
                const originalIndex = data.stations.findIndex((item) => item.code === station.code);
                const isCurrent = !journeyNotStarted && station.isCurrent;
                const passed = !journeyNotStarted && station.hasDeparted && !isCurrent;
                const expanded = expandedStation === station.code;
                const scheduledArrival = station.sta !== "--:--" ? station.sta : "";
                const scheduledDeparture = station.std !== "--:--" ? station.std : "";
                const expectedArrival = station.eta !== scheduledArrival && station.eta !== "--:--" ? station.eta : "";
                const expectedDeparture = station.etd !== scheduledDeparture && station.etd !== "--:--" ? station.etd : "";

                return (
                  <div key={`${station.code}-${station.seq}`} className="relative grid grid-cols-[22px_1fr] gap-3">
                    <div className="relative flex justify-center">
                      {originalIndex < data.stations.length - 1 && <span className={`absolute top-6 h-[calc(100%+0.75rem)] w-px ${passed ? "bg-emerald-500/50" : "bg-slate-700"}`} />}
                      <span className={`relative z-10 mt-1 flex h-5 w-5 items-center justify-center rounded-full border ${isCurrent ? "border-emerald-500 bg-emerald-500/15" : passed ? "border-emerald-500/50 bg-emerald-500/10" : "border-slate-700 bg-slate-900"}`}>
                        {isCurrent ? <span className="h-2 w-2 rounded-full bg-emerald-500" /> : passed ? <Check size={12} className="text-emerald-700" /> : <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />}
                      </span>
                    </div>
                    <div className={`min-w-0 rounded-xl border p-3 ${isCurrent ? "border-emerald-500/30 bg-emerald-500/5" : "border-slate-800 bg-slate-950/30"} ${passed ? "opacity-75" : ""}`}>
                      <button type="button" onClick={() => setExpandedStation(expanded ? "" : station.code)} aria-expanded={expanded} className="flex min-h-10 w-full items-start justify-between gap-3 text-left">
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <span className="font-medium text-slate-200">{station.name}</span>
                            <span className="font-mono text-[11px] text-slate-500">{station.code}</span>
                            {isCurrent && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-700">Train here</span>}
                            {journeyNotStarted && originalIndex === 0 && <span className="rounded-full bg-brand-500/10 px-2 py-0.5 text-[10px] font-medium text-brand-700">Origin</span>}
                            {station.dayOffset > 0 && <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] text-violet-700">Day {station.dayOffset + 1}</span>}
                          </span>
                          <span className="mt-1 block text-xs text-slate-500">{station.distanceKm} km from start</span>
                        </span>
                        <ChevronDown size={16} className={`mt-1 shrink-0 text-slate-500 transition ${expanded ? "rotate-180" : ""}`} />
                      </button>

                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <div className="rounded-lg bg-slate-900 px-3 py-2">
                          <p className="text-[11px] text-slate-500">Arrival</p>
                          <p className="mt-0.5 font-mono text-sm font-medium text-slate-200">{scheduledArrival || "—"}</p>
                          {expectedArrival && <p className="mt-1 text-[11px] text-amber-700">Expected {expectedArrival}</p>}
                        </div>
                        <div className="rounded-lg bg-slate-900 px-3 py-2">
                          <p className="text-[11px] text-slate-500">Departure</p>
                          <p className="mt-0.5 font-mono text-sm font-medium text-slate-200">{scheduledDeparture || "—"}</p>
                          {expectedDeparture && <p className="mt-1 text-[11px] text-amber-700">Expected {expectedDeparture}</p>}
                        </div>
                      </div>

                      {expanded && (
                        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-800 pt-3 text-xs text-slate-500">
                          <span>{station.distanceFromPrevious || 0} km from previous station</span>
                          {station.haltMinutes > 0 && <span>Stop: {station.haltMinutes} min</span>}
                          {station.platform && <span>{station.platform}</span>}
                          {station.lat && <span>{station.lat.toFixed(4)}, {station.lng.toFixed(4)}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {!filteredStations.length && <p className="rounded-xl border border-slate-800 bg-slate-950/40 p-5 text-center text-sm text-slate-500">No stations match this view.</p>}
            </div>
          </div>

          <button type="button" onClick={() => setJourneyDetailsOpen(!journeyDetailsOpen)} aria-expanded={journeyDetailsOpen} className="rp-secondary-button w-full justify-between px-4 text-sm">
            <span>Journey details</span>
            <ChevronDown size={16} className={`transition ${journeyDetailsOpen ? "rotate-180" : ""}`} />
          </button>

          {journeyDetailsOpen && (
            <div className="mt-3 space-y-3">
              <DemoBanner result={result} />
              {journey && (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <div className="rp-card p-3"><p className="text-xs text-slate-500">Journey time</p><p className="mt-1 text-sm font-semibold text-slate-200">{formatDuration(journey.duration)}</p></div>
                    <div className="rp-card p-3"><p className="text-xs text-slate-500">Total distance</p><p className="mt-1 text-sm font-semibold text-slate-200">{journey.totalDistance} km</p></div>
                    <div className="rp-card p-3"><p className="text-xs text-slate-500">Average speed</p><p className="mt-1 text-sm font-semibold text-slate-200">{journey.averageSpeed || "—"} km/h</p></div>
                    <div className="rp-card p-3"><p className="text-xs text-slate-500">Runs on</p><p className="mt-1 text-sm font-semibold text-slate-200">{data.runningDays?.length === 7 ? "Every day" : data.runningDays?.join(", ") || "Not available"}</p></div>
                  </div>
                  <div className="rp-card grid gap-3 p-4 sm:grid-cols-2">
                    <p className="text-sm text-slate-500">Longest run: <span className="font-medium text-slate-200">{journey.longestRun.station?.name || "Not available"} · {journey.longestRun.distance} km</span></p>
                    <p className="text-sm text-slate-500">Longest stop: <span className="font-medium text-slate-200">{journey.biggestHalt?.name || "Not available"} · {journey.biggestHalt?.haltMinutes || 0} min</span></p>
                  </div>
                  {mapPoints.length > 1 && (
                    <div className="rp-card overflow-hidden p-4">
                      <h3 className="mb-2 text-sm font-semibold text-slate-200">Route map</h3>
                      <svg viewBox="0 0 360 220" role="img" aria-label="Train route map" className="h-40 w-full">
                        <rect width="360" height="220" rx="12" fill="rgb(var(--rp-surface-secondary))" />
                        {[55, 110, 165].map((y) => <line key={y} x1="20" x2="340" y1={y} y2={y} stroke="rgb(var(--rp-border))" strokeWidth="1" />)}
                        {[90, 180, 270].map((x) => <line key={x} x1={x} x2={x} y1="20" y2="200" stroke="rgb(var(--rp-border))" strokeWidth="1" />)}
                        <polyline points={mapPoints.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke="rgb(var(--rp-brand))" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                        {mapPoints.map((point) => (
                          <g key={point.code}>
                            <circle cx={point.x} cy={point.y} r={point.isCurrent ? 7 : 4} fill={point.isCurrent ? "rgb(var(--rp-green))" : point.hasDeparted ? "rgb(var(--rp-brand))" : "rgb(var(--rp-text-secondary))"} stroke="rgb(var(--rp-bg))" strokeWidth="2" />
                            {(point.seq === 1 || point.seq === data.stations.length || point.isCurrent) && <text x={point.x + (point.x > 300 ? -8 : 8)} y={point.y - 8} textAnchor={point.x > 300 ? "end" : "start"} fill="rgb(var(--rp-text-secondary))" fontSize="9" fontWeight="700">{point.code}</text>}
                          </g>
                        ))}
                      </svg>
                    </div>
                  )}
                  {(data.convertedAt || data.source || data.cached) && (
                    <p className="px-1 text-xs text-slate-500">
                      Schedule {data.source ? `from ${data.source}` : ""}{data.convertedAt ? ` · Updated ${formatDate(data.convertedAt)}` : ""}{data.cached ? " · Cached" : ""}
                    </p>
                  )}
                </>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
