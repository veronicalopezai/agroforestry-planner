import { useQuery } from '@tanstack/react-query';
import { fetchOccurrenceCount } from '@/services/gbifApi';

interface UseGbifOccurrenceResult {
  count: number | null;
  isLoading: boolean;
  isError: boolean;
}

export function useGbifOccurrence(
  scientificName: string,
  lat: number | undefined,
  lon: number | undefined,
): UseGbifOccurrenceResult {
  const enabled = !!lat && !!lon && !!scientificName;

  const { data, isLoading, isError } = useQuery({
    queryKey: ['gbif-occurrence', scientificName, lat, lon],
    queryFn: () => fetchOccurrenceCount(scientificName, lat!, lon!),
    enabled,
    staleTime: 1000 * 60 * 60 * 24, // GBIF data doesn't change daily — cache for 24 h
    retry: 1,
  });

  return {
    count: data?.count ?? null,
    isLoading: enabled && isLoading,
    isError,
  };
}
