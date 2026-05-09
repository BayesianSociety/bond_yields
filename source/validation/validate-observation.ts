import "server-only";

import type { NormalizedObservation } from "@/source/types/observation";

const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export function validateObservation(observation: NormalizedObservation) {
  if (!datePattern.test(observation.observationDate)) {
    throw new Error(`Invalid observation date: ${observation.observationDate}`);
  }

  if (observation.valuePercentPerYear !== null && !Number.isFinite(observation.valuePercentPerYear)) {
    throw new Error(`Invalid numeric yield for ${observation.maturityLabel}`);
  }

  if (!observation.unit) {
    throw new Error(`Missing unit for ${observation.maturityLabel}`);
  }
}
