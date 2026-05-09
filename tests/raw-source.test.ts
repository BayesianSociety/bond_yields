import { describe, expect, it } from "vitest";

import { checksumSha256 } from "@/source/ingestion/store-raw-source";

describe("raw source evidence", () => {
  it("creates deterministic Secure Hash Algorithm 256 checksums", () => {
    expect(checksumSha256("official-source-body")).toBe(checksumSha256("official-source-body"));
    expect(checksumSha256("official-source-body")).not.toBe(checksumSha256("changed-body"));
  });
});
