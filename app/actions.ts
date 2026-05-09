"use server";

import { revalidatePath } from "next/cache";

import { runIngestion } from "@/source/ingestion/run-ingestion";

export async function refreshOfficialData() {
  await runIngestion({ mode: "latest", sourceKey: "bank-of-canada" });
  revalidatePath("/");
}
