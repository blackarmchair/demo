import { describe, it, expect } from 'vitest';
import {
  entityCreatedEvent,
  entityUpdatedEvent,
  entityStateChangedEvent,
  taskCreatedEvent,
  taskStateChangedEvent,
  reviewRequestedEvent,
  reviewApprovedEvent,
  reviewRejectedEvent,
} from './events';

describe('Domain Event Factories', () => {
  it('creates an entity_created event', () => {
    const event = entityCreatedEvent('ev1', 'e1', 'My Entity');
    expect(event.id).toBe('ev1');
    expect(event.entityId).toBe('e1');
    expect(event.type).toBe('entity_created');
    expect(event.description).toContain('My Entity');
    expect(event.timestamp).toBeTruthy();
  });

  it('creates an entity_updated event', () => {
    const event = entityUpdatedEvent('ev2', 'e1', ['title', 'description']);
    expect(event.type).toBe('entity_updated');
    expect(event.description).toContain('title');
    expect(event.description).toContain('description');
  });

  it('creates an entity_state_changed event', () => {
    const event = entityStateChangedEvent('ev3', 'e1', 'draft', 'in_progress');
    expect(event.type).toBe('entity_state_changed');
    expect(event.metadata).toEqual({ from: 'draft', to: 'in_progress' });
  });

  it('creates a task_created event', () => {
    const event = taskCreatedEvent('ev4', 'e1', 'Fix bug');
    expect(event.type).toBe('task_created');
    expect(event.description).toContain('Fix bug');
  });

  it('creates a task_state_changed event', () => {
    const event = taskStateChangedEvent('ev5', 'e1', 'Fix bug', 'todo', 'in_progress');
    expect(event.type).toBe('task_state_changed');
    expect(event.metadata).toEqual({ taskTitle: 'Fix bug', from: 'todo', to: 'in_progress' });
  });

  it('creates a review_requested event', () => {
    const event = reviewRequestedEvent('ev6', 'e1');
    expect(event.type).toBe('review_requested');
  });

  it('creates a review_approved event', () => {
    const event = reviewApprovedEvent('ev7', 'e1', 'Looks good');
    expect(event.type).toBe('review_approved');
    expect(event.metadata).toEqual({ comment: 'Looks good' });
  });

  it('creates a review_rejected event', () => {
    const event = reviewRejectedEvent('ev8', 'e1', 'Needs fixes');
    expect(event.type).toBe('review_rejected');
    expect(event.metadata).toEqual({ comment: 'Needs fixes' });
  });
});
