import { LoaderCircle } from "lucide-react";

const demoReasons = {
  missing_key: "Add IRCTC_API_KEY in .env.local for live data.",
  auth_error: "irctc.dev rejected the key or account access; check the dashboard.",
  plan_error: "The current irctc.dev plan does not allow this endpoint.",
  endpoint_error: "The requested endpoint or railway data was not found.",
  quota: "The irctc.dev request quota may be exhausted.",
  invalid_response: "irctc.dev returned data GatiLoop could not read.",
  upstream_error: "The live data provider is temporarily unavailable."
};

export function DemoBanner({ result }) {
  if (!result?.isMock) return null;
  const reasons = Array.isArray(result.demoReason) ? result.demoReason : [result.demoReason];
  const detail = [...new Set(reasons.filter(Boolean))]
    .map((reason) => demoReasons[reason] || demoReasons.upstream_error)
    .join(" ");
  return (
    <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-amber-700" role="status">
      <span className="font-semibold">Demo Mode</span>
      <span className="text-amber-700/80"> — {detail || demoReasons.upstream_error}</span>
    </div>
  );
}

export function ErrorMessage({ children }) {
  if (!children) return null;
  return <p role="alert" className="mt-3 rounded-lg border border-rose-500/20 bg-rose-500/5 px-3 py-2.5 text-sm text-rose-300">{children}</p>;
}

export function LoadingLabel({ loading, children = "Search" }) {
  return loading
    ? <span className="inline-flex items-center gap-2" role="status"><LoaderCircle size={16} className="animate-spin" aria-hidden="true" /><span>Checking…</span></span>
    : children;
}
