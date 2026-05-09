import { NextResponse } from "next/server";

import { getDatabase } from "@/source/database/connection";
import { getAllSourceHealth } from "@/source/database/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ data: getAllSourceHealth(getDatabase()) });
}
