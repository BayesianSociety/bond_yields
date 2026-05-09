import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { runIngestion, isSourceKey } from "@/source/ingestion/run-ingestion";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ingestionRequestSchema = z
  .object({
    mode: z.enum(["latest", "backfill"]).default("latest"),
    sourceKey: z.string().optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()
  })
  .superRefine((value, context) => {
    if (value.sourceKey && !isSourceKey(value.sourceKey)) {
      context.addIssue({
        code: "custom",
        path: ["sourceKey"],
        message: "Unknown source key."
      });
    }

    if (value.mode === "backfill" && (!value.startDate || !value.endDate)) {
      context.addIssue({
        code: "custom",
        message: "Backfill mode requires startDate and endDate."
      });
    }
  });

export async function POST(request: NextRequest) {
  const expectedSecret = process.env.INGESTION_SECRET;
  const providedSecret = request.headers.get("x-ingestion-secret");

  if (!expectedSecret || providedSecret !== expectedSecret) {
    return NextResponse.json({ error: "Unauthorized ingestion request." }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const parsed = ingestionRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const sourceKey =
    parsed.data.sourceKey && isSourceKey(parsed.data.sourceKey) ? parsed.data.sourceKey : undefined;

  const result = await runIngestion({
    mode: parsed.data.mode,
    sourceKey,
    startDate: parsed.data.startDate,
    endDate: parsed.data.endDate
  });

  return NextResponse.json(result);
}
