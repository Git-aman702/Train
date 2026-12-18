import { getLiveStatus } from "@/features/live-status/server";

export async function GET(request) {
  return getLiveStatus(request);
}
