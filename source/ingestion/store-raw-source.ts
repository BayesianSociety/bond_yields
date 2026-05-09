import "server-only";

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";

import type { SourceKey } from "@/source/types/source";

export function checksumSha256(body: Buffer | string) {
  return createHash("sha256").update(body).digest("hex");
}

export function storeRawSource(values: {
  sourceKey: SourceKey;
  sourceRunId: number;
  retrievedAtUtc: string;
  body: Buffer;
  extension: string;
}) {
  const directory = path.join(process.cwd(), "data", "raw-sources", values.sourceKey);
  if (!existsSync(directory)) {
    mkdirSync(directory, { recursive: true });
  }

  const safeTimestamp = values.retrievedAtUtc.replace(/[:.]/g, "-");
  const filePath = path.join(
    directory,
    `${safeTimestamp}-run-${values.sourceRunId}.${values.extension}`
  );
  writeFileSync(filePath, values.body);
  return filePath;
}
