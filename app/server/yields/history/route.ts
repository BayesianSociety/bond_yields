import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { getDatabase } from "@/source/database/connection";
import { getHistory } from "@/source/database/queries";
import { isSourceKey } from "@/source/ingestion/run-ingestion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const querySchema = z
  .object({
    sourceKey: z.string(),
    maturityLabel: z.string().min(1),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
  })
  .superRefine((value, context) => {
    if (!isSourceKey(value.sourceKey)) {
      context.addIssue({
        code: "custom",
        path: ["sourceKey"],
        message: "Unknown source key."
      });
    }
  });

export function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  return NextResponse.json({
    data: getHistory(getDatabase(), parsed.data)
  });
}
