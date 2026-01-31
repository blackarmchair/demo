import { useState, useCallback } from 'react';
import type { DomainEvent } from '@/domain/types';
import { useRepository } from './useRepository';

interface UseEventsResult {
  events: DomainEvent[];
  loading: boolean;
  refresh: () => void;
}

export function useEntityEvents(entityId: string): UseEventsResult {
  const repo = useRepository();
  const [events, setEvents] = useState<DomainEvent[]>(() => repo.getEventsByEntity(entityId));
  const [loading] = useState(false);

  const refresh = useCallback(() => {
    setEvents(repo.getEventsByEntity(entityId));
  }, [repo, entityId]);

  return { events, loading, refresh };
}

export function useRecentEvents(limit: number): UseEventsResult {
  const repo = useRepository();
  const [events, setEvents] = useState<DomainEvent[]>(() => repo.getRecentEvents(limit));
  const [loading] = useState(false);

  const refresh = useCallback(() => {
    setEvents(repo.getRecentEvents(limit));
  }, [repo, limit]);

  return { events, loading, refresh };
}
