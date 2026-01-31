import type { DomainEvent, EventType, EntityState, TaskState } from './types';

export function createDomainEvent(
  id: string,
  entityId: string,
  type: EventType,
  description: string,
  metadata: Record<string, unknown> = {},
): DomainEvent {
  return {
    id,
    entityId,
    type,
    description,
    metadata,
    timestamp: new Date().toISOString(),
  };
}

export function entityCreatedEvent(eventId: string, entityId: string, title: string): DomainEvent {
  return createDomainEvent(eventId, entityId, 'entity_created', `Entity "${title}" created`, {
    title,
  });
}

export function entityUpdatedEvent(
  eventId: string,
  entityId: string,
  fields: string[],
): DomainEvent {
  return createDomainEvent(
    eventId,
    entityId,
    'entity_updated',
    `Entity updated: ${fields.join(', ')}`,
    { fields },
  );
}

export function entityStateChangedEvent(
  eventId: string,
  entityId: string,
  from: EntityState,
  to: EntityState,
): DomainEvent {
  return createDomainEvent(
    eventId,
    entityId,
    'entity_state_changed',
    `State changed from "${from}" to "${to}"`,
    { from, to },
  );
}

export function taskCreatedEvent(
  eventId: string,
  entityId: string,
  taskTitle: string,
): DomainEvent {
  return createDomainEvent(eventId, entityId, 'task_created', `Task "${taskTitle}" created`, {
    taskTitle,
  });
}

export function taskStateChangedEvent(
  eventId: string,
  entityId: string,
  taskTitle: string,
  from: TaskState,
  to: TaskState,
): DomainEvent {
  return createDomainEvent(
    eventId,
    entityId,
    'task_state_changed',
    `Task "${taskTitle}" changed from "${from}" to "${to}"`,
    { taskTitle, from, to },
  );
}

export function reviewRequestedEvent(eventId: string, entityId: string): DomainEvent {
  return createDomainEvent(eventId, entityId, 'review_requested', 'Review requested');
}

export function reviewApprovedEvent(
  eventId: string,
  entityId: string,
  comment: string,
): DomainEvent {
  return createDomainEvent(eventId, entityId, 'review_approved', 'Review approved', { comment });
}

export function reviewRejectedEvent(
  eventId: string,
  entityId: string,
  comment: string,
): DomainEvent {
  return createDomainEvent(eventId, entityId, 'review_rejected', 'Review rejected', { comment });
}
