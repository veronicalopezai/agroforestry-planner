interface GbifOccurrenceResponse {
  count: number;
}

export interface GbifOccurrenceResult {
  count: number;
}

// GBIF (Global Biodiversity Information Facility) — free, no API key.
// Uses a ±1° bounding box (~110 km at mid-latitudes).
// Returns the number of georeferenced, present-status observations for a species.
export async function fetchOccurrenceCount(
  scientificName: string,
  lat: number,
  lon: number,
): Promise<GbifOccurrenceResult> {
  const latDelta = 1;
  const lonDelta = 1 / Math.cos((lat * Math.PI) / 180);

  const params = new URLSearchParams({
    scientificName,
    'decimalLatitude': `${lat - latDelta},${lat + latDelta}`,
    'decimalLongitude': `${lon - lonDelta},${lon + lonDelta}`,
    hasCoordinate: 'true',
    occurrenceStatus: 'PRESENT',
    limit: '0',
  });

  const response = await fetch(
    `https://api.gbif.org/v1/occurrence/search?${params.toString()}`,
  );
  if (!response.ok) throw new Error(`GBIF returned ${response.status}`);

  const data: GbifOccurrenceResponse = await response.json();
  return { count: data.count };
}
