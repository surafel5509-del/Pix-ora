import { NextResponse } from "next/server";
import { providerStatuses } from "@/lib/media";
import { TRENDING_KEYWORDS } from "@/lib/utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Provider connection status + trending/recent suggestion terms. */
export async function GET() {
  return NextResponse.json({
    providers: providerStatuses(),
    trending: TRENDING_KEYWORDS,
  });
}
