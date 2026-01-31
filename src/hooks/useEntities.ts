import { useState, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { Entity, CreateEntityInput, UpdateEntityInput, EntityState } from '@/domain/types';
import { validateCreateEntity, validateUpdateEntity } from '@/domain/validation';
import { validateEntityTransition } from '@/domain/transitions';
import {
  entityCreatedEvent,
  entityUpdatedEvent,
  entityStateChangedEvent,
} from '@/domain/events';
import type { ValidationError } from '@/domain/validation';
import { useRepository } from './useRepository';

interface UseEntitiesResult {
  entities: Entity[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
  createEntity: (input: CreateEntityInput) => { entity?: Entity; errors?: ValidationError[] };
  updateEntity: (id: string, input: UpdateEntityInput) => { entity?: Entity; errors?: ValidationError[] };
  transitionEntity: (id: string, newState: EntityState) => { entity?: Entity; error?: string };
}

export function useEntities(): UseEntitiesResult {
  const repo = useRepository();
  const [entities, setEntities] = useState<Entity[]>(() => repo.getEntities());
  const [loading] = useState(false);
  const [error] = useState<string | null>(null);

  const refresh = useCallback(() => {
    setEntities(repo.getEntities());
  }, [repo]);

  const create = useCallback(
    (input: CreateEntityInput): { entity?: Entity; errors?: ValidationError[] } => {
      const errors = validateCreateEntity(input);
      if (errors.length > 0) {
        return { errors };
      }
      const entity = repo.createEntity(input);
      repo.addEvent(entityCreatedEvent(uuidv4(), entity.id, entity.title));
      setEntities(repo.getEntities());
      return { entity };
    },
    [repo],
  );

  const update = useCallback(
    (id: string, input: UpdateEntityInput): { entity?: Entity; errors?: ValidationError[] } => {
      const errors = validateUpdateEntity(input);
      if (errors.length > 0) {
        return { errors };
      }
      try {
        const entity = repo.updateEntity(id, input);
        const changedFields = Object.keys(input).filter(
          (k) => input[k as keyof UpdateEntityInput] !== undefined,
        );
        repo.addEvent(entityUpdatedEvent(uuidv4(), entity.id, changedFields));
        setEntities(repo.getEntities());
        return { entity };
      } catch (err) {
        return { errors: [{ field: 'id', message: err instanceof Error ? err.message : 'Update failed' }] };
      }
    },
    [repo],
  );

  const transition = useCallback(
    (id: string, newState: EntityState): { entity?: Entity; error?: string } => {
      const entity = repo.getEntity(id);
      if (!entity) {
        return { error: `Entity not found: ${id}` };
      }
      const reviews = repo.getReviewsByEntity(id);
      const validationError = validateEntityTransition(entity.state, newState, reviews);
      if (validationError) {
        return { error: validationError };
      }
      const previousState = entity.state;
      const updated = repo.transitionEntity(id, newState);
      repo.addEvent(entityStateChangedEvent(uuidv4(), id, previousState, newState));
      setEntities(repo.getEntities());
      return { entity: updated };
    },
    [repo],
  );

  return {
    entities,
    loading,
    error,
    refresh,
    createEntity: create,
    updateEntity: update,
    transitionEntity: transition,
  };
}
