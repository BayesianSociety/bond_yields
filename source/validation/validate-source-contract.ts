import "server-only";

import type { SourceRegistryEntry } from "@/source/types/source";

export function assertAllowedOfficialUrl(entry: SourceRegistryEntry, url: string) {
  const parsed = new URL(url);
  if (!entry.allowedHostNames.includes(parsed.hostname)) {
    throw new Error(
      `Rejected non official host name "${parsed.hostname}" for source "${entry.sourceKey}".`
    );
  }
}
