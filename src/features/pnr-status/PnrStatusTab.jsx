"use client";

import { useState } from "react";
import { CheckCircle2, CircleHelp, Search, ShieldCheck, TicketCheck } from "lucide-react";
import { DemoBanner, ErrorMessage, LoadingLabel } from "@/components/ApiFeedback";
import useRailRequest from "@/lib/useRailRequest";

function statusStyle(status) {
  const value = status.toUpperCase();
  if (value.includes("CNF") || value.includes("CONF")) return "border-emerald-500/20 bg-emerald-500/10 text-emerald-300";
  if (value.includes("RAC")) return "border-amber-500/20 bg-amber-500/10 text-amber-300";
  if (value.includes("WL") || value.includes("WAIT")) return "border-rose-500/20 bg-rose-500/10 text-rose-300";
  return "border-slate-700 bg-slate-800 text-slate-300";
}

function stationCode(station) {
  return typeof station === "string" ? station : station?.code || "—";
}

function stationTime(station) {
  return typeof station === "object" && station ? station.time : "";
}

export default function PnrStatusTab() {
  const [pnr, setPnr] = useState("");
  const { result, loading, error, run } = useRailRequest();

  async function submit(event) {
    event.preventDefault();
    if (!/^\d{10}$/.test(pnr)) return;
    await run(`/api/pnr-status?${new URLSearchParams({ pnr })}`);
  }

  return (
    <div>
      <section className="rp-card mb-6 p-5 sm:p-7">
        <div className="mb-5">
          <div className="mb-2 flex items-center gap-2 text-brand-300"><TicketCheck size={18} /><span className="text-xs font-semibold uppercase tracking-[0.16em]">Booking enquiry</span></div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Check your PNR status</h1>
          <p className="mt-2 text-sm text-slate-400">See passenger booking status and journey details.</p>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="pnr-number">10-digit PNR number</label>
          <input
            id="pnr-number"
            className="rp-input flex-1 font-mono tracking-widest"
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            pattern="[0-9]{10}"
            placeholder="Enter 10-digit PNR"
            value={pnr}
            onChange={(event) => setPnr(event.target.value.replace(/\D/g, ""))}
            required
          />
          <button className="rp-button" disabled={loading} aria-busy={loading}>
            {loading ? <LoadingLabel loading={loading} /> : <><Search size={17} /><LoadingLabel loading={false} /></>}
          </button>
        </form>
        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-emerald-500" /> Your PNR isn&apos;t saved in recent searches or browser storage.</p>
        <ErrorMessage>{error}</ErrorMessage>
      </section>

      {result && (
        <section>
          <DemoBanner result={result} />
          <div className="rp-card p-5 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-5">
              <div>
                <p className="font-mono text-xs text-slate-500">PNR {result.data.pnr}</p>
                <h2 className="mt-1 text-xl font-bold text-white">{result.data.trainName}</h2>
                <p className="mt-1 text-sm text-slate-400">{result.data.trainNo} <span className="mx-1.5 text-slate-600">·</span> {result.data.classType}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${result.data.chartPrepared ? "bg-slate-700 text-slate-200" : "bg-brand-500/10 text-brand-300"}`}>
                {result.data.chartPrepared ? <CheckCircle2 size={13} /> : <CircleHelp size={13} />}
                Chart {result.data.chartPrepared ? "prepared" : "not prepared"}
              </span>
            </div>
            <div className="grid gap-4 py-5 text-sm sm:grid-cols-4">
              <div><p className="text-xs text-slate-500">Journey date</p><p className="mt-1 text-slate-200">{result.data.doj || "Not available"}</p></div>
              <div>
                <p className="text-xs text-slate-500">From</p>
                <p className="mt-1 font-medium text-slate-200">{stationCode(result.data.from)}</p>
                {stationTime(result.data.from) && <p className="mt-0.5 text-xs text-slate-400">{stationTime(result.data.from)}</p>}
              </div>
              <div>
                <p className="text-xs text-slate-500">To</p>
                <p className="mt-1 font-medium text-slate-200">{stationCode(result.data.to)}</p>
                {stationTime(result.data.to) && <p className="mt-0.5 text-xs text-slate-400">{stationTime(result.data.to)}</p>}
              </div>
              <div><p className="text-xs text-slate-500">Boarding point</p><p className="mt-1 text-slate-200">{result.data.boardingPoint}</p></div>
            </div>
            <h3 className="mb-3 text-sm font-semibold text-slate-200">Passenger status</h3>
            <div className="space-y-2">
              {result.data.passengers.length ? result.data.passengers.map((passenger) => (
                <div key={passenger.number} className="grid grid-cols-[40px_1fr_1fr] items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/60 p-3 text-xs sm:text-sm">
                  <span className="text-slate-500">#{passenger.number}</span>
                  <div><p className="mb-1 text-[10px] uppercase tracking-wide text-slate-500">Booked</p><span className={`inline-flex rounded-md border px-2 py-1 font-medium ${statusStyle(passenger.bookingStatus)}`}>{passenger.bookingStatus}</span></div>
                  <div><p className="mb-1 text-[10px] uppercase tracking-wide text-slate-500">Current</p><span className={`inline-flex rounded-md border px-2 py-1 font-medium ${statusStyle(passenger.currentStatus)}`}>{passenger.currentStatus}</span></div>
                </div>
              )) : <p className="rounded-lg bg-slate-950 p-4 text-sm text-slate-400">Passenger details were not provided.</p>}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
