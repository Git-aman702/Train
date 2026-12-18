import { getPnrStatus } from "@/features/pnr-status/server";

export async function GET(request) {
  return getPnrStatus(request);
}
