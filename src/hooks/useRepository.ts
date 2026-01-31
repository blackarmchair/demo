import { useMemo } from 'react';
import { createLocalStorageRepository } from '@/data/localStorage';
import type { Repository } from '@/data/repository';

/**
 * Returns a stable repository instance.
 * In the future this could read from context to support swapping implementations.
 */
export function useRepository(): Repository {
  return useMemo(() => createLocalStorageRepository(), []);
}
