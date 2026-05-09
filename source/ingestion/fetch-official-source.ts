import "server-only";

import type { SourceRegistryEntry } from "@/source/types/source";
import { assertAllowedOfficialUrl } from "@/source/validation/validate-source-contract";

export type OfficialFetchResult = {
  url: string;
  contentType: string | null;
  body: Buffer;
};

export async function fetchOfficialSource(entry: SourceRegistryEntry, url: string) {
  assertAllowedOfficialUrl(entry, url);

  const response = await fetch(url, {
    headers: {
      accept: "application/json,text/plain,*/*",
      "user-agent": "official-government-bond-yields/0.1"
    },
    cache: "no-store"
  });

  if (!response.ok) {
    throw new Error(`Official source request failed with status ${response.status}.`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return {
    url,
    contentType: response.headers.get("content-type"),
    body: Buffer.from(arrayBuffer)
  } satisfies OfficialFetchResult;
}
